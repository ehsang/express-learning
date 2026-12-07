# Chapter 1: Living in Production

## The story

A car can look perfect in the wind tunnel and still fall apart on the road.
Real drivers change the oil late, run the tires bald, and brake hard with
coffee in one hand and a phone in the other. Nygard's point: most software
is designed for the wind tunnel (passing QA), not for the road (production).

## The ideas, section by section

**Aiming for the right target.** Design usually lists what a system
*should* do. The missing half is what it *should not* do: crash, hang, lose
data, leak private data, lose money. Passing QA says little about the next
three to ten years of running. Factories learned "design for
manufacturability"; our version is **design for production**.

You can't predict every failure. Prevent the ones you can, and make sure the
whole system can recover from the ones you didn't see coming.

**The scope of the challenge.** Systems once had dozens of concurrent users.
Now an ordinary site is expected to be up around the clock for a huge
audience. More reach means more ways to break, a more hostile environment,
and less patience for defects. A design that suits a small site fails badly
at scale.

**A million dollars here, a million dollars there.**

> "Design and architecture decisions are also financial decisions."
> (Nygard, ch. 1)

Saving money once in development, then paying for it on every release, is a
bad trade: a system lives far longer in operation than in development. His
example: five minutes of downtime per monthly release, over five years, at
$3,000 a minute, is close to a million dollars. A $50,000 deploy pipeline
that removes it pays for itself many times over. (The book rounds to about
$1M and 2,000% return; the lab's plain math gives $900K and 1,700%.)

**Use the force.** The decisions that are hardest to undo (system
boundaries, how you split subsystems, who owns what) come first, when you
know the least. They harden into team structure and budgets. His answer:
ship early, because production is the only place to learn how the software
really behaves. And compare options on what they cost to *run*, since two
designs can cost the same to build and very different amounts to live with.

**Pragmatic architecture.** Two kinds of architect. The ivory-tower one
hands down standards and aims for a perfect final design. The pragmatic one
writes code, opens up abstractions, and asks: how do we deploy without
downtime? What do we measure? Which part needs to improve first? Each part
is good enough for today's stress, and the architect knows which to replace
as the stress changes.

## In my stack

On Cloudflare Workers, deploys are already zero-downtime. The downtime hides
in the database: a Supabase migration that locks a busy table, or a schema
change the old code can't read while a new version rolls out.

One thing my product must never do: show one user's data to another.
With Supabase that rests on row-level security, so it needs a test that
signs in as user A and tries to read user B's rows, not just a code review.

## The lab

[`lab/downtime-cost.ts`](lab/downtime-cost.ts) compares the recurring cost of
downtime with the one-time cost of removing it.

```
node lab/downtime-cost.ts
```

Change the numbers to your own. Even with small-startup guesses
(4 locking migrations a month, 2 minutes each, $200 a minute), a week spent
on safer migrations returns about 6x over three years.

## Takeaway

Software delivers its value in production; everything before that is
prelude. Count the cost of running it, not just the cost of building it.
