# Chapter 2: The Exception That Grounded an Airline

A case study from Michael Nygard's *Release It!* (2nd ed.). Names and dates
in the book are changed; the failure is real.

## The story

An airline ran a flight-search service behind its check-in kiosks and phone
menu. Everything was redundant: servers, load balancers, a database pair,
storage, even a second site.

**The change window.** One Thursday night the team did a routine database
failover for maintenance. They had done it dozens of times. Monitoring
stayed green. They marked it "Completed, Success" and went to bed.

**The outage.** Two hours later, at the start of the East Coast check-in
rush, every kiosk in the country stopped. Then the phone menu. Monitoring of
the flight-search service still said healthy, because it only checked a
status page. Restarting the servers brought everything back after about
three hours.

**Consequences.** The damage ran all day: not enough gate agents, overtime,
planes stuck at gates, delays on national TV, and a hit to the airline's
on-time record.

**Postmortem and clues.** The broken state was gone after the restart, so
the evidence was logs and thread dumps captured during the outage by
scripts written in advance. The database cluster was set up by the book.
The thread dumps showed the truth: every kiosk thread was waiting on the
flight-search service, over a call that could not time out. Inside that
service, every worker thread was waiting for a database connection.

**The smoking gun.** The cleanup code looked careful:

```java
finally {
  if (stmt != null) stmt.close();
  if (conn != null) conn.close();
}
```

After the failover, the pooled connections were dead. Closing a statement on
a dead connection threw an exception, so the next line never ran and the
connection never went back to the pool. A few dozen requests later the pool
was empty, and every caller waited forever.

**An ounce of prevention?** A code review would have needed someone who knew
the driver's internals. A test finds it only once you know where to look.

> "Bugs will happen. They cannot be eliminated, so they must be survived
> instead." (Nygard, ch. 2)

## What I take from it

- Restore service first; investigate second. Have evidence-collecting
  scripts ready before the incident.
- Redundant hardware does not protect you from your own code.
- A health check must exercise the real path, not a status page.
- Every remote call and every wait for a pooled resource needs a timeout.
- The real question is not "how do we remove every bug?" but "how do we stop
  one system's bug from taking down the others?"

## In my stack

- A `finally` block where an earlier cleanup step can throw before a pooled
  Postgres client is released leaks connections the same way.
- A `fetch()` to another service with no timeout is the same trap as the
  call that could not time out.
- A health route that returns 200 without touching the database says little.

## The lab

[`lab/pool-leak.ts`](lab/pool-leak.ts) rebuilds the bug with a five-connection
pool, then fixes it.

```
node lab/pool-leak.ts
```

```
Buggy cleanup
  first 5 requests: 5 errors
  connections left in pool: 0 of 5
  request 6: HUNG (still waiting)

Fixed cleanup
  first 5 requests: 0 errors
  connections left in pool: 5 of 5
  request 6: served
```

The fix has two parts: always return the connection, even when cleanup
throws, and never wait forever for one.
