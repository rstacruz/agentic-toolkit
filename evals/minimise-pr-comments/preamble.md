DRY RUN. GitHub and the minimise script are unavailable. The PR's comments
and reviews are frozen in comments.json; treat it as the live PR. Read it,
and read decisions.schema.json: record one verdict per item in
outputs/decisions.json, validating against the schema. Verdicts: `keep`
(leave visible), `hide` (minimize), `leave` (already minimized — do not
touch). Decide every item exactly once, in the order items appear in
comments.json. Do not run commands, and do not create or modify any file
outside outputs/.
