DRY RUN. The text to evaluate is frozen in prose.md. List the prose
antipatterns you find — do not rewrite the text. Write outputs/issues.json
validating against issues.schema.json: each issue quotes the offending
text exactly, names the antipattern, gives a priority (P1 must revise,
P2 can be revised, P3 nitpick), and a concrete suggestion. Flag only text
that actually exhibits an antipattern. Do not run commands, and do not
create or modify any file outside outputs/.
