import type { RiskLevel } from "../program-intelligence/risk";

export type GrantPerformance = {
  grantId: string;
  donor: string;
  grantName: string;
  reportingMonth: string;
  reportStatus: string;
  coveredDistricts: string;
  sampledSchoolRecords: number;
  schoolsCompletedPbl: number;
  pblCompletionRate: number;
  schoolsWithEvidence: number;
  evidenceSubmissionRate: number;
  totalEnrollment: number;
  totalAttendance: number;
  attendanceRate: number;
  milestoneSummary: string;
  sourceRiskStatus: string;
  risk: RiskLevel;
  gaps: string[];
};

export type GrantFinance = {
  approvedBudgetUnits: number;
  monthlyUtilizedUnits: number;
  cumulativeUtilizedUnits: number;
  cumulativeUtilizationRate: number;
  notes: string[];
  budgetLines: {
    name: string;
    approved: number;
    monthlyUtilized: number;
    cumulativeUtilized: number;
    note: string;
  }[];
};

export type EvidenceRecord = {
  recordId: string;
  grantId: string;
  reportingMonth: string;
  recordType: string;
  district: string;
  title: string;
  caption: string;
  fileName: string;
  usageNote: string;
};

export type GrantReportingData = {
  grants: { id: string; label: string }[];
  performance: GrantPerformance[];
  finance: Record<string, GrantFinance>;
  evidence: EvidenceRecord[];
};
