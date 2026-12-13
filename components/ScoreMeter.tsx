"use client";

import type { Release } from "@/lib/types";
import { readinessScore, releaseState } from "@/lib/scoring";

export function StateBadge({ release }: { release: Release }) {
  const state = releaseState(release);
  const label =
    state === "ready" ? "Ready to ship" : state === "blocked" ? "Blocked" : "In progress";
  const cls =
    state === "ready" ? "badge-ready" : state === "blocked" ? "badge-blocked" : "badge-progress";
  return <span className={`badge ${cls}`}>{label}</span>;
}

export function ScoreMeter({ release }: { release: Release }) {
  const score = readinessScore(release);
  const state = releaseState(release);
  const fillCls = state === "blocked" ? "bad" : score >= 90 ? "" : "mid";
  return (
    <div className="score-row" aria-label={`Readiness score ${score} of 100`}>
      <span className="score-num">{score}</span>
      <div className="meter">
        <div className={`meter-fill ${fillCls}`} style={{ width: `${score}%` }} />
      </div>
      <span className="version">/ 100</span>
    </div>
  );
}
