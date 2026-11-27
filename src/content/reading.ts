import type { ReadingPassage, ReadingMock, TypeDrill } from "./types";

// ============================================================
// Reading kontenti — 100% original matnlar (IELTS Academic uslubida).
// `evidence` maydoni paragraf matnidan so'zma-so'z nusxa bo'lishi shart.
// ============================================================

const TFNG_OPTIONS = [
  { value: "TRUE", label: "TRUE" },
  { value: "FALSE", label: "FALSE" },
  { value: "NOT GIVEN", label: "NOT GIVEN" },
];

const YNNG_OPTIONS = [
  { value: "YES", label: "YES" },
  { value: "NO", label: "NO" },
  { value: "NOT GIVEN", label: "NOT GIVEN" },
];

// ------------------------------------------------------------
// PASSAGE 1 — The Long Road to Refrigeration
// ------------------------------------------------------------
const passage1: ReadingPassage = {
  id: "rp-1",
  part: 1,
  title: "The Long Road to Refrigeration",
  topic: "Texnologiya tarixi (sovutish)",
  difficulty: "oson",
  paragraphs: [
    {
      text: "For most of human history, keeping food cool was a matter of geography rather than technology. Communities living near mountains could collect snow in winter and pack it into pits lined with straw, where it might survive well into the summer. In warmer lowland regions, people relied instead on salting, smoking and drying, methods that preserved food but changed its taste and texture considerably. Fresh milk, meat and fish therefore remained luxuries for anyone who did not live close to where they were produced.",
    },
    {
      text: "The first serious attempts to store natural ice on a large scale took the form of the ice house. These buildings were usually partly underground, with thick walls and a drain at the bottom so that meltwater could escape. Wealthy landowners built them on their estates, and by the eighteenth century many large houses in northern Europe had one. Ice was cut from frozen lakes and ponds in January and February, then stacked in blocks separated by layers of sawdust. A well-designed ice house could lose as little as a third of its contents over a year, although poorly built ones were often empty by midsummer.",
    },
    {
      text: "In the nineteenth century, ice became a commercial product. Merchants discovered that blocks harvested from cold northern lakes could be shipped to hot cities thousands of kilometres away, provided they were insulated carefully. The trade grew rapidly, and ice was soon being sold to hotels, hospitals and breweries. Brewers were among the most enthusiastic customers, because certain types of beer could only be produced at low temperatures, and a reliable supply of ice allowed them to work throughout the year rather than only in the cooler months.",
    },
    {
      text: "Domestic customers benefited too. The so-called icebox, a wooden cabinet lined with tin or zinc, became a common piece of kitchen furniture in many towns. A block of ice was placed in a compartment at the top, and as cold air sank, it cooled the food stored below. Deliveries were made by an iceman, who carried the blocks into homes several times a week. Families had to remember to empty the tray of meltwater regularly; otherwise, it would overflow onto the kitchen floor. In towns, the iceman's horse-drawn cart became a familiar sight, and children would often follow it in summer hoping to be given small chips of ice.",
    },
    {
      text: "Natural ice, however, had serious drawbacks. Its supply depended entirely on the weather, and a mild winter could cause shortages and sharp price rises the following summer. There were also concerns about cleanliness. As rivers and lakes near growing cities became polluted, doctors began to warn that ice cut from them could carry disease, and some cities introduced inspections to check where ice had come from.",
    },
    {
      text: "These problems encouraged inventors to look for ways of producing cold artificially. Scientists had known since the previous century that when a liquid evaporates, it absorbs heat from its surroundings. The challenge was to turn this principle into a practical machine. Early devices used substances such as ether and ammonia, which evaporate easily at low temperatures. They were large, noisy and expensive, and some of the chemicals were poisonous or flammable, so the first machines were installed in factories rather than homes. Nevertheless, by the end of the century, plants producing manufactured ice were operating in many cities, and their product was widely advertised as purer than ice taken from lakes.",
    },
    {
      text: "The electric household refrigerator appeared in the early twentieth century, but it took several decades to become widespread. Early models cost more than a family car, and many homes were not yet connected to an electricity supply. Leaks of toxic gases from early machines also made some buyers nervous. It was only when safer cooling chemicals were introduced, and mass production lowered prices, that refrigerators began to replace iceboxes in ordinary kitchens.",
    },
    {
      text: "The consequences reached far beyond the kitchen. Because perishable food could now be stored for longer, families shopped less frequently and bought in larger quantities. Supermarkets, with their long rows of chilled cabinets, depended on the same technology. Farmers were able to sell their produce to distant markets, and diets in many countries became more varied. Ironically, later generations discovered that the very chemicals which had made refrigerators safe for the home were damaging the atmosphere, and they had to be replaced in turn — a reminder that solutions to one problem can create new ones.",
    },
  ],
  groups: [
    {
      id: "rp1-g1",
      type: "tfng",
      instructions:
        "Questions 1–6\nDo the following statements agree with the information given in Reading Passage 1?\nIn boxes 1–6 on your answer sheet, write\nTRUE if the statement agrees with the information\nFALSE if the statement contradicts the information\nNOT GIVEN if there is no information on this",
      sharedOptions: TFNG_OPTIONS,
      questions: [
        {
          id: "rp1-q1",
          number: 1,
          kind: "choice",
          prompt:
            "In lowland areas, the traditional methods used to preserve food affected its flavour.",
          answer: ["TRUE"],
          evidence:
            "In warmer lowland regions, people relied instead on salting, smoking and drying, methods that preserved food but changed its taste and texture considerably.",
          explanation:
            "Matnda “changed its taste and texture considerably” deyilgan. “taste” = “flavour”, demak usullar ta'mga ta'sir qilgan — javob TRUE.",
        },
        {
          id: "rp1-q2",
          number: 2,
          kind: "choice",
          prompt: "Ice houses were normally built completely above ground.",
          answer: ["FALSE"],
          evidence:
            "These buildings were usually partly underground, with thick walls and a drain at the bottom so that meltwater could escape.",
          explanation:
            "Matnda ice house'lar “usually partly underground” (odatda qisman yer ostida) bo'lgani aytilgan. Bu “completely above ground” fikriga zid, shuning uchun javob FALSE.",
        },
        {
          id: "rp1-q3",
          number: 3,
          kind: "choice",
          prompt:
            "Ice houses in northern Europe kept ice for longer than those in other regions.",
          answer: ["NOT GIVEN"],
          evidence:
            "Wealthy landowners built them on their estates, and by the eighteenth century many large houses in northern Europe had one.",
          explanation:
            "Matnda shimoliy Yevropada ko'plab ice house bo'lgani aytilgan, lekin ularni boshqa hududlar bilan solishtirish yo'q. Shuning uchun javob NOT GIVEN.",
        },
        {
          id: "rp1-q4",
          number: 4,
          kind: "choice",
          prompt:
            "A steady supply of ice enabled brewers to extend their working season.",
          answer: ["TRUE"],
          evidence:
            "a reliable supply of ice allowed them to work throughout the year rather than only in the cooler months",
          explanation:
            "Matnda “a reliable supply of ice allowed them to work throughout the year” deyilgan. “steady supply” = “reliable supply”, “extend their working season” = butun yil ishlash — javob TRUE.",
        },
        {
          id: "rp1-q5",
          number: 5,
          kind: "choice",
          prompt: "Customers usually paid the iceman at the end of each month.",
          answer: ["NOT GIVEN"],
          evidence:
            "Deliveries were made by an iceman, who carried the blocks into homes several times a week.",
          explanation:
            "Matnda iceman haftasiga bir necha marta muz olib kelgani aytilgan, ammo to'lov qanday yoki qachon qilingani haqida ma'lumot yo'q. Javob NOT GIVEN.",
        },
        {
          id: "rp1-q6",
          number: 6,
          kind: "choice",
          prompt: "A mild winter generally caused ice to become cheaper.",
          answer: ["FALSE"],
          evidence:
            "Its supply depended entirely on the weather, and a mild winter could cause shortages and sharp price rises the following summer.",
          explanation:
            "Matnga ko'ra iliq qish “shortages and sharp price rises” — tanqislik va narx keskin oshishiga olib kelgan. “cheaper” bunga zid, shuning uchun FALSE.",
        },
      ],
    },
    {
      id: "rp1-g2",
      type: "sentence-completion",
      instructions:
        "Questions 7–10\nComplete the sentences below.\nChoose NO MORE THAN TWO WORDS from the passage for each answer.\nWrite your answers in boxes 7–10 on your answer sheet.",
      questions: [
        {
          id: "rp1-q7",
          number: 7,
          kind: "text",
          prompt:
            "Inside an ice house, the blocks of ice were kept apart by layers of ____.",
          answer: ["sawdust"],
          evidence: "then stacked in blocks separated by layers of sawdust",
          explanation:
            "Matnda “stacked in blocks separated by layers of sawdust” deyilgan. “kept apart” = “separated”, shuning uchun javob “sawdust”.",
        },
        {
          id: "rp1-q8",
          number: 8,
          kind: "text",
          prompt: "The inside of an icebox was covered with either tin or ____.",
          answer: ["zinc"],
          evidence: "a wooden cabinet lined with tin or zinc",
          explanation:
            "Icebox “a wooden cabinet lined with tin or zinc” deb ta'riflangan. “lined with” = “covered with” — javob “zinc”.",
        },
        {
          id: "rp1-q9",
          number: 9,
          kind: "text",
          prompt:
            "Because of health fears, some cities carried out ____ to find out where ice had been collected.",
          answer: ["inspections", "inspection"],
          evidence:
            "some cities introduced inspections to check where ice had come from",
          explanation:
            "Matnda “some cities introduced inspections to check where ice had come from” deyilgan. “find out where ice had been collected” = “check where ice had come from” — javob “inspections”.",
        },
        {
          id: "rp1-q10",
          number: 10,
          kind: "text",
          prompt:
            "Manufactured ice was promoted as being ____ than natural ice from lakes.",
          answer: ["purer", "more pure"],
          evidence:
            "their product was widely advertised as purer than ice taken from lakes",
          explanation:
            "“promoted” = “advertised”. Matnda zavod muzi “purer than ice taken from lakes” deb reklama qilingan, shuning uchun javob “purer”.",
        },
      ],
    },
    {
      id: "rp1-g3",
      type: "mcq",
      instructions:
        "Questions 11–13\nChoose the correct letter, A, B, C or D.\nWrite the correct letter in boxes 11–13 on your answer sheet.",
      questions: [
        {
          id: "rp1-q11",
          number: 11,
          kind: "choice",
          prompt: "Why were the first cooling machines installed in factories?",
          options: [
            { value: "A", label: "Factories needed far more ice than households." },
            { value: "B", label: "The machines were too costly and hazardous for homes." },
            { value: "C", label: "Homes were not yet connected to electricity." },
            { value: "D", label: "Ammonia could only be obtained by factories." },
          ],
          answer: ["B"],
          evidence:
            "They were large, noisy and expensive, and some of the chemicals were poisonous or flammable, so the first machines were installed in factories rather than homes.",
          explanation:
            "Matnda mashinalar “expensive” va kimyoviy moddalar “poisonous or flammable” bo'lgani uchun zavodlarga o'rnatilgani aytilgan. “costly and hazardous” — aynan shu paraphrase, javob B. Elektr (C) muzlatgichlar haqidagi keyingi paragrafga tegishli.",
        },
        {
          id: "rp1-q12",
          number: 12,
          kind: "choice",
          prompt:
            "According to the writer, what finally allowed refrigerators to replace iceboxes?",
          options: [
            { value: "A", label: "government support for electricity networks" },
            { value: "B", label: "the development of smaller, quieter models" },
            { value: "C", label: "safer chemicals and cheaper production" },
            { value: "D", label: "a decline in the supply of natural ice" },
          ],
          answer: ["C"],
          evidence:
            "It was only when safer cooling chemicals were introduced, and mass production lowered prices, that refrigerators began to replace iceboxes in ordinary kitchens.",
          explanation:
            "Matnda “safer cooling chemicals” va “mass production lowered prices” tufayli muzlatgichlar iceboxlarni almashtirgani aytilgan. Bu C variantiga to'liq mos.",
        },
        {
          id: "rp1-q13",
          number: 13,
          kind: "choice",
          prompt: "What point does the writer make in the final paragraph?",
          options: [
            { value: "A", label: "Refrigerators made weekly shopping more expensive." },
            { value: "B", label: "Farmers were reluctant to sell to distant markets." },
            { value: "C", label: "Supermarkets existed before refrigeration was common." },
            { value: "D", label: "A technological solution may later cause problems of its own." },
          ],
          answer: ["D"],
          evidence: "a reminder that solutions to one problem can create new ones",
          explanation:
            "Oxirgi paragraf “solutions to one problem can create new ones” degan fikr bilan tugaydi: xavfsiz kimyoviy moddalar keyinchalik atmosferaga zarar keltirgan. Bu D variantining paraphrase'i.",
        },
      ],
    },
  ],
};

