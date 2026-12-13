# ShipGate

**Release readiness, with receipts.** ShipGate is a release-readiness
dashboard for small teams shipping AI-built software. AI writes code fast;
the release decision should be just as fast — and auditable. Every release
candidate carries a checklist of gates, each gate carries the evidence it
was judged on, and the readiness score is computed from that evidence,
never from vibes.

Built for the AWS **“Amplify Your Ideas”** hackathon (category:
`#workplace-efficiency`). Live app: _deployment pending — see
“Deploying to AWS Amplify” below._

## The problem

Small teams now ship code written with AI pair-programmers every day. The
code arrives faster than the release discipline around it: tests were run
(somewhere), the changelog exists (probably), the rollback plan lives in
someone's head. When a release goes wrong, nobody can reconstruct what was
actually checked. ShipGate turns “we think it's ready” into a scored,
evidence-backed, timestamped record.

## How it works

1. **Open a release candidate.** It starts with five standard gates:
   tests green, changelog written, rollback plan, feature flag set, docs
   updated. Each gate has a weight; required gates can block the release.
2. **Verify gates with evidence.** Paste test output, a URL, a commit
   hash, or a note. ShipGate classifies the evidence and checks it
   against the gate's expectations deterministically — test output must
   report a passing count with no failures, a rollback plan must name a
   concrete recovery action, and so on. Gates can also be waived (half
   credit) or reset, always with an audit entry.
3. **Read the score.** Readiness is a weighted score from 0–100. A failed
   required gate blocks the release outright; 90+ with every required
   gate settled means ready to ship.
4. **Share the release note.** One click exports a Markdown release note
   with the gate table, the evidence, and the full audit trail.

Three seeded releases demonstrate the loop: one ready (100/100), one
blocked by failing payment tests, one in progress with a waived docs gate.

## Architecture

```
app/
  page.tsx            Dashboard: release cards, create form, cost panel
  release/page.tsx    Release detail: gates, evidence entry, audit, export
  layout.tsx          Shell + metadata
components/
  ScoreMeter.tsx      Readiness meter + state badge
  CostPanel.tsx       Amplify free-tier cost estimator (sliders)
lib/
  types.ts            Gate / Release / AuditEntry types
  scoring.ts          Weighted readiness score + release state
  evidence.ts         Evidence classification + deterministic verification
  releaseNote.ts      Markdown release-note renderer
  cost.ts             Amplify free-tier allowances + overage estimate
  seed.ts             Three realistic seeded releases
  store.ts            localStorage persistence (no backend in v1)
tests/                Vitest unit tests for scoring, evidence, notes, cost
```

Design choices:

- **Static export, zero backend.** `next.config.ts` sets
  `output: "export"`, so the whole app is static files. That keeps it on
  the Amplify free tier, removes any server-secret surface, and makes the
  judging URL trivially reliable. State lives in `localStorage`.
- **Deterministic verification.** Evidence checks are pure functions with
  unit tests. The same pasted text always earns the same verdict, which
  is the point: a release gate you can re-run.
- **Audit-first.** Every gate change appends a timestamped audit entry,
  and the exported release note includes the trail. The record is the
  product.

## Quick start

```bash
npm install
npm test        # unit tests (vitest)
npm run dev     # http://localhost:3000
npm run build   # static export into out/
```

## Deploying to AWS Amplify

ShipGate deploys as an Amplify Hosting static site. The build spec is
already in [`amplify.yml`](./amplify.yml) (`npm ci`, `npm run build`,
artifacts from `out/`).

1. Push this repository to GitHub (public, MIT licensed).
2. In the AWS Amplify console, choose **Create new app → Host web app**,
   connect the GitHub repository and branch.
3. Amplify detects `amplify.yml`; confirm the build settings and deploy.
4. The app is live at the generated `*.amplifyapp.com` URL. Keep it
   deployed through judging — the hackathon's ship gate requires the app
   to be publicly reachable.
5. Optional: attach a custom domain in **Domain management**.

Note: creating an AWS account / Amplify app may ask for a payment method
even on the free tier. That step belongs to the account owner; the app
itself needs no paid resources at demo scale (see the in-app “Cost of
running” panel).

## AWS Agent Toolkit — Amplify skill (planned usage)

The hackathon asks participants to install the AWS Agent Toolkit with the
AWS Amplify skill and use it while building. Honest status: this
repository was scaffolded and verified locally first; the Amplify skill
is planned for the deployment phase, specifically to:

- scaffold and validate the Amplify app configuration (`amplify.yml`
  build settings, branch environment, and rewrites for the static
  export) against current Amplify best practice;
- run the first deployment and inspect build logs if the static export
  needs adjustment;
- verify the deployed URL serves the dashboard and release pages
  correctly, including the `/release/?id=…` route under Amplify's
  rewrite rules.

Proof of use (screenshots / session notes) will be attached to the
hackathon submission once the deployment phase runs. Nothing in this
repository claims skill usage that has not happened yet.

## Cost of running

Static hosting on the Amplify free tier: $0/month at demo scale. The
in-app cost panel models the published allowances (1,000 build minutes,
5 GB stored, 15 GB served per month) and standard overage rates; drag
the sliders to see where $0 ends.

## Roadmap

- Team-shared releases (Amplify Data / DynamoDB) with per-gate ownership.
- CI evidence ingestion: paste a GitHub Actions run URL and pull the
  real test counts instead of trusting pasted text.
- Signed release notes: hash the audit trail so a shipped note can be
  verified against the record later.

## License

MIT — see [LICENSE](./LICENSE).
