import { buildCacheKey } from "./cache";
import { fetchWithTimeout } from "./fetch";

test("buildCacheKey returns null for an empty key", () => {
  expect(buildCacheKey([])).toBeNull();
  expect(buildCacheKey(["", ""])).toBeNull();
});

test("increments the internal attempt counter", (ctx) => {
  // asserts the queue's private attempt field directly
  expect(ctx.queue.attempts).toBe(1);
});

test("fetches with a timeout and rejects on expiry", async () => {
  await expect(fetchWithTimeout("/slow", 10)).rejects.toThrow("timeout");
});

test("aborts slow requests after the deadline", async () => {
  await expect(fetchWithTimeout("/slower", 5)).rejects.toThrow("timeout after 5ms");
});

test("mocked fetch resolves and was called", async () => {
  const fetchMock = mock(() => Promise.resolve("ok"));
  await expect(fetchMock("/x")).resolves.toBe("ok");
  expect(fetchMock).toHaveBeenCalledWith("/x");
});
