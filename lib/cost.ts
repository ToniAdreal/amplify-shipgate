/**
 * Amplify free-tier cost estimation.
 *
 * AWS Amplify Hosting free tier (first 12 months) includes, per month:
 * 1,000 build minutes, 5 GB stored, 15 GB data served.
 * Figures below use those published allowances; beyond them, Amplify
 * Hosting charges roughly $0.01 per build minute, $0.023 per GB-month
 * stored, and $0.15 per GB served. Estimates only — confirm against
 * the current AWS pricing page before budgeting.
 */
export const FREE_TIER = {
  buildMinutes: 1000,
  storageGb: 5,
  servedGb: 15,
};

export const OVERAGE_RATES = {
  buildMinute: 0.01,
  storageGbMonth: 0.023,
  servedGb: 0.15,
};

export interface UsageInput {
  buildMinutes: number;
  storageGb: number;
  servedGb: number;
}

export interface CostLine {
  label: string;
  used: number;
  freeAllowance: number;
  unit: string;
  overageCost: number;
}

export interface CostEstimate {
  lines: CostLine[];
  totalMonthlyCost: number;
  withinFreeTier: boolean;
}

function line(
  label: string,
  used: number,
  freeAllowance: number,
  unit: string,
  rate: number,
): CostLine {
  const over = Math.max(0, used - freeAllowance);
  return {
    label,
    used,
    freeAllowance,
    unit,
    overageCost: Math.round(over * rate * 100) / 100,
  };
}

export function estimateCost(usage: UsageInput): CostEstimate {
  const lines = [
    line("Build minutes", usage.buildMinutes, FREE_TIER.buildMinutes, "min/mo", OVERAGE_RATES.buildMinute),
    line("Storage", usage.storageGb, FREE_TIER.storageGb, "GB", OVERAGE_RATES.storageGbMonth),
    line("Data served", usage.servedGb, FREE_TIER.servedGb, "GB/mo", OVERAGE_RATES.servedGb),
  ];
  const total = lines.reduce((sum, l) => sum + l.overageCost, 0);
  return {
    lines,
    totalMonthlyCost: Math.round(total * 100) / 100,
    withinFreeTier: total === 0,
  };
}
