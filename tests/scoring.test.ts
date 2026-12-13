import { describe, expect, it } from "vitest";
import { seedReleases } from "@/lib/seed";
import { gateCounts, readinessScore, releaseState, statusCredit } from "@/lib/scoring";
import type { Gate } from "@/lib/types";

describe("statusCredit", () => {
  const base: Gate = {
    id: "g",
    name: "G",
    description: "",
    weight: 10,
    required: true,
    status: "pending",
  };
  it("credits passed fully, waived half, others zero", () => {
    expect(statusCredit({ ...base, status: "passed" })).toBe(1);
    expect(statusCredit({ ...base, status: "waived" })).toBe(0.5);
    expect(statusCredit({ ...base, status: "failed" })).toBe(0);
    expect(statusCredit({ ...base, status: "pending" })).toBe(0);
  });
});

describe("seeded releases", () => {
  const [ready, blocked, progress] = seedReleases();

  it("scores the ready release at 100 and marks it ready", () => {
    expect(readinessScore(ready)).toBe(100);
    expect(releaseState(ready)).toBe("ready");
  });

  it("blocks the release whose required test gate failed", () => {
    expect(releaseState(blocked)).toBe("blocked");
    // changelog 15 + rollback 20 passed of 100 total weight
    expect(readinessScore(blocked)).toBe(35);
  });

  it("scores the in-progress release with a waived gate at half credit", () => {
    // tests 30 passed + docs 20 waived (10) = 40
    expect(readinessScore(progress)).toBe(40);
    expect(releaseState(progress)).toBe("in-progress");
  });

  it("counts gates by status", () => {
    const counts = gateCounts(progress);
    expect(counts.passed).toBe(1);
    expect(counts.waived).toBe(1);
    expect(counts.pending).toBe(3);
    expect(counts.failed).toBe(0);
  });
});

describe("releaseState edge cases", () => {
  it("a failed optional gate prevents ready even at high score", () => {
    const [ready] = seedReleases();
    const tweaked = {
      ...ready,
      gates: ready.gates.map((g) =>
        g.id === "docs" ? { ...g, status: "failed" as const } : g,
      ),
    };
    expect(releaseState(tweaked)).toBe("in-progress");
  });

  it("waiving a required gate can still reach ready at score >= 90", () => {
    const [ready] = seedReleases();
    const tweaked = {
      ...ready,
      gates: ready.gates.map((g) =>
        g.id === "changelog" ? { ...g, status: "waived" as const } : g,
      ),
    };
    // 100 - 7.5 (half of 15) = 92.5
    expect(readinessScore(tweaked)).toBe(92.5);
    expect(releaseState(tweaked)).toBe("ready");
  });
});
