import { cn } from "@/lib/utils";

export type Mood = "calm" | "happy" | "angry" | "thinking";
export type Persona = "mafia" | "professor";

const FUR = "#2b2f36";
const FUR_D = "#1c1f24";
const MUZZLE = "#4a505a";
const EYE = "#f2c94c";

/** Yuz: qosh, ko'z va og'iz kayfiyatga qarab o'zgaradi; gapirayotganda og'iz ochilib-yopiladi (CSS: .panther-*). */
function Head({ mood, talking, persona }: { mood: Mood; talking: boolean; persona: Persona }) {
  // Qoshlar: jahlda ichkariga egiladi, o'ylaganda bittasi ko'tariladi
  const brow = {
    calm: ["M150 96 q16 -7 32 -2", "M218 94 q16 -5 32 2"],
    happy: ["M150 92 q16 -9 32 -4", "M218 88 q16 -5 32 4"],
    angry: ["M150 86 l34 14", "M250 86 l-34 14"],
    thinking: ["M150 98 q16 -5 32 0", "M218 84 q16 -8 32 -1"],
  }[mood];
  const squint = mood === "angry" ? 0.55 : persona === "mafia" && mood === "calm" ? 0.7 : 1;
  return (
    <g className={cn("panther-head", mood === "angry" && "panther-shake", talking && "panther-nod")}>
      {/* quloqlar */}
      <circle cx="136" cy="62" r="24" fill={FUR} /><circle cx="136" cy="64" r="12" fill="#6b4a57" />
      <circle cx="264" cy="62" r="24" fill={FUR} /><circle cx="264" cy="64" r="12" fill="#6b4a57" />
      {/* bosh */}
      <path d="M118 110 q0 -66 82 -66 q82 0 82 66 q0 42 -34 66 q-22 16 -48 16 q-26 0 -48 -16 q-34 -24 -34 -66z" fill={FUR} />
      <path d="M152 150 q0 -30 48 -30 q48 0 48 30 q0 34 -48 40 q-48 -6 -48 -40z" fill={MUZZLE} />
      {/* ko'zlar */}
      {mood === "happy" ? (
        <g stroke={EYE} strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M152 116 q14 -14 28 0" /><path d="M220 116 q14 -14 28 0" />
        </g>
      ) : (
        <g className="panther-eyes">
          <g transform={`translate(166 114) scale(1 ${squint})`}><ellipse rx="15" ry="11" fill={EYE} /><ellipse cx={mood === "thinking" ? 4 : 0} cy={mood === "thinking" ? -4 : 0} rx="4.5" ry="9" fill="#111" /></g>
          <g transform={`translate(234 114) scale(1 ${squint})`}><ellipse rx="15" ry="11" fill={EYE} /><ellipse cx={mood === "thinking" ? 4 : 0} cy={mood === "thinking" ? -4 : 0} rx="4.5" ry="9" fill="#111" /></g>
        </g>
      )}
      <g stroke={FUR_D} strokeWidth="7" fill="none" strokeLinecap="round"><path d={brow[0]} /><path d={brow[1]} /></g>
      {/* burun va og'iz */}
      <path d="M188 138 h24 l-12 13z" fill="#d98a9c" />
      <path d="M200 151 v8" stroke={FUR_D} strokeWidth="3" strokeLinecap="round" />
      {talking ? (
        <ellipse className="panther-mouth" cx="200" cy="168" rx="13" ry="9" fill="#1a0f12" />
      ) : mood === "happy" ? (
        <path d="M178 160 q22 22 44 0" stroke={FUR_D} strokeWidth="4" fill="none" strokeLinecap="round" />
      ) : mood === "angry" ? (
        <g><path d="M180 172 q20 -14 40 0" stroke={FUR_D} strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M188 166 l4 6 l4 -6 M204 166 l4 6 l4 -6" fill="#fff" stroke="#fff" strokeWidth="1" /></g>
      ) : (
        <path d={persona === "mafia" ? "M182 164 q16 6 36 -4" : "M184 164 q16 8 32 0"} stroke={FUR_D} strokeWidth="4" fill="none" strokeLinecap="round" />
      )}
      {/* mo'ylov */}
      <g stroke="#9aa1ab" strokeWidth="1.6" strokeLinecap="round" opacity="0.7">
        <path d="M150 150 h-34 M152 160 l-32 8 M250 150 h34 M248 160 l32 8" />
      </g>
      {persona === "professor" && (
        <g fill="none" stroke="#c9a24a" strokeWidth="4">
          <circle cx="166" cy="114" r="22" /><circle cx="234" cy="114" r="22" /><path d="M188 112 q12 -8 24 0 M144 110 l-22 -8 M256 110 l22 -8" />
        </g>
      )}
      {persona === "mafia" && (
        <g>
          <ellipse cx="200" cy="58" rx="112" ry="14" fill="#15171b" />
          <path d="M132 58 q4 -52 68 -52 q64 0 68 52z" fill="#1d2025" />
          <path d="M131 48 h138 v10 h-138z" fill="#8b1e2d" />
        </g>
      )}
      {mood === "angry" && (
        <g className="panther-vein" stroke="#e5484d" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M286 70 q10 4 8 14 M306 74 q-10 4 -8 14 M290 100 q10 -4 14 4 M310 96 q-8 2 -10 10" />
        </g>
      )}
      {mood === "thinking" && (
        <g className="panther-dots" fill={MUZZLE}><circle cx="296" cy="64" r="5" /><circle cx="314" cy="48" r="7" /><circle cx="336" cy="28" r="9" /></g>
      )}
    </g>
  );
}

