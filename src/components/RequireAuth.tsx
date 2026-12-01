"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@/lib/account";
import { OnboardingGate } from "./Onboarding";
import { BrandLoader } from "./Loading";

/**
 * Platformaning ichki sahifalari faqat hisobga kirganlar uchun. Kirmagan odam
 * kirish sahifasiga yuboriladi; kirgach, o'zi ochmoqchi bo'lgan sahifaga qaytadi.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = useUser();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (user === null) router.replace(`/login?new=1&next=${encodeURIComponent(path + window.location.search)}`);
  }, [user, router, path]);

  if (!user)
    return <BrandLoader label={user === null ? "Kirish sahifasiga o'tilmoqda…" : "Hisobingiz tekshirilmoqda…"} />;
  return <OnboardingGate>{children}</OnboardingGate>;
}
