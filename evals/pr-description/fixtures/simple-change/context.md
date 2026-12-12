# PR context (frozen)

Change: retry the payment webhook client on transient 5xx responses with
exponential backoff (2s, then 4s), up to 3 attempts.

Why: merchants lost delivered payment events whenever the receiving
endpoint returned a transient 503 during deploys; support had to replay
them manually.

Example exchange on a local stub server:
POST /webhooks/order-paid -> 503 -> retry after 2s -> 200 OK.
Before this change the 503 dropped the event entirely.

Prior art: the email sender already retries transient failures this way;
this mirrors that behavior.

Files changed: src/webhooks/client.ts, src/webhooks/client.test.ts
Verification: unit tests pass; stub server returned 503 twice, then 200.
