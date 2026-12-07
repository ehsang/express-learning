// Chapter 2 lab: one exception in cleanup drains a connection pool.
// Run: node pool-leak.ts   (Node 22.18+ runs TypeScript directly)
//
// The airline's bug in miniature: after a database failover, closing a
// statement throws, so the connection is never returned to the pool.

class Connection {
  dead = false; // true after a failover: the socket is gone
  closeStatement(): void {
    if (this.dead) throw new Error("IOException: socket closed");
  }
}

class Pool {
  private free: Connection[];
  private waiters: ((c: Connection) => void)[] = [];

  constructor(size: number) {
    this.free = Array.from({ length: size }, () => new Connection());
  }

  get available(): number {
    return this.free.length;
  }

  // Waits for a free connection. With no timeout it waits forever,
  // like the airline's callers did.
  checkout(timeoutMs?: number): Promise<Connection> {
    const conn = this.free.pop();
    if (conn) return Promise.resolve(conn);
    return new Promise((resolve, reject) => {
      this.waiters.push(resolve);
      if (timeoutMs !== undefined) {
        setTimeout(() => {
          this.waiters = this.waiters.filter((w) => w !== resolve);
          reject(new Error(`no connection after ${timeoutMs} ms`));
        }, timeoutMs);
      }
    });
  }

  // A dead connection is replaced with a fresh one on the way back in.
  release(conn: Connection): void {
    const healthy = conn.dead ? new Connection() : conn;
    const waiter = this.waiters.shift();
    if (waiter) waiter(healthy);
    else this.free.push(healthy);
  }

  failover(): void {
    for (const c of this.free) c.dead = true;
  }
}

// The original cleanup: looks careful, leaks when closeStatement throws.
async function lookupBuggy(pool: Pool): Promise<void> {
  const conn = await pool.checkout();
  try {
    // ...run the query...
  } finally {
    conn.closeStatement(); // throws after a failover
    pool.release(conn);    // never runs
  }
}

// The fix: release no matter what, and never wait forever for a connection.
async function lookupFixed(pool: Pool): Promise<void> {
  const conn = await pool.checkout(100);
  try {
    // ...run the query...
  } finally {
    try {
      conn.closeStatement();
    } catch {
      // the statement is gone anyway; don't let this block the release
    } finally {
      pool.release(conn);
    }
  }
}

async function run(name: string, lookup: (p: Pool) => Promise<void>) {
  const pool = new Pool(5);
  pool.failover();
  let failed = 0;
  for (let i = 0; i < 5; i++) await lookup(pool).catch(() => failed++);

  // Request 6: does it get a connection, or does it hang?
  const hung = Symbol("hung");
  const sixth = await Promise.race([
    lookup(pool).then(() => "served", () => "failed fast"),
    new Promise((r) => setTimeout(() => r(hung), 500)),
  ]);

  console.log(`\n${name}`);
  console.log(`  first 5 requests: ${failed} errors`);
  console.log(`  connections left in pool: ${pool.available} of 5`);
  console.log(`  request 6: ${sixth === hung ? "HUNG (still waiting)" : String(sixth)}`);
}

await run("Buggy cleanup", lookupBuggy);
await run("Fixed cleanup", lookupFixed);
