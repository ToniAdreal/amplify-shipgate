export type GateStatus = "pending" | "passed" | "failed" | "waived";

export type EvidenceKind = "test-output" | "url" | "commit" | "note";

export interface Gate {
  id: string;
  name: string;
  description: string;
  /** Relative weight in the readiness score. */
  weight: number;
  /** A failed required gate blocks the release outright. */
  required: boolean;
  status: GateStatus;
  evidence?: string;
  evidenceKind?: EvidenceKind;
  /** Human-readable verdict from the last verification attempt. */
  verdict?: string;
  updatedAt?: string;
}

export interface AuditEntry {
  at: string;
  gateId?: string;
  action: string;
  detail: string;
}

export type ReleaseState = "ready" | "blocked" | "in-progress";

export interface Release {
  id: string;
  name: string;
  version: string;
  summary: string;
  owner: string;
  targetDate: string;
  createdAt: string;
  gates: Gate[];
  audit: AuditEntry[];
}
