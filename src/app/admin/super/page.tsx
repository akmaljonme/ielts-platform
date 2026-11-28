import type { Metadata } from "next";
import { SuperAdmin } from "@/components/admin/SuperAdmin";

export const metadata: Metadata = { title: "Super Admin", robots: { index: false } };

export default function Page() {
  return <SuperAdmin />;
}
