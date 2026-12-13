import { describe, expect, it } from "vitest";
import { classifyEvidence, verifyEvidence } from "@/lib/evidence";
import { seedReleases } from "@/lib/seed";

const [ready] = seedReleases();
const gate = (id: string) => ready.gates.find((g) => g.id === id)!;

describe("classifyEvidence", () => {
  it("classifies URLs, test output, commits, and notes", () => {
    expect(classifyEvidence("https://example.com/docs")).toBe("url");
    expect(classifyEvidence("Tests 42 passed (42)")).toBe("test-output");
    expect(classifyEvidence("41bd7e0")).toBe("commit");
    expect(classifyEvidence("A plain explanation of what changed and why it matters.")).toBe("note");
  });
});

describe("verifyEvidence", () => {
  it("accepts passing test output for the tests gate", () => {
    const v = verifyEvidence(gate("tests"), "Test Files 18 passed (18)\nTests 214 passed (214)");
    expect(v.ok).toBe(true);
  });

  it("rejects test output that reports failures", () => {
    const v = verifyEvidence(gate("tests"), "Tests 187 passed, 6 failed");
    expect(v.ok).toBe(false);
  });

  it("accepts a zero-failure report", () => {
    const v = verifyEvidence(gate("tests"), "214 tests passed, 0 failed");
    expect(v.ok).toBe(true);
  });

  it("rejects thin changelog evidence", () => {
    const v = verifyEvidence(gate("changelog"), "stuff");
    expect(v.ok).toBe(false);
  });

  it("requires a concrete rollback action", () => {
    expect(verifyEvidence(gate("rollback"), "We will figure it out").ok).toBe(false);
    expect(
      verifyEvidence(gate("rollback"), "Redeploy previous build 2.3.9 from the console").ok,
    ).toBe(true);
  });

  it("accepts a docs URL", () => {
    const v = verifyEvidence(gate("docs"), "https://docs.example.com/guide");
    expect(v.ok).toBe(true);
    expect(v.kind).toBe("url");
  });

  it("rejects empty evidence for any gate", () => {
    expect(verifyEvidence(gate("flag"), "   ").ok).toBe(false);
  });
});
