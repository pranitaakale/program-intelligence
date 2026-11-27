import type { EvidenceRecord, GrantFinance, GrantPerformance } from "./types";

const pct = (rate: number) => `${(rate * 100).toFixed(1)}%`;
const num = (value: number) => value.toLocaleString("en-IN");

/** Rule-based mock narrative. It only formats the selected source facts; it does not call an LLM. */
export function buildGrantReport(
  performance: GrantPerformance,
  finance: GrantFinance | undefined,
  evidence: EvidenceRecord[],
) {
  const financeNarrative = finance
    ? `Finance records show ${num(finance.monthlyUtilizedUnits)} budget units utilized during ${performance.reportingMonth}. Of ${num(finance.approvedBudgetUnits)} approved units, ${num(finance.cumulativeUtilizedUnits)} units have been utilized cumulatively (${pct(finance.cumulativeUtilizationRate)}).`
    : "No finance rows were provided for this grant and month.";
  const gapNarrative = performance.gaps.length
    ? `Priority indicators for follow-up are ${performance.gaps.join(", ")}.`
    : "PBL completion, evidence submission, and attendance are all at or above 75% for this period.";
  const evidenceNarrative = evidence.length
    ? `The selected evidence index contains ${evidence.length} linked synthetic media record${evidence.length === 1 ? "" : "s"} for ${performance.reportingMonth}.`
    : `No evidence or media records are indexed for ${performance.grantId} in ${performance.reportingMonth}.`;

  const lineItemFacts = finance?.budgetLines.length
    ? finance.budgetLines.map((line) => `  - ${line.name}: approved ${num(line.approved)}; utilized this month ${num(line.monthlyUtilized)}; cumulative utilized ${num(line.cumulativeUtilized)}; note: ${line.note || "none"}.`)
    : ["  - No matching finance rows."];
  const evidenceFacts = evidence.length
    ? evidence.map((record) => `  - ${record.recordId} | ${record.recordType} | ${record.title} | ${record.district} | ${record.fileName} (public/evidence/${record.fileName}).`)
    : ["  - No indexed media records for this grant/month."];

  const narrative = `During ${performance.reportingMonth}, ${num(performance.schoolsCompletedPbl)} of ${num(performance.sampledSchoolRecords)} sampled school records reported PBL completion (${pct(performance.pblCompletionRate)}). Evidence was submitted by ${num(performance.schoolsWithEvidence)} schools (${pct(performance.evidenceSubmissionRate)}). Attendance was ${num(performance.totalAttendance)} across ${num(performance.totalEnrollment)} enrolled students (${pct(performance.attendanceRate)}). ${financeNarrative} Report status: ${performance.reportStatus}. Milestone update: ${performance.milestoneSummary}. The deterministic risk engine classifies the selected outcome indicators as ${performance.risk}. ${gapNarrative} ${evidenceNarrative}`;

  return [
    `${performance.grantName} | ${performance.reportingMonth}`,
    "",
    "REPORT-READY NARRATIVE (DETERMINISTIC MOCK)",
    narrative,
    "",
    "SOURCE FACTS USED",
    `Performance source: data/imports/grants/02_Grant_Performance_and_Report_Material.csv (${performance.grantId}, ${performance.reportingMonth}).`,
    `  - PBL completion: ${num(performance.schoolsCompletedPbl)} / ${num(performance.sampledSchoolRecords)} sampled records = ${pct(performance.pblCompletionRate)}.`,
    `  - Evidence submission: ${num(performance.schoolsWithEvidence)} schools; source rate = ${pct(performance.evidenceSubmissionRate)}.`,
    `  - Attendance: ${num(performance.totalAttendance)} / ${num(performance.totalEnrollment)} enrolled = ${pct(performance.attendanceRate)}.`,
    `  - Source risk label: ${performance.sourceRiskStatus || "not provided"}; computed risk: ${performance.risk} (most severe of completion, evidence, and attendance using the documented thresholds).`,
    `  - Report status: ${performance.reportStatus}.`,
    `  - Milestone source field: ${performance.milestoneSummary}.`,
    "",
    finance
      ? `Finance source: data/imports/grants/01_Grant_Profile_and_Finance.csv; matching grant/month budget lines summed (approved ${num(finance.approvedBudgetUnits)}, monthly utilization ${num(finance.monthlyUtilizedUnits)}, cumulative utilization ${num(finance.cumulativeUtilizedUnits)}, rate ${pct(finance.cumulativeUtilizationRate)}).`
      : "Finance source: no matching grant/month rows in data/imports/grants/01_Grant_Profile_and_Finance.csv.",
    ...lineItemFacts,
    "",
    `Evidence source: data/imports/grants/03_Evidence_and_Media_Index.csv; rows matched on grant ID ${performance.grantId} and reporting month ${performance.reportingMonth}.`,
    ...evidenceFacts,
    "",
    "The narrative is a deterministic fact summary; it does not use an LLM. All supplied assessment records and media are synthetic.",
  ].join("\n");
}
