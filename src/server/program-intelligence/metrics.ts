import type { DashboardFilters, DashboardMetrics, SchoolResponse } from "../data/types";

const grades = ["6", "7", "8"] as const;
type Grade = (typeof grades)[number];
type Subject = "Science" | "Math";

function matchesActivity(row: SchoolResponse, filters: DashboardFilters) {
  if (filters.grade && !new RegExp(`\\b${filters.grade}\\b`).test(row.classes)) return false;
  if (filters.subject && !row.subjects.toLowerCase().includes(filters.subject.toLowerCase())) return false;
  return true;
}

export function filterSchoolResponses(rows: SchoolResponse[], filters: DashboardFilters) {
  return rows.filter((row) =>
    (!filters.month || row.month === filters.month) &&
    (!filters.district || row.district === filters.district) &&
    (!filters.block || row.block === filters.block) &&
    matchesActivity(row, filters),
  );
}

export function calculateMetrics(rows: SchoolResponse[], filters: DashboardFilters): DashboardMetrics {
  const schoolRecords = new Map<string, SchoolResponse>();
  for (const row of rows) schoolRecords.set(row.schoolCode || row.schoolName, row);
  const schools = [...schoolRecords.values()];
  const participating = schools.filter((row) => row.participated).length;
  const evidenceSubmitted = schools.filter((row) => row.participated && row.evidenceSubmitted).length;
  const selectedGrades = (filters.grade ? [filters.grade] : grades) as Grade[];
  const selectedSubjects = (filters.subject ? [filters.subject] : ["Science", "Math"]) as Subject[];
  let enrollment = 0;
  let attendance = 0;
  let possibleAttendance = 0;

  for (const row of rows) {
    for (const grade of selectedGrades) {
      const gradeEnrollment = row.enrollment[grade];
      enrollment += gradeEnrollment;
      for (const subject of selectedSubjects) {
        attendance += row.attendance[grade][subject];
        possibleAttendance += gradeEnrollment;
      }
    }
  }

  return {
    schools: schools.length,
    participating,
    participationRate: schools.length ? participating / schools.length : 0,
    evidenceRate: participating ? evidenceSubmitted / participating : 0,
    enrollment,
    attendance,
    attendanceRate: possibleAttendance ? attendance / possibleAttendance : 0,
  };
}

export function uniqueValues(rows: SchoolResponse[], key: "month" | "district" | "block") {
  return [...new Set(rows.map((row) => row[key]))].filter(Boolean).sort();
}
