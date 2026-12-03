import { cn } from "@/lib/utils";

export type MascotPose = "wave" | "climb" | "point" | "lie" | "cheer" | "think";

const SRC = (name: string) => `/brand/mascot/${name}.webp`;
/** Ikki kadrli holatlar: kadrlar almashib, harakat hosil qiladi */
const FRAMES: Partial<Record<MascotPose, [string, string]>> = { wave: ["wave-1", "wave-2"], climb: ["climb-1", "climb-2"] };

/**
 * Platforma maskoti — galstukli mushukcha (public/brand/mascot).
 * `pose`: wave — salom beradi, climb — zinada, point — yon tomonni ko'rsatadi, lie — yotibdi, cheer — xursand, think — o'ylayapti.
 * `flip` — point holatida chap tomonni ko'rsatadi. `moving` — climb holatida kadrlar tez almashadi (tushayotgandek).
 * Harakatlar CSS'da (globals.css, .mascot-*), "harakatni kamaytirish" sozlamasida o'chadi.
 */
export function Mascot({ pose = "wave", flip, moving, className }: { pose?: MascotPose; flip?: boolean; moving?: boolean; className?: string }) {
  const frames = FRAMES[pose];
  const single = pose === "point" ? (flip ? "point-left" : "point-right") : pose;
  return (
    <span className={cn("mascot relative inline-block select-none", className)} role="img" aria-label="Xorazmiy mushukchasi">
      {frames ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SRC(frames[0])} alt="" draggable={false} className={cn("mascot-f1 absolute inset-0 h-full w-full object-contain", pose === "climb" && !moving && "mascot-still")} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SRC(frames[1])} alt="" draggable={false} className={cn("mascot-f2 absolute inset-0 h-full w-full object-contain", pose === "climb" && (moving ? "mascot-fast" : "mascot-still"))} />
        </>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={SRC(single)} alt="" draggable={false} className={cn("absolute inset-0 h-full w-full object-contain", pose === "point" && "mascot-poke")} />
      )}
    </span>
  );
}
