import { satHubData } from "@/content/sat";
import { SatHub } from "@/components/sat/SatHub";
export const metadata = { title: "SAT MATH" };
export default function Page() {
  return <SatHub section="math" data={satHubData()} />;
}
