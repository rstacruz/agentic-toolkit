# Verification results (frozen)

- Recall on 600 production cases: 171 found before, 171 found after.
- p50 latency: 4.52s before, 1.01s after.
- Checkout conversion on the search page: -0.2% after, inside the
  historical noise band (-0.5%..+0.3%), needs watching for a week.

Overflow detail: the cache uses a 60s TTL with a per-key lock to prevent
stampedes on expiry; the lock was load-tested at 3x peak traffic.
