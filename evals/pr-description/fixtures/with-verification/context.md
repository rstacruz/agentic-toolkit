# PR context (frozen)

Change: replace the people-search ranking with a cached index, so search
results come from the index instead of a live scan.

Prior art: the orders search already uses a cached index with a 60s TTL;
this mirrors it.
