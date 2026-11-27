import { satHubData } from "@/content/sat";
import { SatDashboard } from "@/components/sat/SatDashboard";
export const metadata = { title: "SAT" };
export default function Page() {
  return <SatDashboard data={satHubData()} />;
}
