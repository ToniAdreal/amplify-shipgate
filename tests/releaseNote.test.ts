import { describe, expect, it } from "vitest";
import { buildReleaseNote } from "@/lib/releaseNote";
import { seedReleases } from "@/lib/seed";

describe("buildReleaseNote", () => {
  it("renders title, score, gates, and audit trail", () => {
    const [ready] = seedReleases();
    const note = buildReleaseNote(ready);
    expect(note).toContain("# Billing workspace v2.4.0 — release note");
    expect(note).toContain("**Readiness:** 100/100 (ready)");
    expect(note).toContain("| Tests green (required) | ✅ passed |");
    expect(note).toContain("## Audit trail");
    expect(note).toContain("Gate passed");
  });

  it("marks the blocked release honestly", () => {
    const [, blocked] = seedReleases();
    const note = buildReleaseNote(blocked);
    expect(note).toContain("(blocked)");
    expect(note).toContain("❌ failed");
  });

  it("truncates very long evidence in the table", () => {
    const [ready] = seedReleases();
    const long = {
      ...ready,
      gates: ready.gates.map((g) =>
        g.id === "tests" ? { ...g, evidence: "x".repeat(500) } : g,
      ),
    };
    const note = buildReleaseNote(long);
    const row = note.split("\n").find((l) => l.includes("Tests green"))!;
    expect(row.length).toBeLessThan(220);
  });
});
