import { describe, expect, it } from "vitest";
import { createLimiter } from "../lib/ratelimit";

describe("rate limit", () => {
  it("allows up to the limit then blocks with a retry time", () => {
    const check = createLimiter(3, 60_000);
    expect(check("a", 0).ok).toBe(true);
    expect(check("a", 1000).ok).toBe(true);
    expect(check("a", 2000).ok).toBe(true);
    const blocked = check("a", 3000);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.retryAfter).toBe(57);
  });
  it("counts each IP on its own", () => {
    const check = createLimiter(1, 60_000);
    expect(check("a", 0).ok).toBe(true);
    expect(check("b", 0).ok).toBe(true);
    expect(check("a", 10).ok).toBe(false);
  });
  it("frees the slot after the window", () => {
    const check = createLimiter(1, 1000);
    check("a", 0);
    expect(check("a", 500).ok).toBe(false);
    expect(check("a", 1001).ok).toBe(true);
  });
});
