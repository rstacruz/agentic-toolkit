import unittest

from report import render

URL = "https://github.com/example/storefront/pull/512#discussion_r80201"


def item(**kw):
    base = {"url": URL, "summary": "await the backoff sleep", "action": "fixed", "commit": "abc1234", "thread": "PRRT_b"}
    return {**base, **kw}


class RenderTest(unittest.TestCase):
    def test_fixed_item(self):
        out = render({"title": "webhook retry", "items": [item()]})
        self.assertIn("### ☑️ Autofix: webhook retry complete", out)
        self.assertIn("- `[FIXED]` **await the backoff sleep** → abc1234", out)
        self.assertIn(f"thread:PRRT_b {URL} disposition=fixed commit=abc1234", out)
        self.assertTrue(out.rstrip().endswith("_🤖 automated agent_"))

    def test_counts_line(self):
        out = render({"title": "t", "items": [
            item(),
            item(action="merged", commit="def5678"),
            item(action="skipped", commit=""),
            item(action="needs-discussion", commit=""),
        ]})
        self.assertIn("_4 findings addressed: 1 fixed, 1 auto-resolved, 1 skipped, 1 open._", out)

    def test_blocked_header(self):
        out = render({"title": "t", "items": [item(action="blocked", commit="")]})
        self.assertIn("### ⚠️ Autofix: t blocked", out)
        self.assertIn("disposition=blocked", out)

    def test_digest_for_body_finding(self):
        out = render({"title": "t", "items": [item(action="skipped", commit="", digest="retry-ignores-jitter", thread="")]})
        self.assertIn(f"{URL} disposition=skipped digest=retry-ignores-jitter", out)

    def test_fixed_needs_commit(self):
        with self.assertRaises(ValueError):
            render({"title": "t", "items": [item(commit="")]})

    def test_unknown_action(self):
        with self.assertRaises(ValueError):
            render({"title": "t", "items": [item(action="whatever")]})

    def test_empty_items(self):
        with self.assertRaises(ValueError):
            render({"title": "t", "items": []})


if __name__ == "__main__":
    unittest.main()
