# Plan: fix login redirect loop

Single PR. In the auth redirect handler, stop bouncing authenticated users
back to /login after sign-in; add a regression test.

## Decisions

- Treat the route guard's stale session check as the cause.
