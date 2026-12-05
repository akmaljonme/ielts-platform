import { cn } from "@/lib/utils";

export type Mood = "calm" | "happy" | "angry" | "thinking";
export type Persona = "mafia" | "professor";

const PREFIX: Record<Persona, string> = { mafia: "don", professor: "prof" };
const src = (persona: Persona, name: string) => `/brand/panther/${PREFIX[persona]}-${name}.webp`;

/**
 * AI Instructor qahramoni: stol ortida o'tirgan pantera (public/brand/panther).
 * mafia — Don Pantera (shlyapa, kostyum, qo'lida qahva); professor — Professor Pantera (ko'zoynak, pidjak).
 * Kayfiyatga qarab rasm almashadi. Gapirayotganda "og'iz yopiq" va "og'iz ochiq" kadrlar almashib turadi:
 * jahlda — jahldor juftlik, boshqa paytda — xotirjam juftlik (CSS: .panther-*).
 */
export function Panther({ persona, mood, talking, className }: { persona: Persona; mood: Mood; talking: boolean; className?: string }) {
  const pair = mood === "angry" ? "angry" : "calm";
  const still = talking ? pair : mood;
  return (
    /* Pozitsiyani chaqiruvchi beradi (Instructor: absolute + bottom). Bu yerda `relative` qo'shilsa,
       u `absolute`ni bosib ketadi (cn oddiy birlashtirish, Tailwind'da relative keyin keladi). */
    <span className={cn("panther inline-block aspect-square select-none", mood === "angry" && !talking && "panther-shake", className)} role="img" aria-label={persona === "mafia" ? "Don Pantera" : "Professor Pantera"}>
      {/* key — kayfiyat almashganda rasm yumshoq paydo bo'ladi */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={`${persona}-${still}`} src={src(persona, still)} alt="" draggable={false} className="panther-in absolute inset-0 h-full w-full object-contain object-bottom" />
      {talking && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src(persona, `${pair}-talk`)} alt="" draggable={false} className="panther-talk absolute inset-0 h-full w-full object-contain object-bottom" />
      )}
      {/* Kadrlar oldindan yuklanadi — birinchi gapirishda miltillamasin */}
      <span hidden>
        {["calm", "calm-talk", "happy", "angry", "angry-talk", "thinking"].map((n) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={n} src={src(persona, n)} alt="" />
        ))}
      </span>
    </span>
  );
}
