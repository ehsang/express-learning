// Chapter 1 lab: "Design decisions are financial decisions."
// Compares the recurring cost of downtime with a one-time fix.
// Run: node downtime-cost.ts   (Node 22.18+ runs TypeScript directly)

type Scenario = {
  name: string;
  eventsPerMonth: number;   // releases or migrations that cause downtime
  minutesPerEvent: number;  // downtime each time
  costPerMinute: number;    // USD: lost revenue, support, trust
  months: number;           // how long the system lives
  fixCost: number;          // one-time cost to remove the downtime
};

function report(s: Scenario): void {
  const minutes = s.eventsPerMonth * s.minutesPerEvent * s.months;
  const loss = minutes * s.costPerMinute;
  const roi = ((loss - s.fixCost) / s.fixCost) * 100;
  const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  console.log(`\n${s.name}`);
  console.log(`  downtime over life: ${minutes} min`);
  console.log(`  cost of living with it: ${usd(loss)}`);
  console.log(`  cost of fixing it once: ${usd(s.fixCost)}`);
  console.log(`  return on the fix: ${Math.round(roi)}%`);
}

// Nygard's example (Release It!, 2nd ed., ch. 1).
report({
  name: "Book: 5 min per monthly release, 5 years",
  eventsPerMonth: 1, minutesPerEvent: 5, costPerMinute: 3000,
  months: 60, fixCost: 50_000,
});

// A small startup on Workers + Supabase. Guesses; change them.
// Workers deploys are already zero-downtime, so the risk is
// database migrations that lock a busy table.
report({
  name: "Startup: locking migrations, 3 years",
  eventsPerMonth: 4, minutesPerEvent: 2, costPerMinute: 200,
  months: 36, fixCost: 8_000, // ~a week to adopt expand/contract migrations
});
