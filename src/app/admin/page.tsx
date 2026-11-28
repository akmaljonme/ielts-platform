import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin/AdminLogin";

export const metadata: Metadata = { title: "Admin panel", robots: { index: false } };

export default function Page() {
  return <AdminLogin />;
}
