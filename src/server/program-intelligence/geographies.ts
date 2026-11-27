import type { DashboardFilters, SchoolResponse } from "../data/types";
import { calculateMetrics } from "./metrics";
import { classifyRisk, mostSevereRisk, type RiskLevel } from "./risk";

export type GeographyPerformance = {
  name: string;
  level: "District" | "Block";
  schools: number;
  participationRate: number;
  evidenceRate: number;
  attendanceRate: number;
  score: number;
  risk: RiskLevel;
  gaps: string[];
};

export function geographyPerformance(
  rows: SchoolResponse[],
  filters: DashboardFilters,
  level: GeographyPerformance["level"],
): GeographyPerformance[] {
  const groups = new Map<string, SchoolResponse[]>();
  for (const row of rows) {
    const name = level === "District" ? row.district : `${row.district} / ${row.block}`;
    groups.set(name, [...(groups.get(name) ?? []), row]);
  }

  return [...groups.entries()].map(([name, group]) => {
    const metrics = calculateMetrics(group, filters);
    const indicators = [
      { label: "Participation", rate: metrics.participationRate },
      { label: "Evidence", rate: metrics.evidenceRate },
      { label: "Attendance", rate: metrics.attendanceRate },
    ];
    return {
      name,
      level,
      schools: metrics.schools,
      participationRate: metrics.participationRate,
      evidenceRate: metrics.evidenceRate,
      attendanceRate: metrics.attendanceRate,
      score: indicators.reduce((sum, indicator) => sum + indicator.rate, 0) / indicators.length,
      risk: mostSevereRisk(indicators.map((indicator) => classifyRisk(indicator.rate))),
      gaps: indicators.filter((indicator) => indicator.rate < 0.75)
        .map((indicator) => `${indicator.label} ${Math.round(indicator.rate * 100)}%`),
    };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
