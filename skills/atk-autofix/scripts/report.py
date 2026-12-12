#!/usr/bin/env python3
"""Render an atk-autofix summary report (PR comment body) from dispositions JSON.

Input (stdin):

    {"title": "webhook retry",
     "items": [{"url": "https://github.com/o/r/pull/1#discussion_r1",
                "summary": "null check user lookup",
                "action": "fixed",            # fixed|merged|skipped|needs-discussion|blocked
                "commit": "abc1234",          # required for fixed/merged
                "digest": "retry-ignores-jitter",  # review-body findings
                "thread": "PRRT_x"}]}         # thread findings

Output: markdown, posted verbatim as the PR comment. Every item renders its
source URL, digest (when given), disposition and commit, so later runs can
load dispositions back without repeating work.
"""

import json
import sys

ACTIONS = {
    "fixed": "FIXED",
    "merged": "MERGED",
    "skipped": "SKIPPED",
    "needs-discussion": "NEEDS DISCUSSION",
    "blocked": "BLOCKED",
}


def render(data: dict) -> str:
    title = str(data.get("title", "")).strip()
    items = data.get("items") or []
    if not title:
        raise ValueError("title is required")
    if not items:
        raise ValueError("items must not be empty")

    blocked = any(item.get("action") == "blocked" for item in items)
    lines = [
        f"### {'⚠️' if blocked else '☑️'} Autofix: {title} {'blocked' if blocked else 'complete'}",
        "",
        "<details>",
        "<summary>Report details</summary>",
        "",
    ]

    counts = {action: 0 for action in ACTIONS}
    for item in items:
        action = str(item.get("action", ""))
        if action not in ACTIONS:
            raise ValueError(f"unknown action: {action!r}")
        counts[action] += 1

        url = str(item.get("url", "")).strip()
        summary = str(item.get("summary", "")).strip()
        if not url or not summary:
            raise ValueError("each item needs url and summary")
        commit = str(item.get("commit", "")).strip()
        if action in ("fixed", "merged") and not commit:
            raise ValueError(f"{action} item needs commit: {summary}")

        head = f"- `[{ACTIONS[action]}]` **{summary}**"
        if commit:
            head += f" → {commit}"
        lines.append(head)

        detail = []
        if item.get("thread"):
            detail.append(f"thread:{item['thread'].strip()}")
        detail.append(url)
        detail.append(f"disposition={action}")
        if item.get("digest"):
            detail.append(f"digest={item['digest'].strip()}")
        if commit:
            detail.append(f"commit={commit}")
        lines.append(f"  - {' '.join(detail)}")

    open_count = counts["needs-discussion"] + counts["blocked"]
    lines += [
        "",
        "</details>",
        "",
        f"_{len(items)} findings addressed: {counts['fixed']} fixed, "
        f"{counts['merged']} auto-resolved, {counts['skipped']} skipped, {open_count} open._",
        "_🤖 automated agent_",
    ]
    return "\n".join(lines) + "\n"


def main() -> int:
    try:
        data = json.load(sys.stdin)
    except json.JSONDecodeError as e:
        print(f"invalid JSON: {e}", file=sys.stderr)
        return 2
    try:
        sys.stdout.write(render(data))
    except ValueError as e:
        print(str(e), file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
