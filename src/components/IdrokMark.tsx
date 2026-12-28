"use client";
import { useId } from "react";

/* Belgining markazi va "barmoq"lar orasidagi chegara burchaklari (720×720 maydonda) */
const CX = 335;
const CY = 392;
const CUTS = [-77, -21, 36, 102, 161, 220, 283];
const point = (deg: number) => `${CX + 800 * Math.cos((deg * Math.PI) / 180)},${CY + 800 * Math.sin((deg * Math.PI) / 180)}`;

/**
 * IDROK belgisi. intro — sachrab ochiladi, keyin barmoqlar navbat bilan cho'ziladi (sichqoncha ustiga borsa takrorlanadi).
 * loader — sekin aylanib, barmoqlari to'lqinlanadi.
 */
export function IdrokMark({ variant = "intro", className }: { variant?: "intro" | "loader"; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 720 720" aria-hidden className={`idrok idrok-${variant} ${className ?? ""}`}>
      <defs>
        {CUTS.slice(1).map((end, i) => (
          <clipPath id={`${id}-${i}`} key={end}>
            {/* qo'shni bo'laklar orasida chok qolmasligi uchun 1° ustma-ust */}
            <polygon points={`${CX},${CY} ${point(CUTS[i] - 1)} ${point((CUTS[i] + end) / 2)} ${point(end + 1)}`} />
          </clipPath>
        ))}
        <clipPath id={`${id}-core`}>
          <circle cx={CX} cy={CY} r="112" />
        </clipPath>
      </defs>
      <rect width="720" height="720" rx="180" fill="#f75739" />
      <g className="idrok-all">
        {CUTS.slice(1).map((end, i) => (
          <g className="idrok-finger" style={{ ["--i" as string]: i }} key={end}>
            <image href="/brand/idrok-splat.png" width="720" height="720" clipPath={`url(#${id}-${i})`} />
          </g>
        ))}
        <image href="/brand/idrok-splat.png" width="720" height="720" clipPath={`url(#${id}-core)`} />
      </g>
    </svg>
  );
}
