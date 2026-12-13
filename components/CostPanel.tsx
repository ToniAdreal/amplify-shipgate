"use client";

import { useMemo, useState } from "react";
import { estimateCost } from "@/lib/cost";

export default function CostPanel() {
  const [buildMinutes, setBuildMinutes] = useState(120);
  const [storageGb, setStorageGb] = useState(0.4);
  const [servedGb, setServedGb] = useState(3);

  const estimate = useMemo(
    () => estimateCost({ buildMinutes, storageGb, servedGb }),
    [buildMinutes, storageGb, servedGb],
  );

  return (
    <section className="card" aria-label="Cost of running on AWS Amplify">
      <h2 style={{ marginTop: 0 }}>Cost of running</h2>
      <p className="lede" style={{ marginBottom: 14 }}>
        ShipGate is a static export, so it runs on the AWS Amplify free tier.
        Drag the sliders to your expected usage; the estimate uses the
        published free-tier allowances (1,000 build minutes, 5 GB stored,
        15 GB served per month) and standard overage rates beyond them.
      </p>
      <div className="cost-grid">
        <div>
          <label htmlFor="build-min">Build minutes per month: {buildMinutes}</label>
          <input
            id="build-min"
            type="range"
            min={0}
            max={3000}
            step={10}
            value={buildMinutes}
            onChange={(e) => setBuildMinutes(Number(e.target.value))}
          />
          <label htmlFor="storage">Storage: {storageGb.toFixed(1)} GB</label>
          <input
            id="storage"
            type="range"
            min={0}
            max={20}
            step={0.1}
            value={storageGb}
            onChange={(e) => setStorageGb(Number(e.target.value))}
          />
          <label htmlFor="served">Data served: {servedGb} GB/month</label>
          <input
            id="served"
            type="range"
            min={0}
            max={60}
            step={1}
            value={servedGb}
            onChange={(e) => setServedGb(Number(e.target.value))}
          />
        </div>
        <div>
          <div className="cost-total">
            ${estimate.totalMonthlyCost.toFixed(2)}
            <span className="version"> / month</span>
          </div>
          {estimate.withinFreeTier ? (
            <p className="free-tag">Within the Amplify free tier — $0 while allowances last.</p>
          ) : (
            <p className="verdict no">Above the free tier at this usage level.</p>
          )}
          <ul className="audit-list">
            {estimate.lines.map((l) => (
              <li key={l.label}>
                <strong>{l.label}:</strong> {l.used} {l.unit} (free up to {l.freeAllowance})
                {l.overageCost > 0 ? ` — $${l.overageCost.toFixed(2)} overage` : " — covered"}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
