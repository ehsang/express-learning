# Checkpoint: Chapter 2

**Date:** 2026-12-07

**In one sentence:** A tiny bug in cleanup code became a national outage
because nothing stopped it from spreading.

**What stood out:** Monitoring was green the whole time. It was checking a
status page, not the path customers used.

**What I'll change at work:**
- Review `finally` blocks that release pooled connections.
- Put a timeout on every outbound `fetch()` and every pool checkout.
- Make the health check run a real query.

**Open question for later chapters:** Which patterns stop a failure at the
boundary between two systems? (Chapters 4 and 5.)
