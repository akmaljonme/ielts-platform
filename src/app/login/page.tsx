import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Kirish",
  description: "Xorazmiy hisobingizga kiring yoki bepul ro'yxatdan o'ting: IELTS va SAT mashqlari, mock testlar va AI ustoz.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return <AuthForm />;
}