/**
 * AI Instructor qahramoni (vektor chizma): stol ortida o'tirgan pantera.
 * mafia — shlyapali, orqaga suyangan, qo'lida bug'lanib turgan qahva; professor — ko'zoynakli, qo'llari stol ustida.
 */
export function Panther({ persona, mood, talking, className }: { persona: Persona; mood: Mood; talking: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 400 380" className={cn("panther", className)} role="img" aria-label={persona === "mafia" ? "Don Pantera" : "Professor Pantera"}>
      <defs>
        <pattern id="pinstripe" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#22252c" /><path d="M7 0 v14" stroke="#5b6170" strokeWidth="1.2" /></pattern>
        <pattern id="tweed" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#6b5a45" /><path d="M0 10 L10 0" stroke="#7d6b54" strokeWidth="2" /></pattern>
      </defs>
      {persona === "mafia" ? (
        <g className="panther-lean">
          {/* orqaga tashlangan qo'l */}
          <path d="M284 250 q64 -30 58 -112 q-4 -30 -34 -26" stroke="url(#pinstripe)" strokeWidth="44" fill="none" strokeLinecap="round" />
          {/* tana */}
          <path d="M92 380 q0 -150 108 -168 q108 18 108 168z" fill="url(#pinstripe)" />
          <path d="M170 214 l30 44 l30 -44 l-12 -8 h-36z" fill="#f4f1ea" />
          <path d="M200 232 l-10 18 l10 76 l10 -76z" fill="#8b1e2d" />
          <path d="M170 214 l-28 12 l44 78z M230 214 l28 12 l-44 78z" fill="#191b20" />
          <Head mood={mood} talking={talking} persona={persona} />
          {/* qahva tutgan qo'l va bug' */}
          <path d="M112 330 q-46 -30 -30 -96" stroke="url(#pinstripe)" strokeWidth="42" fill="none" strokeLinecap="round" />
          <circle cx="82" cy="226" r="20" fill={FUR} />
          <g className={mood === "angry" ? "panther-cup-shake" : undefined}>
            <path d="M52 186 h44 l-5 34 q-17 8 -34 0z" fill="#f4f1ea" /><path d="M96 192 q16 2 12 14 q-4 8 -14 6" stroke="#f4f1ea" strokeWidth="5" fill="none" />
            <ellipse cx="74" cy="187" rx="22" ry="5" fill="#3b2418" />
            <g className="panther-steam" stroke="#9aa1ab" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7">
              <path d="M64 176 q-10 -14 0 -26 q10 -12 0 -26" /><path d="M82 172 q-10 -14 0 -26 q10 -12 0 -30" />
            </g>
          </g>
        </g>
      ) : (
        <g>
          <path d="M84 380 q0 -150 116 -168 q116 18 116 168z" fill="url(#tweed)" />
          <path d="M168 214 l32 46 l32 -46 l-12 -8 h-40z" fill="#f4f1ea" />
          <path d="M200 234 l-11 18 l11 80 l11 -80z" fill="#0d7650" />
          <path d="M168 214 l-30 14 l48 82z M232 214 l30 14 l-48 82z" fill="#574834" />
          <Head mood={mood} talking={talking} persona={persona} />
          {/* qo'llar: gapirganda biri ko'tariladi */}
          <path d="M108 330 q20 30 78 30" stroke="url(#tweed)" strokeWidth="42" fill="none" strokeLinecap="round" />
          <g className={talking ? "panther-gesture" : undefined}>
            <path d="M292 330 q-20 30 -78 30" stroke="url(#tweed)" strokeWidth="42" fill="none" strokeLinecap="round" />
            <ellipse cx="212" cy="358" rx="26" ry="18" fill={FUR} />
          </g>
          <ellipse cx="188" cy="360" rx="26" ry="18" fill={FUR} />
          <path d="M176 352 v16 M188 350 v18 M200 352 v16" stroke={FUR_D} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
