"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Gate, GateStatus, Release } from "@/lib/types";
import { loadReleases, saveReleases } from "@/lib/store";
import { verifyEvidence } from "@/lib/evidence";
import { buildReleaseNote } from "@/lib/releaseNote";
import { ScoreMeter, StateBadge } from "@/components/ScoreMeter";

function ReleaseDetail() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const [releases, setReleases] = useState<Release[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReleases(loadReleases());
  }, []);

  const release = useMemo(
    () => releases.find((r) => r.id === id),
    [releases, id],
  );

  function persist(next: Release[]) {
    saveReleases(next);
    setReleases(next);
  }

  function updateGate(gateId: string, patch: Partial<Gate>, auditAction: string, auditDetail: string) {
    if (!release) return;
    const now = new Date().toISOString();
    const next = releases.map((r) =>
      r.id !== release.id
        ? r
        : {
            ...r,
            gates: r.gates.map((g) =>
              g.id === gateId ? { ...g, ...patch, updatedAt: now } : g,
            ),
            audit: [
              ...r.audit,
              { at: now, gateId, action: auditAction, detail: auditDetail },
            ],
          },
    );
    persist(next);
  }

  function verify(gate: Gate) {
    const evidence = (drafts[gate.id] ?? "").trim();
    const verdict = verifyEvidence(gate, evidence);
    const status: GateStatus = verdict.ok ? "passed" : "failed";
    updateGate(
      gate.id,
      { status, evidence, evidenceKind: verdict.kind, verdict: verdict.reason },
      verdict.ok ? "Gate passed" : "Gate failed",
      `${gate.name} — ${verdict.reason}`,
    );
  }

  function setStatus(gate: Gate, status: GateStatus) {
    const evidence = (drafts[gate.id] ?? gate.evidence ?? "").trim();
    const reason =
      status === "waived"
        ? "Waived by release owner."
        : status === "passed"
          ? "Marked passed manually by release owner."
          : status === "failed"
            ? "Marked failed manually by release owner."
            : "Reset to pending.";
    updateGate(
      gate.id,
      { status, evidence: evidence || gate.evidence, verdict: reason },
      status === "waived"
        ? "Gate waived"
        : status === "passed"
          ? "Gate passed"
          : status === "failed"
            ? "Gate failed"
            : "Gate reset",
      `${gate.name} — ${reason}`,
    );
  }

  function downloadNote() {
    if (!release) return;
    const blob = new Blob([buildReleaseNote(release)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${release.name.replace(/\s+/g, "-").toLowerCase()}-${release.version}-release-note.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyNote() {
    if (!release) return;
    await navigator.clipboard.writeText(buildReleaseNote(release));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  if (!release) {
    return (
      <>
        <h1>Release not found</h1>
        <p className="lede">
          This release id is not in local storage. It may have been reset.
        </p>
        <a className="btn" href="/">Back to dashboard</a>
      </>
    );
  }

  const note = buildReleaseNote(release);

  return (
    <>
      <a href="/">← All releases</a>
      <div className="card-top" style={{ marginTop: 10 }}>
        <div>
          <h1 style={{ margin: 0 }}>
            {release.name} <span className="version">{release.version}</span>
          </h1>
          <div className="version">
            Owner {release.owner} · target {release.targetDate} · opened {release.createdAt.slice(0, 10)}
          </div>
        </div>
        <StateBadge release={release} />
      </div>
      <p className="lede">{release.summary}</p>
      <ScoreMeter release={release} />

      <h2>Gates</h2>
      {release.gates.map((gate) => (
        <section key={gate.id} className="card gate-card" aria-label={gate.name}>
          <div className="gate-head">
            <span className="gate-name">
              {gate.name}
              {gate.required && <span className="gate-meta"> · required</span>}
            </span>
            <span className={`status-pill status-${gate.status}`}>{gate.status}</span>
          </div>
          <p className="gate-desc">
            {gate.description}{" "}
            <span className="gate-meta">
              Weight {gate.weight}
              {gate.updatedAt ? ` · updated ${gate.updatedAt.slice(0, 16).replace("T", " ")} UTC` : ""}
            </span>
          </p>

          {gate.evidence && (
            <div className="evidence-box">{gate.evidence}</div>
          )}
          {gate.verdict && (
            <p className={`verdict ${gate.status === "passed" ? "ok" : gate.status === "failed" ? "no" : ""}`}>
              {gate.verdict}
            </p>
          )}

          <label htmlFor={`ev-${gate.id}`}>
            Evidence — paste test output, a URL, a commit hash, or a note
          </label>
          <textarea
            id={`ev-${gate.id}`}
            value={drafts[gate.id] ?? ""}
            onChange={(e) => setDrafts({ ...drafts, [gate.id]: e.target.value })}
            placeholder={
              gate.id === "tests"
                ? "e.g. Tests 214 passed (214)"
                : gate.id === "rollback"
                  ? "e.g. Redeploy previous build 2.3.9 from the Amplify console"
                  : "Paste evidence here"
            }
          />
          <div className="toolbar">
            <button onClick={() => verify(gate)}>Verify evidence</button>
            <button className="secondary" onClick={() => setStatus(gate, "waived")}>Waive</button>
            <button className="secondary" onClick={() => setStatus(gate, "pending")}>Reset</button>
          </div>
        </section>
      ))}

      <h2>Audit trail</h2>
      <section className="card">
        {release.audit.length === 0 ? (
          <p className="lede" style={{ margin: 0 }}>No audit entries yet.</p>
        ) : (
          <ul className="audit-list">
            {[...release.audit].reverse().map((entry, i) => (
              <li key={`${entry.at}-${i}`}>
                <span className="audit-at">{entry.at.replace("T", " ").slice(0, 19)} UTC</span>
                <strong>{entry.action}:</strong> {entry.detail}
              </li>
            ))}
          </ul>
        )}
      </section>

      <h2>Release note</h2>
      <section className="card">
        <div className="toolbar" style={{ marginTop: 0 }}>
          <button onClick={downloadNote}>Download Markdown</button>
          <button className="secondary" onClick={copyNote}>
            {copied ? "Copied" : "Copy to clipboard"}
          </button>
        </div>
        <pre className="note-preview">{note}</pre>
      </section>
    </>
  );
}

export default function ReleasePage() {
  return (
    <Suspense fallback={<p className="lede">Loading release…</p>}>
      <ReleaseDetail />
    </Suspense>
  );
}
