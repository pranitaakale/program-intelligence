import { getSchoolResponses } from "@/server/data/school-responses";
import { getGrantReportingData } from "@/server/grant-reporting/data";
import ReviewDashboard from "@/components/review-dashboard";

export default async function HomePage() {
  const [rows, grantData] = await Promise.all([getSchoolResponses(), getGrantReportingData()]);
  return <ReviewDashboard rows={rows} grantData={grantData} />;
}
