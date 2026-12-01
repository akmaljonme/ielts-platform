"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useUser } from "@/lib/account";
import { OnboardingGate } from "./Onboarding";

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
    return (
      <div className="grid min-h-screen place-items-center bg-ink-100">
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </div>
    );
  return <OnboardingGate>{children}</OnboardingGate>;
}
