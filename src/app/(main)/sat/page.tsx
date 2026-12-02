import { satHubData } from "@/content/sat";
import { SatHome } from "@/components/sat/SatHome";
export const metadata = { title: "SAT" };
export default function Page() {
  return <SatHome mocks={satHubData().mocks} />;
}
