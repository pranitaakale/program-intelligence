export type RiskLevel = "On Track" | "Behind" | "At Risk" | "Critical";

const severity: Record<RiskLevel, number> = {
  "On Track": 0,
  Behind: 1,
  "At Risk": 2,
  Critical: 3,
};

/** Assignment thresholds, applied to decimal rates from 0 through 1. */
export function classifyRisk(rate: number): RiskLevel {
  if (rate >= 0.75) return "On Track";
  if (rate >= 0.6) return "Behind";
  if (rate >= 0.35) return "At Risk";
  return "Critical";
}

export function mostSevereRisk(levels: RiskLevel[]): RiskLevel {
  return levels.reduce<RiskLevel>((worst, current) =>
    severity[current] > severity[worst] ? current : worst, "On Track");
}

export function riskClassName(level: RiskLevel) {
  return level.toLowerCase().replaceAll(" ", "-");
}
