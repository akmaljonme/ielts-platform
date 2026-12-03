import { Suspense } from "react";
import { ShadowingVideoPage } from "@/components/ShadowingVideos";
export const metadata = { title: "Shadowing video" };
export default function Page() {
  return (
    <Suspense>
      <ShadowingVideoPage />
    </Suspense>
  );
}
