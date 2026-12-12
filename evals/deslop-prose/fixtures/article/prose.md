In today's fast-changing world, database migrations matter more than ever.

The migration — which we planned for weeks and rehearsed twice — still
locked the orders table for nine minutes — long enough to drop checkout
success by 40 percent — and nobody had paged the on-call owner.

Success isn't about writing clever SQL. It's about rehearsing the rollback.
Research shows that teams that rehearse rollbacks ship more confident
migrations.

The orders table held 48 million rows on the primary replica.