// ------------------------------------------------------------
// PASSAGE 2 — Bringing Back the Meadows Beneath the Sea
// ------------------------------------------------------------
const passage2: ReadingPassage = {
  id: "rp-2",
  part: 2,
  title: "Bringing Back the Meadows Beneath the Sea",
  topic: "Ekologiya (dengiz o'tlarini tiklash)",
  difficulty: "o'rta",
  paragraphs: [
    {
      label: "A",
      text: "Seagrass meadows are among the least appreciated habitats on the planet. Unlike coral reefs, which attract divers and documentary makers, they look from the surface like nothing more than patches of dark water. Yet these underwater flowering plants, which grow in shallow coastal zones on every continent except Antarctica, perform an astonishing range of services. They provide shelter for young fish, stabilise sediment on the sea floor, and absorb carbon at a rate that, per hectare, can exceed that of many land-based forests. Some estimates suggest that seagrass covers less than a fifth of one percent of the ocean floor, yet it may account for around a tenth of the carbon buried in ocean sediments each year. Coastal communities also depend on it indirectly, since many commercially important fish spend their early lives sheltering among its leaves.",
    },
    {
      label: "B",
      text: "Despite their value, seagrass meadows have been disappearing for at least a century. The causes are varied. Run-off from farmland carries fertilisers into coastal waters, encouraging the growth of algae that block sunlight from reaching the plants. Boat anchors and propellers tear up roots, while coastal construction buries meadows under sand or concrete. In some regions, disease has also played a part, wiping out large areas within a few seasons. Because the losses happened gradually and out of sight, they went largely unnoticed until scientists began comparing modern surveys with older maps. These comparisons revealed that, in certain bays, more than half of the meadows recorded a century earlier had vanished entirely.",
    },
    {
      label: "C",
      text: "Early efforts to bring seagrass back were often disappointing. The usual method involved digging up clumps of plants from healthy meadows and replanting them by hand in bare areas. This was slow, expensive work, and it damaged the donor sites. Worse, the transplanted clumps frequently failed: storms washed them away, or they simply withered for reasons that were not fully understood. For many years, a large proportion of restoration projects reported survival rates so low that some marine biologists questioned whether the effort was worthwhile. Part of the problem was scale: even a large team of divers could replant only a small area in a season, while losses elsewhere continued to far exceed any gains.",
    },
    {
      label: "D",
      text: "A turning point came when researchers shifted their attention from adult plants to seeds. Seagrass flowers and produces seeds underwater, and in some species a single square metre of meadow can release thousands of them in a season. A research team working in a sheltered bay began collecting flowering shoots from healthy meadows by boat, storing them in tanks until the seeds dropped, and then scattering the seeds over the restoration area. Because only a small fraction of each donor meadow's shoots was harvested, the method caused far less harm than transplanting clumps. The approach also made it possible to cover large areas quickly. Small boats could release seeds over many hectares in a single day, a task that would have taken divers months by hand. The researchers chose their sites carefully, avoiding areas exposed to strong currents, which might carry the seeds away before they could settle into the sediment.",
    },
    {
      label: "E",
      text: "The results surprised even the team itself. Within a decade, seeds scattered over a few dozen hectares had grown into continuous meadows covering several thousand. The new meadows spread far beyond the areas originally sown, as the young plants began to flower and release seeds of their own. Water clarity in the bay improved, since the plants trapped fine particles that had previously clouded the water, and fish species that had not been recorded locally for decades returned. Local fishermen reported larger catches of species that use the meadows as nurseries, and birds that feed on seagrass were seen in growing numbers each winter. For a habitat that many had written off as impossible to restore, the change was remarkable.",
    },
    {
      label: "F",
      text: "Measuring the carbon benefits proved more complicated. The researchers took cores of sediment from the restored meadows at regular intervals and analysed how much carbon had accumulated. They found that storage increased steadily as the meadows matured, but that it took several years before the restored sites stored carbon at levels comparable to natural meadows. They also cautioned that warmer water during heatwaves could cause seagrass to die back, releasing some of the stored carbon. For this reason, they argued, restored meadows should not be treated as a guaranteed way to offset emissions. Some policy advisers had hoped that restored meadows could be included in carbon trading schemes, allowing companies to pay for restoration in exchange for credits. The team's findings suggest that any such scheme would need to allow for losses as well as gains.",
    },
    {
      label: "G",
      text: "The project has since become a model for similar schemes elsewhere, but its leaders stress that seeds alone are not enough. Restoration only succeeds, they point out, where the original causes of loss have been addressed. In the bay where the work began, water quality had already improved because of stricter controls on sewage and farm run-off. Without such measures, they warn, newly planted meadows are likely to meet the same fate as the ones they replace. They also recommend that new projects begin with a small trial area, so that local conditions can be tested before large quantities of seed are collected. Patience, they add, is essential: a meadow that takes a decade to establish may need many more years before its full benefits are felt.",
    },
  ],
  groups: [
    {
      id: "rp2-g1",
      type: "matching-headings",
      instructions:
        "Questions 14–20\nReading Passage 2 has seven paragraphs, A–G.\nChoose the correct heading for each paragraph from the list of headings below.\nWrite the correct number, i–x, in boxes 14–20 on your answer sheet.",
      sharedOptions: [
        { value: "i", label: "i. Reasons why initial attempts fell short" },
        { value: "ii", label: "ii. A valuable ecosystem that is easy to overlook" },
        { value: "iii", label: "iii. The economic cost of restoration projects" },
        { value: "iv", label: "iv. Switching focus to a different stage of the plant's life" },
        { value: "v", label: "v. Growth that exceeded predictions" },
        { value: "vi", label: "vi. A range of threats to coastal plants" },
        { value: "vii", label: "vii. The importance of tackling underlying problems" },
        { value: "viii", label: "viii. Difficulties in measuring an environmental benefit" },
        { value: "ix", label: "ix. How seagrass is grown in laboratories" },
        { value: "x", label: "x. Public opposition to marine conservation" },
      ],
      questions: [
        {
          id: "rp2-q14",
          number: 14,
          kind: "choice",
          prompt: "Paragraph A",
          answer: ["ii"],
          evidence:
            "Seagrass meadows are among the least appreciated habitats on the planet.",
          explanation:
            "A paragraf seagrass “least appreciated” (kam qadrlanadigan) bo'lsa ham ko'p foyda keltirishini aytadi. “easy to overlook” + “valuable” — heading ii.",
        },
        {
          id: "rp2-q15",
          number: 15,
          kind: "choice",
          prompt: "Paragraph B",
          answer: ["vi"],
          evidence: "The causes are varied.",
          explanation:
            "B paragrafda o'g'itlar, qayiq langarlari, qurilish va kasallik kabi turli sabablar sanab o'tilgan. “The causes are varied” = “a range of threats” — heading vi.",
        },
        {
          id: "rp2-q16",
          number: 16,
          kind: "choice",
          prompt: "Paragraph C",
          answer: ["i"],
          evidence: "Early efforts to bring seagrass back were often disappointing.",
          explanation:
            "C paragraf dastlabki urinishlar “disappointing” bo'lgani va nima uchun muvaffaqiyatsiz bo'lganini tushuntiradi. “Early efforts” = “initial attempts” — heading i. Xarajat (iii) faqat bir detal, asosiy g'oya emas.",
        },
        {
          id: "rp2-q17",
          number: 17,
          kind: "choice",
          prompt: "Paragraph D",
          answer: ["iv"],
          evidence:
            "A turning point came when researchers shifted their attention from adult plants to seeds.",
          explanation:
            "D paragrafda olimlar e'tiborni “from adult plants to seeds” ga o'tkazgani aytilgan. “shifted their attention” = “switching focus”, urug' — o'simlik hayotining boshqa bosqichi. Heading iv.",
        },
        {
          id: "rp2-q18",
          number: 18,
          kind: "choice",
          prompt: "Paragraph E",
          answer: ["v"],
          evidence: "The results surprised even the team itself.",
          explanation:
            "E paragrafda natijalar jamoaning o'zini ham hayratda qoldirgani va o'tloqlar minglab gektargacha o'sgani aytilgan. “surprised” = kutilganidan oshib ketgan — heading v.",
        },
        {
          id: "rp2-q19",
          number: 19,
          kind: "choice",
          prompt: "Paragraph F",
          answer: ["viii"],
          evidence: "Measuring the carbon benefits proved more complicated.",
          explanation:
            "F paragraf uglerod foydasini o'lchash “more complicated” bo'lganini tushuntiradi. “Measuring the carbon benefits” = “measuring an environmental benefit” — heading viii.",
        },
        {
          id: "rp2-q20",
          number: 20,
          kind: "choice",
          prompt: "Paragraph G",
          answer: ["vii"],
          evidence:
            "Restoration only succeeds, they point out, where the original causes of loss have been addressed.",
          explanation:
            "G paragrafga ko'ra tiklash faqat “the original causes of loss have been addressed” bo'lsa muvaffaqiyatli bo'ladi. “original causes” = “underlying problems” — heading vii.",
        },
      ],
    },
    {
      id: "rp2-g2",
      type: "summary-completion",
      title: "The seed-based restoration method",
      instructions:
        "Questions 21–24\nComplete the summary below.\nChoose NO MORE THAN TWO WORDS from the passage for each answer.\nWrite your answers in boxes 21–24 on your answer sheet.",
      questions: [
        {
          id: "rp2-q21",
          number: 21,
          kind: "text",
          prompt:
            "Working from boats, the team gathered ____ from healthy meadows.",
          answer: ["flowering shoots", "shoots"],
          evidence:
            "began collecting flowering shoots from healthy meadows by boat",
          explanation:
            "Matnda “collecting flowering shoots from healthy meadows by boat” deyilgan. “gathered” = “collecting”, javob “flowering shoots”.",
        },
        {
          id: "rp2-q22",
          number: 22,
          kind: "text",
          prompt: "These were kept in ____ until the seeds fell out.",
          answer: ["tanks", "tank"],
          evidence: "storing them in tanks until the seeds dropped",
          explanation:
            "“kept” = “storing”, “the seeds fell out” = “the seeds dropped”. Matnda “storing them in tanks” — javob “tanks”.",
        },
        {
          id: "rp2-q23",
          number: 23,
          kind: "text",
          prompt:
            "As the meadows spread, ____ in the bay got better because the plants held fine particles.",
          answer: ["water clarity", "clarity"],
          evidence:
            "Water clarity in the bay improved, since the plants trapped fine particles that had previously clouded the water",
          explanation:
            "“got better” = “improved”, “held” = “trapped”. Matnda “Water clarity in the bay improved” — javob “water clarity”.",
        },
        {
          id: "rp2-q24",
          number: 24,
          kind: "text",
          prompt:
            "However, the researchers warned that seagrass may die back during ____, releasing stored carbon.",
          answer: ["heatwaves", "heatwave", "heat waves", "heat wave"],
          evidence:
            "They also cautioned that warmer water during heatwaves could cause seagrass to die back, releasing some of the stored carbon.",
          explanation:
            "“warned” = “cautioned”. Matnda “warmer water during heatwaves could cause seagrass to die back” deyilgan — javob “heatwaves”.",
        },
      ],
    },
    {
      id: "rp2-g3",
      type: "mcq",
      instructions:
        "Questions 25–26\nChoose the correct letter, A, B, C or D.\nWrite the correct letter in boxes 25 and 26 on your answer sheet.",
      questions: [
        {
          id: "rp2-q25",
          number: 25,
          kind: "choice",
          prompt:
            "According to paragraph B, why was the loss of seagrass not noticed for a long time?",
          options: [
            { value: "A", label: "It happened slowly and could not easily be seen." },
            { value: "B", label: "No maps of coastal areas had been made." },
            { value: "C", label: "Disease destroyed the meadows very quickly." },
            { value: "D", label: "Scientists were more interested in coral reefs." },
          ],
          answer: ["A"],
          evidence:
            "Because the losses happened gradually and out of sight, they went largely unnoticed until scientists began comparing modern surveys with older maps.",
          explanation:
            "Matnda yo'qotishlar “gradually and out of sight” sodir bo'lgani uchun sezilmagani aytilgan. “slowly” = “gradually”, “could not easily be seen” = “out of sight” — javob A.",
        },
        {
          id: "rp2-q26",
          number: 26,
          kind: "choice",
          prompt:
            "What do the project leaders say about using the seed method in other places?",
          options: [
            { value: "A", label: "It is too expensive for most countries." },
            { value: "B", label: "It will fail unless the causes of decline are dealt with." },
            { value: "C", label: "It can only work in sheltered bays." },
            { value: "D", label: "It requires larger donor meadows than before." },
          ],
          answer: ["B"],
          evidence:
            "Without such measures, they warn, newly planted meadows are likely to meet the same fate as the ones they replace.",
          explanation:
            "Rahbarlar sabablar bartaraf etilmasa yangi o'tloqlar “meet the same fate” — ya'ni yana yo'qolishini ogohlantirishgan. Bu B variantiga mos.",
        },
      ],
    },
  ],
};

