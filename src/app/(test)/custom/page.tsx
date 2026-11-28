import { Suspense } from "react";
import { CustomTest } from "@/components/CustomTest";

export const metadata = { title: "Test" };

export default function Page() {
  return (
    <Suspense>
      <CustomTest />
    </Suspense>
  );
}
