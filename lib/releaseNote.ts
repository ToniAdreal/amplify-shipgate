import type { Release } from "./types";
import { readinessScore, releaseState } from "./scoring";

const STATUS_MARK: Record<string, string> = {
  passed: "✅ passed",
  failed: "❌ failed",
  waived: "⚠️ waived",
  pending: "⏳ pending",
};

/** Render a shareable Markdown release note from a release record. */
export function buildReleaseNote(release: Release): string {
  const score = readinessScore(release);
  const state = releaseState(release);
  const lines: string[] = [];

  lines.push(`# ${release.name} ${release.version} — release note`);
  lines.push("");
  lines.push(release.summary);
  lines.push("");
  lines.push(`- **Owner:** ${release.owner}`);
  lines.push(`- **Target date:** ${release.targetDate}`);
  lines.push(`- **Readiness:** ${score}/100 (${state})`);
  lines.push("");
  lines.push("## Release gates");
  lines.push("");
  lines.push("| Gate | Status | Evidence |");
  lines.push("| --- | --- | --- |");
  for (const gate of release.gates) {
    const evidence = gate.evidence
      ? gate.evidence.replace(/\s+/g, " ").slice(0, 120)
      : "—";
    lines.push(
      `| ${gate.name}${gate.required ? " (required)" : ""} | ${STATUS_MARK[gate.status]} | ${evidence} |`,
    );
  }
  lines.push("");
  lines.push("## Audit trail");
  lines.push("");
  if (release.audit.length === 0) {
    lines.push("_No audit entries yet._");
  } else {
    for (const entry of release.audit) {
      lines.push(`- \`${entry.at}\` — **${entry.action}**: ${entry.detail}`);
    }
  }
  lines.push("");
  lines.push("---");
  lines.push("Generated with ShipGate. Every gate above carries the evidence it was judged on.");
  lines.push("");
  return lines.join("\n");
}
