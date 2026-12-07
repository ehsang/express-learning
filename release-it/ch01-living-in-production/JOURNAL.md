# Checkpoint: Chapter 1

**Date:** 2026-12-07

**In one sentence:** Software earns its value in production, so design for
what it must not do, not only for what it should do.

**What stood out:** Two designs can cost the same to build and very
different amounts to run. The build cost is the one we usually compare.

**What I'll change at work:**
- Treat database migrations as the real downtime risk, not deploys.
- Add a test that proves one user can't read another user's rows.
- When choosing between designs, ask what each costs to operate.

**Open question for later chapters:** What does "recover" look like when
the failure is in a service we don't own (Supabase, a payment API)?
