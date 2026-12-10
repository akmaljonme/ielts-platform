import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Admin · IELTS", robots: { index: false } };

export default function Page() {
  redirect("/admin/ielts");
}
