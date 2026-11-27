import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseCsv } from "./csv";
import type { SchoolResponse } from "./types";

const sourceFiles = [
  "PBL_School_Response_Data_July_2025.csv",
  "PBL_School_Response_Data_August_2025.csv",
  "PBL_School_Response_Data_September_2025.csv",
];

const column = {
  month: "Reporting Month",
  schoolName: "What is the name of your school?",
  schoolCode: "What is your school's synthetic school code?",
  district: "What is the name of your district?",
  block: "Block Details",
  participated: "Was the PBL project conducted in your school this month?",
  evidence: "Was evidence submitted for the completed PBL project?",
  classes: "In which class/classes did you conduct the PBL project?",
  subjects: "Which subject do you teach?",
} as const;

const numberFrom = (row: Record<string, string>, name: string) => {
  const value = Number(row[name]);
  return Number.isFinite(value) ? value : 0;
};

function normalize(row: Record<string, string>): SchoolResponse {
  return {
    month: row[column.month],
    schoolName: row[column.schoolName],
    schoolCode: row[column.schoolCode],
    district: row[column.district],
    block: row[column.block],
    participated: row[column.participated]?.trim().toLowerCase() === "yes",
    evidenceSubmitted: row[column.evidence]?.trim().toLowerCase() === "yes",
    classes: row[column.classes] ?? "",
    subjects: row[column.subjects] ?? "",
    enrollment: {
      "6": numberFrom(row, "Total number of students enrolled in Class 6, including all sections"),
      "7": numberFrom(row, "Total number of students enrolled in Class 7, including all sections"),
      "8": numberFrom(row, "Total number of students enrolled in Class 8, including all sections"),
    },
    attendance: {
      "6": {
        Science: numberFrom(row, "Average student attendance during the Class 6 PBL Science session. If you did not teach Science in Class 6, enter 0."),
        Math: numberFrom(row, "Average student attendance during the Class 6 PBL Math session. If you did not teach Math in Class 6, enter 0."),
      },
      "7": {
        Science: numberFrom(row, "Average student attendance during the Class 7 PBL Science session. If you did not teach Science in Class 7, enter 0."),
        Math: numberFrom(row, "Average student attendance during the Class 7 PBL Math session. If you did not teach Math in Class 7, enter 0."),
      },
      "8": {
        Science: numberFrom(row, "Average student attendance during the Class 8 PBL Science session. If you did not teach Science in Class 8, enter 0."),
        Math: numberFrom(row, "Average student attendance during the Class 8 PBL Math session. If you did not teach Math in Class 8, enter 0."),
      },
    },
  };
}

export async function getSchoolResponses(): Promise<SchoolResponse[]> {
  const files = await Promise.all(
    sourceFiles.map((file) => readFile(path.join(process.cwd(), "data", "imports", file), "utf8")),
  );
  return files.flatMap((text) => parseCsv(text).map(normalize));
}
