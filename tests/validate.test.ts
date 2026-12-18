import { describe, expect, it } from "vitest";
import { validateChat, validateLead, MAX_INPUT } from "../lib/validate";

describe("chat validation", () => {
  it("accepts a normal question", () => {
    const r = validateChat({ messages: [{ role: "user", content: "  Are you open Saturday? " }] });
    expect(r.ok && r.value[0].content).toBe("Are you open Saturday?");
  });
  it("rejects input over the cap", () => {
    const r = validateChat({ messages: [{ role: "user", content: "x".repeat(MAX_INPUT + 1) }] });
    expect(r.ok).toBe(false);
  });
  it("rejects bad shapes", () => {
    expect(validateChat(null).ok).toBe(false);
    expect(validateChat({ messages: [] }).ok).toBe(false);
    expect(validateChat({ messages: [{ role: "system", content: "hi" }] }).ok).toBe(false);
    expect(validateChat({ messages: [{ role: "user", content: "   " }] }).ok).toBe(false);
    expect(validateChat({ messages: [{ role: "assistant", content: "hi" }] }).ok).toBe(false);
  });
});

describe("lead validation", () => {
  const good = { name: "Sam Lee", email: "sam@example.com", phone: "555 010 2233", message: "Hi" };
  it("accepts a good lead", () => expect(validateLead(good).ok).toBe(true));
  it("rejects a bad email and a missing name", () => {
    expect(validateLead({ ...good, email: "nope" }).ok).toBe(false);
    expect(validateLead({ ...good, name: "" }).ok).toBe(false);
  });
  it("rejects a long message", () => {
    expect(validateLead({ ...good, message: "x".repeat(MAX_INPUT + 1) }).ok).toBe(false);
  });
});
