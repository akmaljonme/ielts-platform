"use client";
import { StudyCat } from "./StudyCat";
export function HomeHero({
  now,
  name,
  note,
  away,
}: {
  now: number;
  name: string;
  note: string;
  away: boolean;
  awayClass?: string;
}) {
  return (
    <header className="flex items-center justify-between gap-3 py-5">
      <div className="min-w-0">
        <p className="eyebrow">
          {now
            ? new Date(now + 18000000).getUTCDate() +
              "-" +
              "yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr".split(
                " ",
              )[new Date(now + 18000000).getUTCMonth()] +
              ", " +
              "yakshanba dushanba seshanba chorshanba payshanba juma shanba".split(
                " ",
              )[new Date(now + 18000000).getUTCDay()]
            : "IELTS"}
        </p>
        <h1 className="my-2 break-words text-3xl font-bold sm:text-4xl">
          Salom{name ? ", " + name : ""}!
        </h1>
        <p className="text-sm text-ink-600">{note}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden max-w-48 rounded-2xl rounded-br-sm bg-orange-50 p-3 text-sm font-medium text-orange-950 sm:block">
          Bugungi darsni birga boshlaymiz!
        </span>
        <StudyCat thinking={away} />
      </div>
    </header>
  );
}
