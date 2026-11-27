export type SchoolResponse = {
  month: string;
  schoolName: string;
  schoolCode: string;
  district: string;
  block: string;
  participated: boolean;
  evidenceSubmitted: boolean;
  classes: string;
  subjects: string;
  enrollment: Record<"6" | "7" | "8", number>;
  attendance: Record<"6" | "7" | "8", Record<"Science" | "Math", number>>;
};

export type DashboardFilters = {
  month: string;
  district: string;
  block: string;
  grade: string;
  subject: string;
};

export type DashboardMetrics = {
  schools: number;
  participating: number;
  participationRate: number;
  evidenceRate: number;
  enrollment: number;
  attendance: number;
  attendanceRate: number;
};
