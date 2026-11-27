import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseCsv } from "../data/csv";
import { classifyRisk, mostSevereRisk } from "../program-intelligence/risk";
import type { EvidenceRecord, GrantFinance, GrantPerformance, GrantReportingData } from "./types";

const grantCsvPath = (file: string) => path.join(process.cwd(), "data", "imports", "grants", file);
const numberFrom = (row: Record<string, string>, key: string) => {
  const value = Number(row[key]);
  return Number.isFinite(value) ? value : 0;
};

export async function getGrantReportingData(): Promise<GrantReportingData> {
  const [financeCsv, performanceCsv, evidenceCsv] = await Promise.all([
    readFile(grantCsvPath("01_Grant_Profile_and_Finance.csv"), "utf8"),
    readFile(grantCsvPath("02_Grant_Performance_and_Report_Material.csv"), "utf8"),
    readFile(grantCsvPath("03_Evidence_and_Media_Index.csv"), "utf8"),
  ]);

  const financeRows = parseCsv(financeCsv);
  const financeBuckets = new Map<string, {
    approved: number;
    monthly: number;
    cumulative: number;
    notes: Set<string>;
    budgetLines: GrantFinance["budgetLines"];
  }>();
  for (const row of financeRows) {
    const key = `${row.grant_id}|${row.reporting_month}`;
    const bucket = financeBuckets.get(key) ?? { approved: 0, monthly: 0, cumulative: 0, notes: new Set<string>(), budgetLines: [] };
    const approved = numberFrom(row, "approved_budget_units");
    const monthlyUtilized = numberFrom(row, "monthly_utilized_units");
    const cumulativeUtilized = numberFrom(row, "cumulative_utilized_units");
    bucket.approved += approved;
    bucket.monthly += monthlyUtilized;
    bucket.cumulative += cumulativeUtilized;
    bucket.budgetLines.push({
      name: row.budget_line,
      approved,
      monthlyUtilized,
      cumulativeUtilized,
      note: row.finance_note,
    });
    if (row.finance_note) bucket.notes.add(row.finance_note);
    financeBuckets.set(key, bucket);
  }

  const finance: Record<string, GrantFinance> = {};
  for (const [key, bucket] of financeBuckets) {
    finance[key] = {
      approvedBudgetUnits: bucket.approved,
      monthlyUtilizedUnits: bucket.monthly,
      cumulativeUtilizedUnits: bucket.cumulative,
      cumulativeUtilizationRate: bucket.approved ? bucket.cumulative / bucket.approved : 0,
      notes: [...bucket.notes],
      budgetLines: bucket.budgetLines,
    };
  }

  const performance: GrantPerformance[] = parseCsv(performanceCsv).map((row) => {
    const pblCompletionRate = numberFrom(row, "pbl_completion_rate");
    const evidenceSubmissionRate = numberFrom(row, "evidence_submission_rate");
    const attendanceRate = numberFrom(row, "attendance_rate");
    const indicators = [
      { label: "PBL completion", rate: pblCompletionRate },
      { label: "Evidence submission", rate: evidenceSubmissionRate },
      { label: "Attendance", rate: attendanceRate },
    ];
    return {
      grantId: row.grant_id,
      donor: row.donor,
      grantName: row.grant_name,
      reportingMonth: row.reporting_month,
      reportStatus: row.report_status,
      coveredDistricts: row.covered_districts,
      sampledSchoolRecords: numberFrom(row, "sampled_school_records"),
      schoolsCompletedPbl: numberFrom(row, "schools_completed_pbl"),
      pblCompletionRate,
      schoolsWithEvidence: numberFrom(row, "schools_with_evidence"),
      evidenceSubmissionRate,
      totalEnrollment: numberFrom(row, "total_enrollment"),
      totalAttendance: numberFrom(row, "total_attendance"),
      attendanceRate,
      milestoneSummary: row.milestone_summary,
      sourceRiskStatus: row.risk_status,
      risk: mostSevereRisk(indicators.map((indicator) => classifyRisk(indicator.rate))),
      gaps: indicators.filter((indicator) => indicator.rate < 0.75)
        .map((indicator) => `${indicator.label} ${Math.round(indicator.rate * 100)}%`),
    };
  });

  const evidence: EvidenceRecord[] = parseCsv(evidenceCsv).map((row) => ({
    recordId: row.record_id,
    grantId: row.grant_id,
    reportingMonth: row.reporting_month,
    recordType: row.record_type,
    district: row.district,
    title: row.title,
    caption: row.summary_or_caption,
    fileName: path.basename(row.file_name),
    usageNote: row.usage_note,
  }));

  const grants = [...new Map(performance.map((row) => [row.grantId, {
    id: row.grantId,
    label: `${row.grantName} · ${row.donor}`,
  }])).values()];
  return { grants, performance, finance, evidence };
}
