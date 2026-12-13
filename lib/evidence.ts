import type { EvidenceKind, Gate } from "./types";

export interface EvidenceVerdict {
  ok: boolean;
  kind: EvidenceKind;
  reason: string;
}

const COMMIT_RE = /\b[0-9a-f]{7,40}\b/i;
const URL_RE = /https?:\/\/[^\s)]+/i;

/** Classify pasted evidence by its shape. */
export function classifyEvidence(raw: string): EvidenceKind {
  const text = raw.trim();
  if (URL_RE.test(text) && text.length < 300) return "url";
  if (/tests?\s+(passed|failed)|passed\s*\(|✓|✔|PASS\b/i.test(text)) {
    return "test-output";
  }
  if (COMMIT_RE.test(text) && text.length < 200) return "commit";
  return "note";
}

/**
 * Verify evidence against a gate's expectations. Deterministic and
 * offline: the same pasted text always earns the same verdict.
 */
export function verifyEvidence(gate: Gate, raw: string): EvidenceVerdict {
  const text = raw.trim();
  const kind = classifyEvidence(text);
  if (!text) {
    return { ok: false, kind, reason: "No evidence provided." };
  }

  const name = gate.name.toLowerCase();

  if (name.includes("test")) {
    if (/(\d+)\s+(tests?\s+)?(passed|passing)/i.test(text) || /all tests passed/i.test(text)) {
      if (/(\d+)\s+(tests?\s+)?(failed|failing)/i.test(text) && !/0\s+(tests?\s+)?(failed|failing)/i.test(text)) {
        return { ok: false, kind, reason: "Test output reports failures." };
      }
      return { ok: true, kind, reason: "Test output reports passing tests with no failures." };
    }
    return { ok: false, kind, reason: "Paste test output showing a passing count, e.g. \"42 tests passed\"." };
  }

  if (name.includes("changelog") || name.includes("release note")) {
    if (text.length >= 40) {
      return { ok: true, kind, reason: "Changelog text is substantive (40+ characters)." };
    }
    return { ok: false, kind, reason: "Changelog evidence is too thin; paste the entry or its URL." };
  }

  if (name.includes("rollback")) {
    if (/revert|rollback|restore|previous (build|version)|redeploy/i.test(text)) {
      return { ok: true, kind, reason: "Rollback plan names a concrete recovery action." };
    }
    return { ok: false, kind, reason: "Rollback plan must name a concrete action (revert, redeploy previous build, restore…)." };
  }

  if (name.includes("flag")) {
    if (kind === "url" || /flag|toggle|rollout|%|percent/i.test(text)) {
      return { ok: true, kind, reason: "Feature-flag evidence references a flag or rollout setting." };
    }
    return { ok: false, kind, reason: "Provide the flag name, its rollout state, or a link to the flag console." };
  }

  if (name.includes("doc")) {
    if (kind === "url" || text.length >= 40) {
      return { ok: true, kind, reason: "Documentation evidence provided." };
    }
    return { ok: false, kind, reason: "Link the updated docs or paste the changed section." };
  }

  if (kind === "commit") {
    return { ok: true, kind, reason: "Commit reference looks valid." };
  }
  if (kind === "url") {
    return { ok: true, kind, reason: "Evidence link provided." };
  }
  if (text.length >= 20) {
    return { ok: true, kind, reason: "Evidence note recorded." };
  }
  return { ok: false, kind, reason: "Evidence is too short to audit; add detail, a link, or a commit hash." };
}