// ------------------------------------------------------------
// PASSAGE 3 — Do the Words We Speak Shape the Way We Think?
// ------------------------------------------------------------
const passage3: ReadingPassage = {
  id: "rp-3",
  part: 3,
  title: "Do the Words We Speak Shape the Way We Think?",
  topic: "Tilshunoslik va psixologiya (til va tafakkur bahsi)",
  difficulty: "qiyin",
  paragraphs: [
    {
      text: "Few questions in the study of language have provoked as much argument as whether the words we speak influence the way we think. The idea has an obvious appeal. If one language has a dozen terms for shades of blue and another has only one, it seems natural to suppose that speakers of the first perceive the world differently. Yet for much of the twentieth century, the notion was treated with suspicion by many linguists, who regarded it as a romantic exaggeration unsupported by careful evidence. Popular writing on the subject did little to help, repeating claims about words that supposedly cannot be translated as if they revealed deep differences in national character.",
    },
    {
      text: "The strong version of the hypothesis — that language determines thought, so that speakers cannot conceive of what their language does not name — has few defenders today. It is contradicted by everyday experience: people regularly struggle to find words for feelings or ideas they clearly have, and children understand a great deal about objects and quantities before they can speak. Translation, too, would be impossible if languages enclosed their speakers in separate mental worlds. In my view, the rejection of this extreme position was justified, but it led to an overcorrection, in which any suggestion of linguistic influence was dismissed as unscientific.",
    },
    {
      text: "The debate was revived by experimental work that asked a more modest question: not whether language makes certain thoughts impossible, but whether it makes some distinctions easier or more habitual. The psychologist Marta Ilves, for example, compared speakers of languages that divide the colour range at different points. She found that people distinguished two shades slightly faster when their language gave them different names, and that this advantage disappeared when participants were asked to repeat a string of numbers aloud during the task. Ilves concluded that language was being used as a kind of silent label to support perception, rather than permanently altering what people could see.",
    },
    {
      text: "Studies of spatial language have produced more striking results. Some languages describe location not in terms of left and right but using fixed compass directions, so that a speaker might refer to the cup on the north side of the table. The anthropologist Tomas Brennick reported that speakers of such languages, when turned around and asked to recreate an arrangement of objects, tended to preserve its compass orientation rather than its orientation relative to their own bodies. Brennick argued that the habit of constantly tracking direction, required by the grammar, had shaped a cognitive skill that speakers of other languages lack. In some of these communities, he noted, even young children could point accurately towards distant places, a task that many adult speakers of European languages perform poorly.",
    },
    {
      text: "Critics have not been slow to respond. The cognitive scientist Yuki Sorensen has pointed out that communities which use compass terms often live in open landscapes where orientation is essential for survival, so it is difficult to know whether the language produces the skill or whether both arise from the environment. Sorensen also showed that when the experimental task was altered slightly, giving participants clearer cues about what was expected, speakers of left-right languages could readily adopt a compass-based strategy. This, she maintained, suggests that the differences reflect preferences rather than abilities.",
    },
    {
      text: "I find Sorensen's objection about the environment persuasive, but it does not settle the matter. Language and culture are not separate variables that can be neatly isolated; a grammatical habit is itself part of a culture, transmitted from one generation to the next. To ask whether language or environment is \"really\" responsible may therefore be to pose the question in the wrong way. What the evidence does seem to show is that the influence of language, where it exists, is real but limited, and that it operates mainly on what people attend to by default.",
    },
    {
      text: "Even this cautious conclusion has implications. If the language we grow up with shapes our habits of attention, then learning a second language may offer more than a practical skill. Some researchers have suggested that bilingual speakers shift their patterns of attention depending on which language they are using, although the evidence for this remains thin and results have been inconsistent. Even if such shifts were confirmed, it would remain unclear whether they were caused by the languages themselves or by the different cultural settings in which each language is typically used. It would be premature, therefore, to claim that learning languages will make people think more flexibly; the most that can be said is that the possibility deserves investigation.",
    },
    {
      text: "Perhaps the greatest lesson of the debate concerns method rather than conclusions. Early proponents of linguistic influence relied heavily on anecdote and on comparing vocabulary lists, while their opponents often rejected the idea without testing it. The progress of recent decades has come from designing experiments that separate competing explanations. It is a pity that so much time was lost to positions adopted before the evidence was in. Whatever the final verdict on linguistic influence, that methodological lesson deserves to be remembered in other fields where intuitions run strong and data are scarce.",
    },
  ],
  groups: [
    {
      id: "rp3-g1",
      type: "mcq",
      instructions:
        "Questions 27–30\nChoose the correct letter, A, B, C or D.\nWrite the correct letter in boxes 27–30 on your answer sheet.",
      questions: [
        {
          id: "rp3-q27",
          number: 27,
          kind: "choice",
          prompt:
            "According to the first paragraph, many twentieth-century linguists",
          options: [
            { value: "A", label: "believed the idea had already been proven." },
            { value: "B", label: "wanted to test the idea through experiments." },
            { value: "C", label: "saw the idea as an overstatement lacking proper support." },
            { value: "D", label: "thought the idea applied only to colour words." },
          ],
          answer: ["C"],
          evidence:
            "who regarded it as a romantic exaggeration unsupported by careful evidence",
          explanation:
            "Matnda tilshunoslar g'oyani “a romantic exaggeration unsupported by careful evidence” deb hisoblagani aytilgan. “exaggeration” = “overstatement”, “unsupported” = “lacking proper support” — javob C.",
        },
        {
          id: "rp3-q28",
          number: 28,
          kind: "choice",
          prompt: "The writer refers to translation in order to",
          options: [
            { value: "A", label: "show that the strong version of the hypothesis is mistaken." },
            { value: "B", label: "explain why some feelings cannot be expressed in words." },
            { value: "C", label: "suggest that children learn quantities through language." },
            { value: "D", label: "argue that some languages are more precise than others." },
          ],
          answer: ["A"],
          evidence:
            "Translation, too, would be impossible if languages enclosed their speakers in separate mental worlds.",
          explanation:
            "Muallif tarjima mumkinligini kuchli gipotezaga qarshi dalil sifatida keltiradi: agar til fikrni to'liq belgilasa, tarjima “would be impossible”. Demak maqsad — kuchli versiya xato ekanini ko'rsatish, javob A.",
        },
        {
          id: "rp3-q29",
          number: 29,
          kind: "choice",
          prompt:
            "What happened in Ilves's study when participants repeated numbers aloud?",
          options: [
            { value: "A", label: "They distinguished colours more quickly." },
            { value: "B", label: "The benefit of having separate colour names was lost." },
            { value: "C", label: "They began to use new names for the shades." },
            { value: "D", label: "They could no longer see any difference between shades." },
          ],
          answer: ["B"],
          evidence:
            "this advantage disappeared when participants were asked to repeat a string of numbers aloud during the task",
          explanation:
            "Matnda “this advantage disappeared” deyilgan — ya'ni turli nomlar beradigan ustunlik yo'qolgan. “disappeared” = “was lost”, javob B. D noto'g'ri, chunki ular farqni ko'rishda davom etgan, faqat tezlik ustunligi yo'qolgan.",
        },
        {
          id: "rp3-q30",
          number: 30,
          kind: "choice",
          prompt:
            "What is the writer's opinion of research into bilingual speakers' attention?",
          options: [
            { value: "A", label: "It proves that bilinguals think more flexibly." },
            { value: "B", label: "It should be abandoned because of poor methods." },
            { value: "C", label: "It has been ignored by most researchers." },
            { value: "D", label: "It is not yet strong enough to support firm conclusions." },
          ],
          answer: ["D"],
          evidence:
            "It would be premature, therefore, to claim that learning languages will make people think more flexibly",
          explanation:
            "Muallif dalillar “thin” va “inconsistent” ekanini, shuning uchun qat'iy xulosa chiqarish “premature” (erta) ekanini aytadi. Bu D variantiga mos; A esa muallif fikriga zid.",
        },
      ],
    },
    {
      id: "rp3-g2",
      type: "ynng",
      instructions:
        "Questions 31–35\nDo the following statements agree with the claims of the writer in Reading Passage 3?\nIn boxes 31–35 on your answer sheet, write\nYES if the statement agrees with the claims of the writer\nNO if the statement contradicts the claims of the writer\nNOT GIVEN if it is impossible to say what the writer thinks about this",
      sharedOptions: YNNG_OPTIONS,
      questions: [
        {
          id: "rp3-q31",
          number: 31,
          kind: "choice",
          prompt:
            "It was wrong to abandon the idea that language determines thought.",
          answer: ["NO"],
          evidence:
            "In my view, the rejection of this extreme position was justified",
          explanation:
            "Muallif “the rejection of this extreme position was justified” deydi, ya'ni kuchli versiyani rad etish to'g'ri bo'lgan. Gap bunga zid, shuning uchun NO.",
        },
        {
          id: "rp3-q32",
          number: 32,
          kind: "choice",
          prompt:
            "After the strong hypothesis was rejected, any linguistic influence on thought was dismissed too readily.",
          answer: ["YES"],
          evidence:
            "it led to an overcorrection, in which any suggestion of linguistic influence was dismissed as unscientific",
          explanation:
            "Muallif rad etish “overcorrection” (haddan oshib ketish)ga olib kelganini aytadi: til ta'siri haqidagi har qanday fikr rad etilgan. Bu gapga mos — YES.",
        },
        {
          id: "rp3-q33",
          number: 33,
          kind: "choice",
          prompt:
            "Researchers can easily separate the effects of language from those of culture.",
          answer: ["NO"],
          evidence:
            "Language and culture are not separate variables that can be neatly isolated",
          explanation:
            "Muallif til va madaniyatni “neatly isolated” qilib bo'lmasligini aytadi. “easily separate” bunga zid — javob NO.",
        },
        {
          id: "rp3-q34",
          number: 34,
          kind: "choice",
          prompt:
            "Studies of spatial language are more expensive to carry out than studies of colour.",
          answer: ["NOT GIVEN"],
          evidence: "Studies of spatial language have produced more striking results.",
          explanation:
            "Muallif fazoviy til tadqiqotlari “more striking results” berganini aytadi, lekin ularning narxi haqida hech narsa demaydi. Javob NOT GIVEN.",
        },
        {
          id: "rp3-q35",
          number: 35,
          kind: "choice",
          prompt:
            "It is unfortunate that progress was delayed by opinions formed without evidence.",
          answer: ["YES"],
          evidence:
            "It is a pity that so much time was lost to positions adopted before the evidence was in.",
          explanation:
            "“It is a pity” = “It is unfortunate”, “positions adopted before the evidence was in” = “opinions formed without evidence”. Muallif fikriga mos — YES.",
        },
      ],
    },
    {
      id: "rp3-g3",
      type: "matching-features",
      instructions:
        "Questions 36–40\nLook at the following statements (Questions 36–40) and the list of researchers below.\nMatch each statement with the correct researcher, A, B or C.\nWrite the correct letter, A, B or C, in boxes 36–40 on your answer sheet.\nNB You may use any letter more than once.",
      sharedOptions: [
        { value: "A", label: "A. Marta Ilves" },
        { value: "B", label: "B. Tomas Brennick" },
        { value: "C", label: "C. Yuki Sorensen" },
      ],
      questions: [
        {
          id: "rp3-q36",
          number: 36,
          kind: "choice",
          prompt:
            "The demands of a language's grammar can develop a particular mental ability.",
          answer: ["B"],
          evidence:
            "Brennick argued that the habit of constantly tracking direction, required by the grammar, had shaped a cognitive skill that speakers of other languages lack.",
          explanation:
            "Brennick grammatika talab qiladigan odat “had shaped a cognitive skill” deb ta'kidlagan. “cognitive skill” = “mental ability” — javob B.",
        },
        {
          id: "rp3-q37",
          number: 37,
          kind: "choice",
          prompt:
            "Differences between groups may show what people tend to do rather than what they are capable of doing.",
          answer: ["C"],
          evidence:
            "This, she maintained, suggests that the differences reflect preferences rather than abilities.",
          explanation:
            "Sorensen farqlar “preferences rather than abilities” ni aks ettiradi degan. “what people tend to do” = “preferences”, “what they are capable of” = “abilities” — javob C.",
        },
        {
          id: "rp3-q38",
          number: 38,
          kind: "choice",
          prompt: "Words may serve as a temporary aid to perception.",
          answer: ["A"],
          evidence:
            "Ilves concluded that language was being used as a kind of silent label to support perception, rather than permanently altering what people could see.",
          explanation:
            "Ilves til “a kind of silent label to support perception” sifatida ishlatiladi, lekin ko'rishni “permanently” o'zgartirmaydi degan. Bu “temporary aid” ga mos — javob A.",
        },
        {
          id: "rp3-q39",
          number: 39,
          kind: "choice",
          prompt:
            "A shared physical environment could account for both a language feature and a mental skill.",
          answer: ["C"],
          evidence:
            "so it is difficult to know whether the language produces the skill or whether both arise from the environment",
          explanation:
            "Sorensen ochiq landshaft ham tilni, ham ko'nikmani keltirib chiqarishi mumkinligini aytgan: “both arise from the environment”. Javob C.",
        },
        {
          id: "rp3-q40",
          number: 40,
          kind: "choice",
          prompt:
            "Speakers who were turned around kept the compass direction of a set of objects.",
          answer: ["B"],
          evidence:
            "when turned around and asked to recreate an arrangement of objects, tended to preserve its compass orientation rather than its orientation relative to their own bodies",
          explanation:
            "Brennick aylantirilgan ishtirokchilar buyumlarning “compass orientation” ini saqlab qolganini xabar qilgan. “kept” = “preserve” — javob B.",
        },
      ],
    },
  ],
};

