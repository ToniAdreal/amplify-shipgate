import type { Gate, Release } from "./types";

function baseGates(): Gate[] {
  return [
    {
      id: "tests",
      name: "Tests green",
      description: "Full test suite passes on the release commit.",
      weight: 30,
      required: true,
      status: "pending",
    },
    {
      id: "changelog",
      name: "Changelog written",
      description: "User-facing changelog entry drafted and reviewed.",
      weight: 15,
      required: true,
      status: "pending",
    },
    {
      id: "rollback",
      name: "Rollback plan",
      description: "A concrete, rehearsed way back if the release misbehaves.",
      weight: 20,
      required: true,
      status: "pending",
    },
    {
      id: "flag",
      name: "Feature flag set",
      description: "New behaviour sits behind a flag with a staged rollout.",
      weight: 15,
      required: false,
      status: "pending",
    },
    {
      id: "docs",
      name: "Docs updated",
      description: "Help centre and API docs match the shipped behaviour.",
      weight: 20,
      required: false,
      status: "pending",
    },
  ];
}

function withGate(
  gates: Gate[],
  id: string,
  patch: Partial<Gate>,
): Gate[] {
  return gates.map((g) => (g.id === id ? { ...g, ...patch } : g));
}

export function seedReleases(): Release[] {
  let ready = baseGates();
  ready = withGate(ready, "tests", {
    status: "passed",
    evidence: "Test Files 18 passed (18)\nTests 214 passed (214)",
    evidenceKind: "test-output",
    verdict: "Test output reports passing tests with no failures.",
    updatedAt: "2026-12-12T09:14:00Z",
  });
  ready = withGate(ready, "changelog", {
    status: "passed",
    evidence:
      "v2.4.0: bulk CSV import for invoices, keyboard shortcuts in the editor, faster search indexing, and fixes for duplicate reminder emails.",
    evidenceKind: "note",
    verdict: "Changelog text is substantive (40+ characters).",
    updatedAt: "2026-12-12T10:02:00Z",
  });
  ready = withGate(ready, "rollback", {
    status: "passed",
    evidence:
      "Redeploy previous build 2.3.9 from the Amplify console; database migration is additive-only, so no restore is needed.",
    evidenceKind: "note",
    verdict: "Rollback plan names a concrete recovery action.",
    updatedAt: "2026-12-12T10:20:00Z",
  });
  ready = withGate(ready, "flag", {
    status: "passed",
    evidence: "flag bulk-import-v2 enabled at 10% rollout, ramping to 50% after 24h of clean error rates",
    evidenceKind: "note",
    verdict: "Feature-flag evidence references a flag or rollout setting.",
    updatedAt: "2026-12-12T11:05:00Z",
  });
  ready = withGate(ready, "docs", {
    status: "passed",
    evidence: "https://docs.example.com/importing-invoices",
    evidenceKind: "url",
    verdict: "Documentation evidence provided.",
    updatedAt: "2026-12-12T11:31:00Z",
  });

  let blocked = baseGates();
  blocked = withGate(blocked, "tests", {
    status: "failed",
    evidence: "Tests 187 passed, 6 failed — payment retry suite timing out on staging",
    evidenceKind: "test-output",
    verdict: "Test output reports failures.",
    updatedAt: "2026-12-13T08:40:00Z",
  });
  blocked = withGate(blocked, "changelog", {
    status: "passed",
    evidence:
      "v3.0.0-beta: redesigned checkout with one-page payment, saved cards, and Apple Pay support for returning customers.",
    evidenceKind: "note",
    verdict: "Changelog text is substantive (40+ characters).",
    updatedAt: "2026-12-13T08:12:00Z",
  });
  blocked = withGate(blocked, "rollback", {
    status: "passed",
    evidence: "Revert commit 9f31ac2 and redeploy previous build 2.9.4; checkout flag flips back instantly.",
    evidenceKind: "commit",
    verdict: "Rollback plan names a concrete recovery action.",
    updatedAt: "2026-12-13T08:20:00Z",
  });

  let progress = baseGates();
  progress = withGate(progress, "tests", {
    status: "passed",
    evidence: "Tests 96 passed (96) — mobile sync suite green on commit 41bd7e0",
    evidenceKind: "test-output",
    verdict: "Test output reports passing tests with no failures.",
    updatedAt: "2026-12-13T07:55:00Z",
  });
  progress = withGate(progress, "docs", {
    status: "waived",
    evidence: "Docs update deferred to the January docs sprint; in-app tooltips cover the new sync states.",
    evidenceKind: "note",
    verdict: "Waived by release owner with a dated follow-up.",
    updatedAt: "2026-12-13T09:03:00Z",
  });

  return [
    {
      id: "rel-240",
      name: "Billing workspace",
      version: "v2.4.0",
      summary:
        "Bulk invoice import, editor shortcuts, and a fix for duplicate reminder emails. Built with an AI pair-programmer; every gate below carries its evidence.",
      owner: "Toni Adreal",
      targetDate: "2026-12-15",
      createdAt: "2026-12-10T09:00:00Z",
      gates: ready,
      audit: [
        { at: "2026-12-12T09:14:00Z", gateId: "tests", action: "Gate passed", detail: "Tests green — 214 tests passed (214)." },
        { at: "2026-12-12T10:02:00Z", gateId: "changelog", action: "Gate passed", detail: "Changelog written — v2.4.0 entry reviewed." },
        { at: "2026-12-12T10:20:00Z", gateId: "rollback", action: "Gate passed", detail: "Rollback plan — redeploy build 2.3.9." },
        { at: "2026-12-12T11:05:00Z", gateId: "flag", action: "Gate passed", detail: "Feature flag set — bulk-import-v2 at 10%." },
        { at: "2026-12-12T11:31:00Z", gateId: "docs", action: "Gate passed", detail: "Docs updated — importing-invoices guide live." },
      ],
    },
    {
      id: "rel-300b",
      name: "Checkout redesign",
      version: "v3.0.0-beta",
      summary:
        "One-page checkout with saved cards and Apple Pay. Currently blocked: the payment retry suite is timing out on staging.",
      owner: "Toni Adreal",
      targetDate: "2026-12-20",
      createdAt: "2026-12-11T14:30:00Z",
      gates: blocked,
      audit: [
        { at: "2026-12-13T08:12:00Z", gateId: "changelog", action: "Gate passed", detail: "Changelog written — beta entry drafted." },
        { at: "2026-12-13T08:20:00Z", gateId: "rollback", action: "Gate passed", detail: "Rollback plan — revert 9f31ac2, redeploy 2.9.4." },
        { at: "2026-12-13T08:40:00Z", gateId: "tests", action: "Gate failed", detail: "Tests green — 6 failures in payment retry suite." },
      ],
    },
    {
      id: "rel-118",
      name: "Mobile sync",
      version: "v1.18.0",
      summary:
        "Offline-first sync for the mobile app with conflict resolution. Tests are green; changelog, rollback, and flag evidence still to come.",
      owner: "Toni Adreal",
      targetDate: "2027-01-08",
      createdAt: "2026-12-12T16:45:00Z",
      gates: progress,
      audit: [
        { at: "2026-12-13T07:55:00Z", gateId: "tests", action: "Gate passed", detail: "Tests green — 96 tests passed on 41bd7e0." },
        { at: "2026-12-13T09:03:00Z", gateId: "docs", action: "Gate waived", detail: "Docs updated — deferred to January docs sprint." },
      ],
    },
  ];
}
