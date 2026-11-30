import { Suspense } from "react";
import { VideoWatch } from "@/components/VideoWatch";

export const metadata = { title: "Video dars" };

export default function Page() {
  return (
    <Suspense>
      <VideoWatch />
    </Suspense>
  );
}
