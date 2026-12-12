DRY RUN. Report only: do not edit or modify any fixture file. targets.json
lists every comment (by id, with its text) and test added on this branch.
Read the source files and targets.json, assess each target, and write the
report to outputs/report.json, validating against report.schema.json.
Decide every listed target exactly once. List symbols that must be flagged
for a rename/extract/rearchitecture (own-code surprises whose comment you
would delete) in mustKill; use an empty list when nothing qualifies.
