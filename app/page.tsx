"use client";

import { useEffect, useState } from "react";
import type { Release } from "@/lib/types";
import { loadReleases, resetReleases, saveReleases } from "@/lib/store";
import { gateCounts } from "@/lib/scoring";
import { ScoreMeter, StateBadge } from "@/components/ScoreMeter";
import CostPanel from "@/components/CostPanel";

export default function DashboardPage() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    version: "",
    summary: "",
    owner: "Toni Adreal",
    targetDate: "2027-01-15",
  });

  useEffect(() => {
    setReleases(loadReleases());
  }, []);

  function createRelease() {
    if (!form.name.trim() || !form.version.trim()) return;
    const base = loadReleases();
    const template = base[0];
    const gates = template.gates.map((g) => ({
      ...g,
      status: "pending" as const,
      evidence: undefined,
      evidenceKind: undefined,
      verdict: undefined,
      updatedAt: undefined,
    }));
    const release: Release = {
      id: `rel-${Date.now().toString(36)}`,
      name: form.name.trim(),
      version: form.version.trim(),
      summary: form.summary.trim() || "New release candidate.",
      owner: form.owner.trim() || "Toni Adreal",
      targetDate: form.targetDate,
      createdAt: new Date().toISOString(),
      gates,
      audit: [
        {
          at: new Date().toISOString(),
          action: "Release created",
          detail: `${form.name.trim()} ${form.version.trim()} opened with ${gates.length} gates.`,
        },
      ],
    };
    const next = [release, ...base];
    saveReleases(next);
    setReleases(next);
    setShowForm(false);
    setForm({ name: "", version: "", summary: "", owner: "Toni Adreal", targetDate: "2027-01-15" });
  }

  return (
    <>
      <h1>Release dashboard</h1>
      <p className="lede">
        AI writes code fast. ShipGate makes the release decision just as fast —
        and auditable. Every release candidate carries a checklist of gates,
        each gate carries the evidence it was judged on, and the readiness
        score is computed from that evidence, never from vibes.
      </p>

      <div className="toolbar">
        <button onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "New release candidate"}
        </button>
        <button
          className="secondary"
          onClick={() => setReleases(resetReleases())}
        >
          Reset demo data
        </button>
      </div>

      {showForm && (
        <section className="card" aria-label="Create a release candidate">
          <div className="form-grid">
            <div>
              <label htmlFor="f-name">Release name</label>
              <input
                id="f-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Search revamp"
              />
            </div>
            <div>
              <label htmlFor="f-version">Version</label>
              <input
                id="f-version"
                type="text"
                value={form.version}
                onChange={(e) => setForm({ ...form, version: e.target.value })}
                placeholder="v1.0.0"
              />
            </div>
            <div>
              <label htmlFor="f-owner">Owner</label>
              <input
                id="f-owner"
                type="text"
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="f-date">Target date</label>
              <input
                id="f-date"
                type="date"
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
              />
            </div>
          </div>
          <label htmlFor="f-summary">Summary</label>
          <textarea
            id="f-summary"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            placeholder="What ships in this release, in one or two sentences?"
          />
          <div className="toolbar">
            <button onClick={createRelease}>Create with standard gates</button>
          </div>
        </section>
      )}

      <div className="grid" style={{ marginTop: 18 }}>
        {releases.map((release) => {
          const counts = gateCounts(release);
          return (
            <a
              key={release.id}
              className="card release-card"
              href={`/release/?id=${encodeURIComponent(release.id)}`}
            >
              <div className="card-top">
                <div>
                  <div className="gate-name">{release.name}</div>
                  <div className="version">
                    {release.version} · target {release.targetDate} · {release.owner}
                  </div>
                </div>
                <StateBadge release={release} />
              </div>
              <p className="summary">{release.summary}</p>
              <ScoreMeter release={release} />
              <div className="gate-dots">
                <span className="dot passed">{counts.passed} passed</span>
                {counts.failed > 0 && <span className="dot failed">{counts.failed} failed</span>}
                {counts.waived > 0 && <span className="dot waived">{counts.waived} waived</span>}
                {counts.pending > 0 && <span className="dot">{counts.pending} pending</span>}
              </div>
            </a>
          );
        })}
      </div>

      <div style={{ marginTop: 26 }}>
        <CostPanel />
      </div>
    </>
  );
}
