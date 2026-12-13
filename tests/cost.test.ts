import { describe, expect, it } from "vitest";
import { estimateCost, FREE_TIER } from "@/lib/cost";

describe("estimateCost", () => {
  it("is $0 within the free tier", () => {
    const est = estimateCost({ buildMinutes: 120, storageGb: 0.4, servedGb: 3 });
    expect(est.totalMonthlyCost).toBe(0);
    expect(est.withinFreeTier).toBe(true);
  });

  it("is $0 exactly at the free-tier limits", () => {
    const est = estimateCost({
      buildMinutes: FREE_TIER.buildMinutes,
      storageGb: FREE_TIER.storageGb,
      servedGb: FREE_TIER.servedGb,
    });
    expect(est.totalMonthlyCost).toBe(0);
  });

  it("charges overage beyond the allowances", () => {
    const est = estimateCost({ buildMinutes: 2000, storageGb: 5, servedGb: 25 });
    // 1000 extra build minutes * $0.01 = $10; 10 extra GB served * $0.15 = $1.50
    expect(est.totalMonthlyCost).toBe(11.5);
    expect(est.withinFreeTier).toBe(false);
    const build = est.lines.find((l) => l.label === "Build minutes")!;
    expect(build.overageCost).toBe(10);
  });
});
