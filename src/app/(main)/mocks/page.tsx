import { MockCenter } from "@/components/MockCenter";
import { builtInMocks } from "@/lib/builtin-list";

export const metadata = { title: "Mock testlar" };

export default function Page() {
  return <MockCenter builtIn={builtInMocks()} />;
}