export const readingPassages: ReadingPassage[] = [passage1, passage2, passage3];

export const readingMocks: ReadingMock[] = [
  { id: "rm-1", title: "Reading Mock Test 1", passageIds: ["rp-1", "rp-2", "rp-3"] },
];

// ------------------------------------------------------------
// QUESTION-TYPE DRILLS
// ------------------------------------------------------------
export const readingDrills: TypeDrill[] = [
  // ---------------- TFNG ----------------
  {
    id: "rd-tfng",
    skill: "reading",
    type: "tfng",
    title: "True / False / Not Given — Rooftop Gardens",
    strategy: [
      "Avval savoldagi kalit so'zlarni (ism, raqam, sana, maxsus atamalar) belgilang — ular matnda deyarli o'zgarmaydi.",
      "Savollar matn tartibida keladi: javobni topgach, keyingi savolni shu joydan keyin qidiring.",
      "“some”, “most”, “all”, “always”, “only” kabi so'zlarga e'tibor bering — ko'pincha FALSE shu so'zlarda yashiringan.",
      "FALSE — matn aniq teskarisini aytadi; NOT GIVEN — matnda bu haqda umuman ma'lumot yo'q. O'z bilimingizga tayanmang.",
      "Agar mavzu tilga olingan, lekin savoldagi aniq detal (narx, sabab, solishtirish) yo'q bo'lsa — bu odatda NOT GIVEN.",
    ],
    passage: {
      title: "Gardens in the Sky",
      paragraphs: [
        {
          text: "Over the past two decades, flat roofs in many large cities have been converted into gardens. Some are purely decorative, but a growing number are used to grow vegetables, herbs and even fruit trees. Supporters argue that rooftop gardens make cities greener without taking up valuable land at street level.",
        },
        {
          text: "One of the most frequently mentioned benefits is temperature control. A roof covered in soil and plants absorbs far less heat than one made of dark tiles or tar, and buildings with green roofs often need less air conditioning in summer. In winter, the layer of soil acts as insulation, although the effect is smaller than in the warmer months.",
        },
        {
          text: "Rooftop gardens can also reduce flooding. During heavy rain, the soil holds water and releases it slowly, which eases pressure on drainage systems. Engineers caution, however, that the extra weight of wet soil must be considered before any garden is installed, and older buildings frequently require strengthening first.",
        },
        {
          text: "The cost of creating a rooftop garden varies widely. Simple designs using containers can be inexpensive, whereas fully planted roofs with irrigation systems may cost several times as much as a conventional roof. Some city councils now offer grants to building owners who install green roofs, and in a few cities they are compulsory on new commercial buildings above a certain size.",
        },
        {
          text: "Not everyone is convinced. Critics point out that the amount of food produced on rooftops is tiny compared with the needs of a city's population. Defenders reply that food production was never the main purpose, and that the educational and social value of community gardens is harder to measure but just as important.",
        },
      ],
    },
    groups: [
      {
        id: "rd-tfng-g1",
        type: "tfng",
        instructions:
          "Questions 1–7\nDo the following statements agree with the information given in the passage?\nWrite\nTRUE if the statement agrees with the information\nFALSE if the statement contradicts the information\nNOT GIVEN if there is no information on this",
        sharedOptions: TFNG_OPTIONS,
        questions: [
          {
            id: "rd-tfng-q1",
            number: 1,
            kind: "choice",
            prompt: "All rooftop gardens are created in order to grow food.",
            answer: ["FALSE"],
            evidence:
              "Some are purely decorative, but a growing number are used to grow vegetables, herbs and even fruit trees.",
            explanation:
              "Matnda ba'zi bog'lar “purely decorative” (faqat bezak uchun) ekani aytilgan. Demak “All ... grow food” noto'g'ri — FALSE.",
          },
          {
            id: "rd-tfng-q2",
            number: 2,
            kind: "choice",
            prompt: "Buildings with green roofs may require less cooling in hot weather.",
            answer: ["TRUE"],
            evidence:
              "buildings with green roofs often need less air conditioning in summer",
            explanation:
              "“less cooling in hot weather” = “less air conditioning in summer”. Ma'no bir xil — TRUE.",
          },
          {
            id: "rd-tfng-q3",
            number: 3,
            kind: "choice",
            prompt:
              "The insulating effect of a green roof is stronger in winter than in summer.",
            answer: ["FALSE"],
            evidence:
              "In winter, the layer of soil acts as insulation, although the effect is smaller than in the warmer months.",
            explanation:
              "Matnda qishdagi ta'sir “smaller than in the warmer months” deyilgan, ya'ni yozdagidan kuchsizroq. Gap teskarisini aytadi — FALSE.",
          },
          {
            id: "rd-tfng-q4",
            number: 4,
            kind: "choice",
            prompt:
              "Older buildings often need to be reinforced before a garden is added.",
            answer: ["TRUE"],
            evidence: "older buildings frequently require strengthening first",
            explanation:
              "“often” = “frequently”, “reinforced” = “strengthening”. Matn bilan mos — TRUE.",
          },
          {
            id: "rd-tfng-q5",
            number: 5,
            kind: "choice",
            prompt: "Container gardens are the most popular type of rooftop garden.",
            answer: ["NOT GIVEN"],
            evidence: "Simple designs using containers can be inexpensive",
            explanation:
              "Matnda konteynerli bog'lar arzon bo'lishi mumkinligi aytilgan, lekin ularning eng mashhurligi haqida gap yo'q. Javob NOT GIVEN.",
          },
          {
            id: "rd-tfng-q6",
            number: 6,
            kind: "choice",
            prompt:
              "City councils that offer grants for green roofs have faced criticism.",
            answer: ["NOT GIVEN"],
            evidence:
              "Some city councils now offer grants to building owners who install green roofs",
            explanation:
              "Matnda kengashlar grant berishi aytilgan, ammo ular tanqid qilingani haqida ma'lumot yo'q. Tanqid oxirgi paragrafda boshqa mavzuda (oziq-ovqat). Javob NOT GIVEN.",
          },
          {
            id: "rd-tfng-q7",
            number: 7,
            kind: "choice",
            prompt:
              "Rooftop gardens can supply a large share of a city's food needs.",
            answer: ["FALSE"],
            evidence:
              "Critics point out that the amount of food produced on rooftops is tiny compared with the needs of a city's population.",
            explanation:
              "Matnda tomlarda yetishtiriladigan oziq-ovqat shahar ehtiyojiga nisbatan “tiny” (juda kam) deyilgan. “large share” bunga zid — FALSE.",
          },
        ],
      },
    ],
  },

  // ---------------- MATCHING HEADINGS ----------------
  {
    id: "rd-headings",
    skill: "reading",
    type: "matching-headings",
    title: "Matching Headings — Sleep and Memory",
    strategy: [
      "Avval sarlavhalar ro'yxatini emas, paragrafni o'qing: har bir paragrafning asosiy g'oyasini o'zingizcha 3–5 so'zda yozing.",
      "Asosiy g'oya ko'pincha birinchi yoki ikkinchi gapda bo'ladi, lekin “However”, “Despite this” kabi so'zlardan keyin g'oya o'zgarishi mumkin.",
      "Paragrafdagi bitta detalga mos keladigan sarlavha — tuzoq. Sarlavha butun paragrafni qamrab olishi kerak.",
      "Ishonchli javoblarni avval bering va ishlatilgan sarlavhalarni o'chirib boring; qiyin paragraflarni oxiriga qoldiring.",
      "Sarlavhalar paragrafdagi so'zlarni emas, ma'noni paraphrase qiladi — bir xil so'z ko'rsangiz ehtiyot bo'ling.",
    ],
    passage: {
      title: "What Happens While We Sleep",
      paragraphs: [
        {
          label: "A",
          text: "For centuries, sleep was regarded as a passive state in which the body and mind simply switched off. Doctors considered it a necessary pause, similar to a machine being turned off at night, and few thought it worth studying in detail.",
        },
        {
          label: "B",
          text: "This view changed when researchers began recording the electrical activity of the brain during the night. They discovered that sleep is made up of distinct stages that repeat in cycles of roughly ninety minutes, and that in some stages the brain is almost as active as when a person is awake.",
        },
        {
          label: "C",
          text: "One of the most important functions of these stages appears to be the strengthening of memory. In laboratory studies, volunteers who learned a list of words and then slept recalled more of them the next morning than volunteers who stayed awake for the same length of time. The brain seems to replay recent experiences during sleep, transferring them into longer-term storage.",
        },
        {
          label: "D",
          text: "The consequences of losing sleep are therefore more serious than simple tiredness. People who sleep for only a few hours a night over several weeks perform worse on tests of attention and judgement, and they often fail to realise how impaired they have become. Several transport accidents have been linked to drivers who had not slept enough.",
        },
        {
          label: "E",
          text: "Despite this evidence, many people still treat sleep as something that can be sacrificed. Experts recommend simple habits to protect it: keeping regular hours, avoiding screens before bed and keeping bedrooms cool and dark. Such advice is easy to give, they admit, but much harder to follow in a busy modern life.",
        },
      ],
    },
    groups: [
      {
        id: "rd-headings-g1",
        type: "matching-headings",
        instructions:
          "Questions 1–5\nThe passage has five paragraphs, A–E.\nChoose the correct heading for each paragraph from the list of headings below.\nWrite the correct number, i–viii.",
        sharedOptions: [
          { value: "i", label: "i. Sleep and the consolidation of learning" },
          { value: "ii", label: "ii. An outdated belief about sleep" },
          { value: "iii", label: "iii. The dangers of dreaming" },
          { value: "iv", label: "iv. Practical guidance that is difficult to follow" },
          { value: "v", label: "v. Measurement reveals a hidden pattern" },
          { value: "vi", label: "vi. Why children need more sleep" },
          { value: "vii", label: "vii. The hidden risks of insufficient rest" },
          { value: "viii", label: "viii. The cost of sleep research" },
        ],
        questions: [
          {
            id: "rd-headings-q1",
            number: 1,
            kind: "choice",
            prompt: "Paragraph A",
            answer: ["ii"],
            evidence:
              "For centuries, sleep was regarded as a passive state in which the body and mind simply switched off.",
            explanation:
              "A paragraf asrlar davomida uyqu “passive state” deb hisoblanganini aytadi; B paragraf esa “This view changed” bilan bu fikr eskirganini ko'rsatadi. Heading ii.",
          },
          {
            id: "rd-headings-q2",
            number: 2,
            kind: "choice",
            prompt: "Paragraph B",
            answer: ["v"],
            evidence:
              "They discovered that sleep is made up of distinct stages that repeat in cycles of roughly ninety minutes",
            explanation:
              "Miya faolligini yozib olish (“recording”) uyquning takrorlanuvchi bosqichlarini ochib bergan. “recording” = “measurement”, “cycles” = “pattern” — heading v.",
          },
          {
            id: "rd-headings-q3",
            number: 3,
            kind: "choice",
            prompt: "Paragraph C",
            answer: ["i"],
            evidence:
              "One of the most important functions of these stages appears to be the strengthening of memory.",
            explanation:
              "C paragrafning asosiy g'oyasi — uyqu xotirani mustahkamlashi (“strengthening of memory”). “consolidation of learning” shu ma'noni beradi — heading i.",
          },
          {
            id: "rd-headings-q4",
            number: 4,
            kind: "choice",
            prompt: "Paragraph D",
            answer: ["vii"],
            evidence:
              "The consequences of losing sleep are therefore more serious than simple tiredness.",
            explanation:
              "D paragraf uyqusizlikning jiddiy oqibatlari va odamlar buni sezmasligi (“fail to realise”) haqida. “hidden risks of insufficient rest” — heading vii.",
          },
          {
            id: "rd-headings-q5",
            number: 5,
            kind: "choice",
            prompt: "Paragraph E",
            answer: ["iv"],
            evidence:
              "Such advice is easy to give, they admit, but much harder to follow in a busy modern life.",
            explanation:
              "E paragraf mutaxassislarning amaliy maslahatlari va ularga amal qilish “much harder” ekanini aytadi. Heading iv.",
          },
        ],
      },
    ],
  },

  // ---------------- MCQ ----------------
  {
    id: "rd-mcq",
    skill: "reading",
    type: "mcq",
    title: "Multiple Choice — Desert Plants",
    strategy: [
      "Avval savol o'zagini (stem) o'qing va kalit so'zni belgilang; variantlarni keyin o'qing.",
      "Matndan javob joyini toping va shu qismni diqqat bilan o'qing — savollar odatda matn tartibida keladi.",
      "Matndagi so'zlar aynan takrorlangan variant ko'pincha tuzoq bo'ladi; to'g'ri javob odatda paraphrase qilingan bo'ladi.",
      "Har bir noto'g'ri variantni nima uchun noto'g'ri ekanini aniqlang: matnda yo'q, matnga zid yoki savolga javob bermaydi.",
      "“only”, “always”, “never” kabi qat'iy so'zli variantlarga ehtiyot bo'ling — matn ko'pincha yumshoqroq gapiradi.",
    ],
    passage: {
      title: "Surviving Without Rain",
      paragraphs: [
        {
          text: "Plants that live in deserts face an extreme challenge: rain may fall only a few times a year, and the heat of the day causes water to evaporate quickly. Over millions of years, such plants have developed a variety of strategies for survival, which fall broadly into two groups: those that store water and those that avoid needing it.",
        },
        {
          text: "Water-storing plants, known as succulents, keep moisture in thick leaves, stems or roots. Many have a waxy coating that reduces evaporation, and some are covered in spines, which not only protect them from thirsty animals but also create a thin layer of still air around the plant that slows water loss. Their roots typically spread out widely just below the surface, allowing them to absorb as much rain as possible before it soaks away.",
        },
        {
          text: "A second group avoids drought altogether. Some desert annuals spend most of their lives as seeds lying in the soil. Only when heavy rain arrives do they germinate, grow, flower and produce new seeds, sometimes within a few weeks. Their seeds often contain chemicals that prevent germination after a light shower, ensuring that the plants only start growing when there is enough water to complete their life cycle.",
        },
        {
          text: "Perhaps the most remarkable adaptation concerns the timing of gas exchange. Most plants open small pores in their leaves during the day to take in carbon dioxide, losing water in the process. Many desert plants instead open their pores at night, when the air is cooler and more humid, and store the carbon dioxide until daylight, when it can be used for growth.",
        },
        {
          text: "Researchers are studying these strategies in the hope of developing crops that need less water. However, they caution that traits useful in the desert often slow growth, so transferring them to food plants may reduce yields.",
        },
      ],
    },
    groups: [
      {
        id: "rd-mcq-g1",
        type: "mcq",
        instructions:
          "Questions 1–5\nChoose the correct letter, A, B, C or D.",
        questions: [
          {
            id: "rd-mcq-q1",
            number: 1,
            kind: "choice",
            prompt: "According to the writer, the spines of some succulents",
            options: [
              { value: "A", label: "are used only for defence against animals." },
              { value: "B", label: "also help the plant to lose less water." },
              { value: "C", label: "store water during dry periods." },
              { value: "D", label: "attract insects that spread seeds." },
            ],
            answer: ["B"],
            evidence:
              "which not only protect them from thirsty animals but also create a thin layer of still air around the plant that slows water loss",
            explanation:
              "Tikanlar “not only protect them ... but also ... slows water loss” — himoya bilan birga suv yo'qotishni ham kamaytiradi. A dagi “only” tuzoq; javob B.",
          },
          {
            id: "rd-mcq-q2",
            number: 2,
            kind: "choice",
            prompt: "What is said about the roots of succulents?",
            options: [
              { value: "A", label: "They grow very deep to reach underground water." },
              { value: "B", label: "They are covered in a waxy coating." },
              { value: "C", label: "They die back during long droughts." },
              { value: "D", label: "They extend over a wide area close to the surface." },
            ],
            answer: ["D"],
            evidence:
              "Their roots typically spread out widely just below the surface",
            explanation:
              "“spread out widely just below the surface” = “extend over a wide area close to the surface”. Javob D; A teskarisini aytadi.",
          },
          {
            id: "rd-mcq-q3",
            number: 3,
            kind: "choice",
            prompt: "Why do the seeds of some desert annuals contain chemicals?",
            options: [
              { value: "A", label: "to protect them from extreme heat" },
              { value: "B", label: "to make them unattractive to animals" },
              { value: "C", label: "to stop them growing after only a little rain" },
              { value: "D", label: "to help the plants flower more quickly" },
            ],
            answer: ["C"],
            evidence:
              "Their seeds often contain chemicals that prevent germination after a light shower",
            explanation:
              "Kimyoviy moddalar “prevent germination after a light shower” — ozgina yomg'irdan keyin unib chiqishni to'xtatadi. “a light shower” = “only a little rain”, javob C.",
          },
          {
            id: "rd-mcq-q4",
            number: 4,
            kind: "choice",
            prompt: "Many desert plants open their pores at night because",
            options: [
              { value: "A", label: "conditions then cause less water to be lost." },
              { value: "B", label: "carbon dioxide is only available in darkness." },
              { value: "C", label: "they grow faster at night than during the day." },
              { value: "D", label: "animals are less active after dark." },
            ],
            answer: ["A"],
            evidence: "when the air is cooler and more humid",
            explanation:
              "Kechasi havo “cooler and more humid” bo'ladi, shuning uchun teshiklar ochilganda kamroq suv yo'qotiladi (kunduzgi “losing water” bilan solishtiring). Javob A.",
          },
          {
            id: "rd-mcq-q5",
            number: 5,
            kind: "choice",
            prompt: "What concern do researchers express?",
            options: [
              { value: "A", label: "Desert plants are becoming rarer in the wild." },
              { value: "B", label: "Developing new crops will take too long." },
              { value: "C", label: "Farmers may be unwilling to grow new crops." },
              { value: "D", label: "Desert traits might lower the amount of food produced." },
            ],
            answer: ["D"],
            evidence:
              "so transferring them to food plants may reduce yields",
            explanation:
              "Olimlar cho'l xususiyatlari o'sishni sekinlashtirib, “may reduce yields” (hosilni kamaytirishi mumkin) deb ogohlantiradi. “reduce yields” = “lower the amount of food produced” — javob D.",
          },
        ],
      },
    ],
  },

  // ---------------- SENTENCE COMPLETION ----------------
  {
    id: "rd-sentence",
    skill: "reading",
    type: "sentence-completion",
    title: "Sentence Completion — Lighthouse Keepers",
    strategy: [
      "So'z limitini birinchi o'qing (masalan, NO MORE THAN TWO WORDS) — limitdan oshsa javob noto'g'ri hisoblanadi.",
      "Bo'sh joydan oldin va keyingi so'zlarga qarab qanday so'z turi kerakligini taxmin qiling: ot, fe'l, sifat, birlik yoki ko'plik.",
      "Gapdagi kalit so'zlarning sinonimlarini matndan qidiring — savollar odatda matn tartibida keladi.",
      "Javobni matndan aynan ko'chiring, so'z shaklini o'zgartirmang va imloni tekshiring.",
      "Tayyor gapni qayta o'qing: u grammatik jihatdan to'g'ri va matn ma'nosiga mos bo'lishi kerak.",
    ],
    passage: {
      title: "Life at the Lighthouse",
      paragraphs: [
        {
          text: "Before automation, every lighthouse depended on the people who lived beside it. Keepers worked in shifts through the night, making sure that the lamp never went out. Their most important task was trimming the wick of the oil lamp, a job that had to be done several times each night to stop the flame from producing smoke.",
        },
        {
          text: "The work did not stop at dawn. During the day, keepers cleaned the large glass lenses that focused the light, polished brass fittings and recorded the weather in a logbook. On remote rock stations, they also had to carry supplies of fuel up the narrow spiral stairs, sometimes climbing more than a hundred steps at a time.",
        },
        {
          text: "Life could be extremely isolated. Some lighthouses stood on small islands that boats could reach only in calm conditions, and keepers might go for weeks without seeing anyone other than their colleagues. To pass the time, many took up hobbies such as painting, model building or fishing. Supply boats brought food, letters and fresh water, but bad weather could delay them for many days.",
        },
        {
          text: "Families sometimes lived at mainland lighthouses, and children grew up in unusual surroundings. In places far from any school, lessons were occasionally provided by a travelling teacher who visited once a fortnight.",
        },
        {
          text: "From the middle of the twentieth century, lights were gradually converted to electric power and controlled automatically. Today, most are monitored from distant control centres, and the remaining keepers' cottages have often been turned into holiday homes or museums. Some of these are now rented to visitors who want to experience the isolation for themselves.",
        },
      ],
    },
    groups: [
      {
        id: "rd-sentence-g1",
        type: "sentence-completion",
        instructions:
          "Questions 1–6\nComplete the sentences below.\nChoose NO MORE THAN TWO WORDS from the passage for each answer.",
        questions: [
          {
            id: "rd-sentence-q1",
            number: 1,
            kind: "text",
            prompt:
              "To prevent smoke, keepers needed to trim the ____ of the lamp several times a night.",
            answer: ["wick"],
            evidence: "Their most important task was trimming the wick of the oil lamp",
            explanation:
              "Matnda “trimming the wick of the oil lamp” tutun chiqmasligi uchun qilingani aytilgan. Javob “wick”.",
          },
          {
            id: "rd-sentence-q2",
            number: 2,
            kind: "text",
            prompt: "Weather conditions were written down in a ____ every day.",
            answer: ["logbook", "log book"],
            evidence: "recorded the weather in a logbook",
            explanation:
              "“written down” = “recorded”. Matnda “recorded the weather in a logbook” — javob “logbook”.",
          },
          {
            id: "rd-sentence-q3",
            number: 3,
            kind: "text",
            prompt:
              "At rock stations, keepers carried fuel up the narrow ____.",
            answer: ["spiral stairs"],
            evidence: "carry supplies of fuel up the narrow spiral stairs",
            explanation:
              "Gapda “narrow” allaqachon bor, shuning uchun bo'sh joyga “spiral stairs” (ikki so'z) kerak.",
          },
          {
            id: "rd-sentence-q4",
            number: 4,
            kind: "text",
            prompt:
              "Boats were only able to reach some island lighthouses in ____.",
            answer: ["calm conditions"],
            evidence: "boats could reach only in calm conditions",
            explanation:
              "Matnda orollarga qayiqlar “only in calm conditions” yeta olgani aytilgan. Javob “calm conditions”.",
          },
          {
            id: "rd-sentence-q5",
            number: 5,
            kind: "text",
            prompt:
              "Children living far from a school were sometimes taught by a ____.",
            answer: ["travelling teacher", "traveling teacher"],
            evidence:
              "lessons were occasionally provided by a travelling teacher who visited once a fortnight",
            explanation:
              "“sometimes” = “occasionally”. Darslarni “a travelling teacher” bergan — javob “travelling teacher”.",
          },
          {
            id: "rd-sentence-q6",
            number: 6,
            kind: "text",
            prompt:
              "Many former keepers' cottages are now used as holiday homes or ____.",
            answer: ["museums", "museum"],
            evidence: "have often been turned into holiday homes or museums",
            explanation:
              "Matnda uylar “turned into holiday homes or museums” deyilgan. Javob “museums” (ko'plik shaklida).",
          },
        ],
      },
    ],
  },

  // ---------------- SUMMARY COMPLETION ----------------
  {
    id: "rd-summary",
    skill: "reading",
    type: "summary-completion",
    title: "Summary Completion — How Composting Works",
    strategy: [
      "Avval xulosa (summary) sarlavhasini va umumiy mazmunini o'qing — u matnning qaysi qismiga tegishli ekanini aniqlang.",
      "Har bir bo'sh joy uchun kerakli so'z turini (ot, fe'l, sifat) va birlik/ko'plikni oldindan aniqlang.",
      "Summary odatda matnning bir-ikki paragrafini qamrab oladi va tartib ko'pincha saqlanadi.",
      "Summary'dagi so'zlar matnda sinonim bilan berilgan bo'ladi — ma'no bo'yicha qidiring, aynan so'z bo'yicha emas.",
      "So'z limiti (ONE WORD ONLY) ga qat'iy amal qiling va javobni matndan aynan ko'chiring.",
    ],
    passage: {
      title: "How Composting Works",
      paragraphs: [
        {
          text: "Composting is the process by which organic waste, such as vegetable peelings and garden clippings, is broken down into a dark, crumbly material that can be used to improve soil. Although it may look like simple decay, composting is in fact the work of billions of microorganisms, along with larger creatures such as worms and beetles.",
        },
        {
          text: "For these organisms to thrive, a compost heap needs the right balance of ingredients. Gardeners often divide materials into 'greens', such as grass cuttings and fruit waste, which are rich in nitrogen, and 'browns', such as dry leaves and cardboard, which supply carbon. Too many greens make the heap wet and unpleasant-smelling, while too many browns slow the process down.",
        },
        {
          text: "Air is equally important. The microorganisms responsible for fast composting need oxygen, so gardeners are advised to turn their heaps every few weeks with a fork. A heap that is never turned will still break down eventually, but much more slowly, and it may produce unpleasant odours.",
        },
        {
          text: "As the microorganisms feed, they release heat. The centre of a well-managed heap can become hot enough to kill many weed seeds and harmful bacteria. Once the temperature falls and the material no longer resembles the original waste, the compost is usually ready, a process that can take anywhere from two months to a year.",
        },
        {
          text: "Finished compost improves soil in several ways. It helps sandy soils hold water and makes heavy clay soils easier to dig, as well as providing nutrients that plants need for healthy growth.",
        },
      ],
    },
    groups: [
      {
        id: "rd-summary-g1",
        type: "summary-completion",
        title: "Making good compost",
        instructions:
          "Questions 1–6\nComplete the summary below.\nChoose ONE WORD ONLY from the passage for each answer.",
        questions: [
          {
            id: "rd-summary-q1",
            number: 1,
            kind: "text",
            prompt:
              "Compost is produced mainly by tiny ____, helped by worms and beetles.",
            answer: ["microorganisms", "micro-organisms"],
            evidence:
              "composting is in fact the work of billions of microorganisms, along with larger creatures such as worms and beetles",
            explanation:
              "Matnda kompost “the work of billions of microorganisms” ekani aytilgan. “helped by” = “along with” — javob “microorganisms”.",
          },
          {
            id: "rd-summary-q2",
            number: 2,
            kind: "text",
            prompt:
              "A heap needs a balance of 'greens', which contain plenty of ____, and 'browns', which provide carbon.",
            answer: ["nitrogen"],
            evidence: "which are rich in nitrogen",
            explanation:
              "“contain plenty of” = “rich in”. Greens “rich in nitrogen” — javob “nitrogen”.",
          },
          {
            id: "rd-summary-q3",
            number: 3,
            kind: "text",
            prompt: "If too many greens are added, the heap becomes ____ and smells bad.",
            answer: ["wet"],
            evidence: "Too many greens make the heap wet and unpleasant-smelling",
            explanation:
              "“smells bad” = “unpleasant-smelling”. Ortiqcha greens uyumni “wet” qiladi — javob “wet”.",
          },
          {
            id: "rd-summary-q4",
            number: 4,
            kind: "text",
            prompt:
              "To supply oxygen, gardeners should turn the heap regularly using a ____.",
            answer: ["fork"],
            evidence: "gardeners are advised to turn their heaps every few weeks with a fork",
            explanation:
              "“regularly” = “every few weeks”, “using” = “with”. Javob “fork”.",
          },
          {
            id: "rd-summary-q5",
            number: 5,
            kind: "text",
            prompt:
              "The heat inside the heap can destroy harmful bacteria and many weed ____.",
            answer: ["seeds"],
            evidence: "hot enough to kill many weed seeds and harmful bacteria",
            explanation:
              "“destroy” = “kill”. Issiqlik “weed seeds and harmful bacteria” ni o'ldiradi — javob “seeds”.",
          },
          {
            id: "rd-summary-q6",
            number: 6,
            kind: "text",
            prompt: "Finished compost helps ____ soils to retain water.",
            answer: ["sandy"],
            evidence: "It helps sandy soils hold water",
            explanation:
              "“retain water” = “hold water”. Matnda “helps sandy soils hold water” — javob “sandy”.",
          },
        ],
      },
    ],
  },
];
