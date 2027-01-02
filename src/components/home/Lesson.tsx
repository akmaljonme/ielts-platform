import { label, types, listeningNames, type Exercise } from "@/lib/learning";
const tips = [
  [
    "always — doim · some — ayrim",
    "Ism va sonlarni belgilang.",
    "Matndan ayni fikrni toping.",
    "Fikr zid bo‘lsa FALSE ni tanlang.",
    "Dalil yetmasa NOT GIVEN ni tanlang.",
  ],
  [
    "increase — ortish · decline — pasayish",
    "So‘z chegarasini tekshiring.",
    "Bo‘sh joyga kerakli so‘z turini aniqlang.",
    "Kalit so‘zning sinonimini toping.",
    "Javobni matndan aynan ko‘chiring.",
  ],
  [
    "aim — maqsad · result — natija",
    "Abzasning boshi va oxirini o‘qing.",
    "Asosiy fikrni bir gapda ayting.",
    "Bitta misolga aldanmang.",
    "Butun abzasga mos sarlavhani oling.",
  ],
  [
    "except — bundan tashqari · likely — ehtimol",
    "Savolning o‘zini o‘qing.",
    "Dalil asosida javobni taxmin qiling.",
    "Zid variantlarni chiqarib tashlang.",
    "Qolgan javobni matn bilan solishtiring.",
  ],
  [
    "cause — sabab · effect — oqibat",
    "Savoldagi noyob belgini toping.",
    "Sinonimlarini taxmin qiling.",
    "Abzaslarni tez ko‘zdan kechiring.",
    "Dalilni to‘liq gap bilan tasdiqlang.",
  ],
];
export function Lesson({ q, week }: { q: Exercise; week: number }) {
  const i = types.indexOf(q.type);
  const lines =
    q.skill === "reading"
      ? q.type === "ynng" ? [
        "agree — qo‘shilmoq · oppose — qarshi bo‘lmoq",
        "Savoldagi fikrni muallifning fikri bilan solishtiring.",
        "Muallif shu fikrni qo‘llasa, YES ni tanlang.",
        "Muallif qarshi fikr bildirsa, NO ni tanlang.",
        "Muallifning munosabati noma’lum bo‘lsa, NOT GIVEN ni tanlang.",
      ] : (tips[i] ?? tips[4])
      : [
          [
            "double — ikkita · spell — harflab aytish",
            "fee — to‘lov · avenue — shohko‘cha",
            "actually — aslida · instead — o‘rniga",
            "column — ustun · row — qator",
            "link — bog‘lash · stress — urg‘u",
          ][week % 5],
          "Bo‘sh joydan oldingi so‘zni o‘qing.",
          "Javob turini oldindan taxmin qiling.",
          "So‘zlovchi fikrini o‘zgartirsa, oxirgi variantni yozing.",
          "Imlo va birliklarni tekshiring.",
        ];
  return (
    <div className="space-y-2 rounded-2xl bg-orange-500/10 p-4">
      <strong>
        3 daqiqalik dars ·{" "}
        {q.skill === "reading" ? label(q.type) : listeningNames[week % 5]}
      </strong>
      {lines.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </div>
  );
}
