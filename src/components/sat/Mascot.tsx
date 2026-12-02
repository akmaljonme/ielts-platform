import { cn } from "@/lib/utils";

export type MascotPose = "wave" | "climb" | "point" | "lie";

/**
 * Platforma maskoti — galstukli mushukcha (vektor chizma, rasm fayli kerak emas).
 * `pose`: wave — salom beradi, climb — zinada turibdi, point — yon tomonga ko'rsatadi, lie — yotibdi.
 * `flip` — chapga qaratadi (point holatida chapdagi blokni ko'rsatadi).
 * Harakatlar CSS'da (globals.css, .mascot-*), "harakatni kamaytirish" sozlamasida o'chadi.
 */
export function Mascot({ pose = "wave", flip, className }: { pose?: MascotPose; flip?: boolean; className?: string }) {
  const fur = "#f2a65a";
  const dark = "#d9843c";
  const cream = "#fdeedd";
  const ink = "#123d2b";
  return (
    <svg viewBox="0 0 130 140" className={cn("mascot", className)} style={flip ? { transform: "scaleX(-1)" } : undefined} role="img" aria-label="BandUp mushukchasi">
      {/* dum */}
      <g className="mascot-tail">
        <path d="M86 112 q30 0 26 -34" stroke={dark} strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>
      {/* oyoqlar */}
      <ellipse cx="50" cy="130" rx="11" ry="6.5" fill={dark} />
      <ellipse cx="80" cy="130" rx="11" ry="6.5" fill={dark} />
      {/* tana */}
      <ellipse cx="65" cy="103" rx="30" ry="29" fill={fur} />
      <ellipse cx="65" cy="109" rx="18" ry="20" fill={cream} />
      {/* chap qo'l */}
      {pose === "climb" ? (
        <path d="M40 96 q-12 -14 -8 -30" stroke={fur} strokeWidth="12" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M40 96 q-8 10 -4 22" stroke={fur} strokeWidth="12" fill="none" strokeLinecap="round" />
      )}
      {/* o'ng qo'l */}
      {pose === "wave" || pose === "lie" ? (
        <g className="mascot-arm">
          <path d="M90 94 q16 -8 18 -28" stroke={fur} strokeWidth="12" fill="none" strokeLinecap="round" />
          <circle cx="108" cy="64" r="7.5" fill={cream} />
        </g>
      ) : pose === "point" ? (
        <g className="mascot-point">
          <path d="M90 98 h26" stroke={fur} strokeWidth="12" fill="none" strokeLinecap="round" />
          <circle cx="119" cy="98" r="7" fill={cream} />
        </g>
      ) : (
        <path d="M90 96 q12 -14 8 -30" stroke={fur} strokeWidth="12" fill="none" strokeLinecap="round" />
      )}
      {/* galstuk */}
      <path d="M65 78 l-6 6 6 6 6 -6z" fill="#0d7650" />
      <path d="M65 90 l-7 18 7 8 7 -8z" fill="#16865d" />
      {/* bosh */}
      <g className="mascot-head">
        <path d="M34 40 L28 8 L56 26 Z" fill={fur} />
        <path d="M37 33 L34 17 L48 26 Z" fill="#f8c9a4" />
        <path d="M96 40 L102 8 L74 26 Z" fill={fur} />
        <path d="M93 33 L96 17 L82 26 Z" fill="#f8c9a4" />
        <ellipse cx="65" cy="50" rx="36" ry="30" fill={fur} />
        <path d="M65 21 v9 M55 23 l2 8 M75 23 l-2 8" stroke={dark} strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="65" cy="61" rx="16" ry="11" fill={cream} />
        <circle cx="40" cy="60" r="5" fill="#f6a48e" opacity="0.55" />
        <circle cx="90" cy="60" r="5" fill="#f6a48e" opacity="0.55" />
        <g className="mascot-eyes">
          <ellipse cx="50" cy="48" rx="5.2" ry="6.8" fill={ink} />
          <ellipse cx="80" cy="48" rx="5.2" ry="6.8" fill={ink} />
          <circle cx="51.8" cy="45.4" r="1.9" fill="#fff" />
          <circle cx="81.8" cy="45.4" r="1.9" fill="#fff" />
        </g>
        <path d="M61 56 h8 l-4 4.5z" fill="#e2766f" />
        <path d="M65 60.5 q-4 5 -8.5 2 M65 60.5 q4 5 8.5 2" stroke={ink} strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <path d="M36 54 h-13 M37 59 l-12 4 M94 54 h13 M93 59 l12 4" stroke={ink} strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
      </g>
    </svg>
  );
}
