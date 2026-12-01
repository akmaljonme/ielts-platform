"use client";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Suzuvchi shisha navigatsiya: sahifa surilganda biroz zichlashadi va soyasi kuchayadi. */
export function GlassNavbar({ children, className }: { children: ReactNode; className?: string }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header data-scrolled={scrolled} className={cn("glass-1 glass-nav sticky top-3 z-40 flex h-16 items-center justify-between rounded-full pl-6 pr-2.5", className)}>
      {children}
    </header>
  );
}
