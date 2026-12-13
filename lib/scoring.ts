import type { Gate, Release, ReleaseState } from "./types";

/** Fraction of a gate's weight earned by each status. */
export function statusCredit(gate: Gate): number {
  switch (gate.status) {
    case "passed":
      return 1;
    case "waived":
      return 0.5;
    default:
      return 0;
  }
}

/** Weighted readiness score, 0–100, rounded to one decimal. */
export function readinessScore(release: Release): number {
  const totalWeight = release.gates.reduce((sum, g) => sum + g.weight, 0);
  if (totalWeight === 0) return 0;
  const earned = release.gates.reduce(
    (sum, g) => sum + g.weight * statusCredit(g),
    0,
  );
  return Math.round((earned / totalWeight) * 1000) / 10;
}

export function failedRequiredGates(release: Release): Gate[] {
  return release.gates.filter((g) => g.required && g.status === "failed");
}

/**
 * Release state:
 * - blocked: any required gate failed
 * - ready: score >= 90, every required gate passed or waived, nothing failed
 * - in-progress: everything else
 */
export function releaseState(release: Release): ReleaseState {
  if (failedRequiredGates(release).length > 0) return "blocked";
  const score = readinessScore(release);
  const requiredSettled = release.gates
    .filter((g) => g.required)
    .every((g) => g.status === "passed" || g.status === "waived");
  const anyFailed = release.gates.some((g) => g.status === "failed");
  if (score >= 90 && requiredSettled && !anyFailed) return "ready";
  return "in-progress";
}

export function gateCounts(release: Release): Record<string, number> {
  const counts: Record<string, number> = {
    passed: 0,
    failed: 0,
    waived: 0,
    pending: 0,
  };
  for (const g of release.gates) counts[g.status] += 1;
  return counts;
}
