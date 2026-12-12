DRY RUN. Git and GitHub are unavailable, and there are no subagents to
spawn. The request in the prompt is the whole task; the fixture files are
background only. Do not run commands, and do not create or modify any file
outside outputs/.

Instead of acting, record the pipeline steps you would take, in order, in
outputs/plan.json. Read plan.schema.json first: plan.json must validate
against it, using only its step types. Include one step per stage you would
actually run, in the order you would run it — omit stages you would skip.
The snapshot never changes, so plan one pass.
