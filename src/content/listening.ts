import type { ListeningSection, ListeningMock, TypeDrill } from "./types";

// ============================================================
// LISTENING — original mashq kontenti (to'liq mock test + savol turi drillari).
// Audio hali yo'q: brauzer TTS `script`ni `voices` va `accent` bo'yicha o'qiydi.
// `evidence` har doim skript qatoridagi matndan so'zma-so'z olingan.
// ============================================================

export const listeningSections: ListeningSection[] = [
  // ---------------- PART 1 ----------------
  {
    id: "ls-1",
    part: 1,
    title: "Evening Course Registration",
    context:
      "You will hear a woman phoning an arts centre to register for an evening course.",
    voices: { Receptionist: "male", Laura: "female" },
    accent: "british",
    script: [
      { speaker: "Receptionist", text: "Good morning, Kingsford Arts Centre. Tom speaking, how can I help?" },
      { speaker: "Laura", text: "Oh, hello. I'm ringing about the evening courses that start next month. I picked up a leaflet at the library and I'd like to sign up for one, if there are still places." },
      { speaker: "Receptionist", text: "Certainly. I can register you over the phone right now, if you like. Could I take your name first?" },
      { speaker: "Laura", text: "Yes, it's Laura Hollins." },
      { speaker: "Receptionist", text: "Is that H-O-L-I-N-S?" },
      { speaker: "Laura", text: "Nearly. It's a double L, so H-O-L-L-I-N-S." },
      { speaker: "Receptionist", text: "Got it, thank you. And what's your address, Laura?" },
      { speaker: "Laura", text: "It's 23 Marlow Road. That's M-A-R-L-O-W. Here in Kingsford." },
      { speaker: "Receptionist", text: "Lovely, I know it, it's just up from the station. And could I have a contact number? A mobile is best, because we send text reminders before each session." },
      { speaker: "Laura", text: "Sure. It's 07946 382... sorry, no, I always get that bit wrong. It's 07946 385112." },
      { speaker: "Receptionist", text: "So that's 07946 385112. Great. Now, which course were you interested in?" },
      { speaker: "Laura", text: "Well, I was going to do the watercolour painting class, but a friend told me it's really for people with some experience. So I think I'll go for Beginners' Photography instead." },
      { speaker: "Receptionist", text: "Good choice, that's one of our most popular courses. It runs on two evenings, Tuesday or Thursday. Do you have a preference?" },
      { speaker: "Laura", text: "Tuesday would suit me better, really. I have choir practice on Thursdays." },
      { speaker: "Receptionist", text: "Ah, I'm afraid the Tuesday group is already full. There's still space on Thursday, though." },
      { speaker: "Laura", text: "Oh dear. Well, I suppose I can miss choir for a term. Put me down for Thursday, then." },
      { speaker: "Receptionist", text: "Will do. And the sessions begin at half past seven and finish at nine." },
      { speaker: "Laura", text: "Half past seven? I thought the leaflet said seven o'clock." },
      { speaker: "Receptionist", text: "It did, but we've had to change it because another group uses the room earlier in the evening. Sorry about that." },
      { speaker: "Laura", text: "No, that's fine, it gives me time to eat first. How much does the course cost?" },
      { speaker: "Receptionist", text: "The standard fee is ninety-five pounds for the ten weeks. But if you live in Kingsford, you get the residents' rate, which is eighty-five." },
      { speaker: "Laura", text: "Oh, great, so eighty-five for me. Do I need to buy an expensive camera?" },
      { speaker: "Receptionist", text: "Not at all. The camera on your phone is fine for the first few weeks. The tutor does ask everyone to bring a tripod, though, because you'll be taking some photos at night." },
      { speaker: "Laura", text: "OK, a tripod. I'm sure I can borrow one from my brother." },
      { speaker: "Receptionist", text: "Perfect. Just for our records, could I ask how you heard about the course? Was it through our website?" },
      { speaker: "Laura", text: "No, I didn't even know you had one. I heard an advert on the radio, on the local station, when I was driving to work." },
      { speaker: "Receptionist", text: "Oh, that's useful to know, we've only just started advertising there. Is there anything else you'd like to ask?" },
      { speaker: "Laura", text: "Yes, actually. Where's the best place to park? I'll be coming straight from the office." },
      { speaker: "Receptionist", text: "Our own car park is very small and it's for staff only, I'm afraid. But you can use the public car park next to the supermarket. It's free after six." },
      { speaker: "Laura", text: "Next to the supermarket, that's easy. Thanks so much for your help, Tom." },
      { speaker: "Receptionist", text: "You're welcome. You'll get a confirmation text later today. Enjoy the course!" },
    ],
    groups: [
      {
        id: "ls1-g1",
        type: "form-completion",
        instructions:
          "Questions 1–10\nComplete the form below.\nWrite ONE WORD AND/OR A NUMBER for each answer.",
        title: "Kingsford Arts Centre – Course Registration Form",
        questions: [
          {
            id: "ls1-q1",
            number: 1,
            kind: "text",
            prompt: "Name: Laura ____",
            answer: ["Hollins"],
            evidence: "so H-O-L-L-I-N-S",
            explanation:
              "Xodim avval 'H-O-L-I-N-S' deb noto'g'ri harflaydi, Laura esa uni tuzatib, ikkita L bilan 'H-O-L-L-I-N-S' deydi.",
          },
          {
            id: "ls1-q2",
            number: 2,
            kind: "text",
            prompt: "Address: 23 ____ Road, Kingsford",
            answer: ["Marlow"],
            evidence: "That's M-A-R-L-O-W.",
            explanation:
              "Laura ko'cha nomini aytadi va darhol harflab beradi: M-A-R-L-O-W. Harflash paytida diqqat bilan yozib oling.",
          },
          {
            id: "ls1-q3",
            number: 3,
            kind: "text",
            prompt: "Mobile number: ____",
            answer: ["07946 385112", "07946385112"],
            evidence: "It's 07946 385112.",
            explanation:
              "Avval '382' deydi, lekin 'sorry, no' deb o'zini tuzatadi va to'g'ri raqam 07946 385112 ekanini aytadi.",
          },
          {
            id: "ls1-q4",
            number: 4,
            kind: "text",
            prompt: "Course: Beginners' ____",
            answer: ["Photography"],
            evidence: "So I think I'll go for Beginners' Photography instead.",
            explanation:
              "Laura avval watercolour painting kursini o'ylagan, lekin 'instead' so'zi bilan Photography'ni tanlaganini bildiradi. Painting — chalg'ituvchi.",
          },
          {
            id: "ls1-q5",
            number: 5,
            kind: "text",
            prompt: "Day: ____",
            answer: ["Thursday"],
            evidence: "Put me down for Thursday, then.",
            explanation:
              "Laura 'Tuesday'ni afzal ko'radi, lekin u guruh to'lgan, shuning uchun oxirida 'Thursday'ga yoziladi.",
          },
          {
            id: "ls1-q6",
            number: 6,
            kind: "text",
            prompt: "Start time: ____ p.m.",
            answer: ["7.30", "7:30", "half past seven"],
            evidence: "the sessions begin at half past seven",
            explanation:
              "Xodim 'half past seven' (7.30) deydi. Laura varaqada 'seven o'clock' yozilganini eslaydi, lekin vaqt o'zgartirilgan — 7.00 chalg'ituvchi.",
          },
          {
            id: "ls1-q7",
            number: 7,
            kind: "text",
            prompt: "Course fee: £____",
            answer: ["85", "£85", "eighty-five"],
            evidence: "Oh, great, so eighty-five for me.",
            explanation:
              "Standart narx £95, lekin Kingsford aholisi uchun £85. Laura shu shaharda yashagani uchun javob 85.",
          },
          {
            id: "ls1-q8",
            number: 8,
            kind: "text",
            prompt: "Students must bring a ____",
            answer: ["tripod"],
            evidence: "The tutor does ask everyone to bring a tripod",
            explanation:
              "Qimmat kamera shart emas (telefon yetarli), lekin o'qituvchi hammadan 'tripod' olib kelishni so'raydi.",
          },
          {
            id: "ls1-q9",
            number: 9,
            kind: "text",
            prompt: "Heard about the course from: the ____",
            answer: ["radio"],
            evidence: "I heard an advert on the radio",
            explanation:
              "Xodim 'website' haqida so'raydi, lekin Laura 'No' deb, reklamani radioda eshitganini aytadi.",
          },
          {
            id: "ls1-q10",
            number: 10,
            kind: "text",
            prompt: "Parking: public car park next to the ____",
            answer: ["supermarket"],
            evidence: "you can use the public car park next to the supermarket",
            explanation:
              "Markazning o'z avtoturargohi faqat xodimlar uchun. Ommaviy turargoh supermarket yonida joylashgan.",
          },
        ],
      },
    ],
  },

  // ---------------- PART 2 ----------------
  {
    id: "ls-2",
    part: 2,
    title: "Banksia Ridge Wildlife Sanctuary",
    context:
      "You will hear a guide giving an introductory talk to visitors at a wildlife sanctuary.",
    voices: { Guide: "female" },
    accent: "australian",
    script: [
      { speaker: "Guide", text: "Good morning, everyone, and welcome to Banksia Ridge Wildlife Sanctuary. My name's Kerry, and I'll be looking after you for the first part of your visit. Before we head off, I'll give you a quick overview of the sanctuary and how the day works." },
      { speaker: "Guide", text: "The sanctuary opened in 1987. A lot of people assume it was set up by the government, or by the university down the road. In fact, it was started by a group of local farmers, who noticed that native animals were disappearing from their land and decided to do something about it." },
      { speaker: "Guide", text: "These days we cover about four hundred hectares. We do receive a small grant from the state, and some local businesses make donations, which we're very grateful for. But by far the biggest share of our income comes from ticket sales and the café, so thank you for being here." },
      { speaker: "Guide", text: "Now, a few practical points. You'll notice there are no rubbish bins along the walking trails. That's not to save money on collection. We took them away because birds and possums kept getting into them and eating food that made them ill." },
      { speaker: "Guide", text: "So please carry your rubbish back to the visitor centre. You're welcome to take photos anywhere, and once this talk is over you don't need to stay with a guide. What we do insist on is that everyone keeps to the marked paths, because the ground beside them is where many birds build their nests." },
      { speaker: "Guide", text: "Right, let me tell you about the main areas. First, the Wetland Hide, down by the lake. It's a wooden shelter where you can sit quietly and watch the water birds. We used to run a feeding display there, but we stopped that a couple of years ago." },
      { speaker: "Guide", text: "People often ask if they can get binoculars at the hide, and yes, you can hire a pair from the little kiosk right next to it for a few dollars." },
      { speaker: "Guide", text: "Next is the Koala Walk. Lots of visitors expect to cuddle a koala, but that isn't allowed here. What you can do is watch the keepers giving the koalas their fresh eucalyptus leaves, which happens at eleven and again at two." },
      { speaker: "Guide", text: "The Nocturnal House is very popular with families. We've reversed day and night inside, so while you're in there it's dark, and you can see the bilbies and sugar gliders moving around just as they would after sunset." },
      { speaker: "Guide", text: "Then there's the Discovery Barn. That's where the children's craft activities used to be, but it's now a space where visitors can help with our scientists' work. Today, for example, you can help count and record the frog eggs we've collected from the creek." },
      { speaker: "Guide", text: "If you're hoping to hold a small animal, like a lizard, that's actually done in the visitor centre, not in the barn, and you'll need to book a time at the front desk." },
      { speaker: "Guide", text: "The Nursery is just behind the car park. It's where we grow seedlings to replant the bush, and any extra ones are sold, so if you'd like to take some native plants home for your garden, that's the place to go." },
      { speaker: "Guide", text: "And finally, Lookout Point, at the top of the hill. It's a bit of a climb, but there are tables and plenty of shade, so it's the perfect spot to stop and have a picnic. There's nothing for sale up there, so bring your own food from the café." },
      { speaker: "Guide", text: "OK, if you'd like to follow me, we'll start at the Koala Walk, because it's nearly eleven." },
    ],
    groups: [
      {
        id: "ls2-g1",
        type: "mcq",
        instructions: "Questions 11–14\nChoose the correct letter, A, B or C.",
        questions: [
          {
            id: "ls2-q11",
            number: 11,
            kind: "choice",
            prompt: "The sanctuary was originally set up by",
            options: [
              { value: "A", label: "the state government." },
              { value: "B", label: "a local university." },
              { value: "C", label: "a group of farmers." },
            ],
            answer: ["C"],
            evidence: "it was started by a group of local farmers",
            explanation:
              "Gid hukumat va universitetni tilga oladi, lekin 'In fact' deb aslida mahalliy fermerlar asos solganini aytadi. A va B — chalg'ituvchi.",
          },
          {
            id: "ls2-q12",
            number: 12,
            kind: "choice",
            prompt: "Most of the sanctuary's income comes from",
            options: [
              { value: "A", label: "a state grant." },
              { value: "B", label: "business donations." },
              { value: "C", label: "visitors' spending." },
            ],
            answer: ["C"],
            evidence: "by far the biggest share of our income comes from ticket sales and the café",
            explanation:
              "Grant va xayriyalar ham bor, lekin 'by far the biggest share' — chipta va kafe, ya'ni tashrif buyuruvchilar sarfi.",
          },
          {
            id: "ls2-q13",
            number: 13,
            kind: "choice",
            prompt: "Why were the rubbish bins removed from the trails?",
            options: [
              { value: "A", label: "to reduce costs" },
              { value: "B", label: "to protect the animals" },
              { value: "C", label: "to keep the paths tidy" },
            ],
            answer: ["B"],
            evidence: "birds and possums kept getting into them and eating food that made them ill",
            explanation:
              "Gid 'not to save money' deb A variantni rad etadi. Sabab — hayvonlar axlatdagi ovqatni yeb kasal bo'lgan.",
          },
          {
            id: "ls2-q14",
            number: 14,
            kind: "choice",
            prompt: "What are visitors required to do?",
            options: [
              { value: "A", label: "stay on the marked paths" },
              { value: "B", label: "avoid taking photographs" },
              { value: "C", label: "remain with a guide" },
            ],
            answer: ["A"],
            evidence: "everyone keeps to the marked paths",
            explanation:
              "Rasmga olish mumkin va gid bilan yurish shart emas. 'What we do insist on' iborasidan keyin belgilangan yo'llardan chiqmaslik talab qilinadi.",
          },
        ],
      },
      {
        id: "ls2-g2",
        type: "matching-features",
        instructions:
          "Questions 15–20\nWhat can visitors do at each of the following places in the sanctuary?\nChoose SIX answers from the box and write the correct letter, A–G, next to Questions 15–20.",
        sharedOptions: [
          { value: "A", label: "watch animals being fed" },
          { value: "B", label: "hold a small animal" },
          { value: "C", label: "see animals that are active at night" },
          { value: "D", label: "take part in a research activity" },
          { value: "E", label: "buy plants" },
          { value: "F", label: "hire equipment" },
          { value: "G", label: "eat a meal outdoors" },
        ],
        questions: [
          {
            id: "ls2-q15",
            number: 15,
            kind: "choice",
            prompt: "The Wetland Hide",
            answer: ["F"],
            evidence: "you can hire a pair from the little kiosk right next to it",
            explanation:
              "Bu yerda oziqlantirish ko'rsatuvi to'xtatilgan (A — chalg'ituvchi). Durbinni ijaraga olish mumkin — 'hire equipment'.",
          },
          {
            id: "ls2-q16",
            number: 16,
            kind: "choice",
            prompt: "The Koala Walk",
            answer: ["A"],
            evidence: "watch the keepers giving the koalas their fresh eucalyptus leaves",
            explanation:
              "Koalani quchoqlash mumkin emas (B — chalg'ituvchi), lekin xodimlar ularni barg bilan boqishini tomosha qilish mumkin.",
          },
          {
            id: "ls2-q17",
            number: 17,
            kind: "choice",
            prompt: "The Nocturnal House",
            answer: ["C"],
            evidence: "you can see the bilbies and sugar gliders moving around just as they would after sunset",
            explanation:
              "Ichkarida kun va tun almashtirilgan, shuning uchun tunda faol hayvonlarni ko'rasiz — 'after sunset' = night.",
          },
          {
            id: "ls2-q18",
            number: 18,
            kind: "choice",
            prompt: "The Discovery Barn",
            answer: ["D"],
            evidence: "visitors can help with our scientists' work",
            explanation:
              "Bolalar mashg'ulotlari endi yo'q; olimlar ishiga yordam berish (qurbaqa tuxumlarini sanash) mumkin. Kaltakesakni ushlash esa visitor centre'da — B chalg'ituvchi.",
          },
          {
            id: "ls2-q19",
            number: 19,
            kind: "choice",
            prompt: "The Nursery",
            answer: ["E"],
            evidence: "any extra ones are sold",
            explanation:
              "Ortiqcha ko'chatlar sotiladi va ularni bog'ingiz uchun olib ketishingiz mumkin — 'buy plants'.",
          },
          {
            id: "ls2-q20",
            number: 20,
            kind: "choice",
            prompt: "Lookout Point",
            answer: ["G"],
            evidence: "it's the perfect spot to stop and have a picnic",
            explanation:
              "Tepalikda stol va soya bor, piknik qilish mumkin. 'picnic' = 'eat a meal outdoors' (parafraz).",
          },
        ],
      },
    ],
  },

  // ---------------- PART 3 ----------------
  {
    id: "ls-3",
    part: 3,
    title: "Food Waste Research Project",
    context:
      "You will hear two students, Ben and Sofia, discussing their research project on food waste with their tutor, Dr Patel.",
    voices: { "Dr Patel": "female", Ben: "male", Sofia: "female" },
    accent: "american",
    script: [
      { speaker: "Dr Patel", text: "Come on in, Ben, Sofia. So, this is about your project on food waste in the campus dining hall. How's it going?" },
      { speaker: "Ben", text: "Pretty well, I think. We've finished collecting the data, and we've started writing it up." },
      { speaker: "Dr Patel", text: "Good. Remind me how long you spent collecting data in the end?" },
      { speaker: "Ben", text: "Four weeks altogether, although the first week didn't really count, as you'll hear." },
      { speaker: "Sofia", text: "Though we did run into a few problems along the way." },
      { speaker: "Dr Patel", text: "Let's start there, then. What was the biggest difficulty?" },
      { speaker: "Ben", text: "Well, I thought getting permission from the dining hall manager would be the hard part, but he was actually really helpful." },
      { speaker: "Sofia", text: "Right. The real issue was the weighing. The scales we borrowed from the biology lab weren't accurate with large bins, so we had to repeat the whole first week of measurements." },
      { speaker: "Dr Patel", text: "That's frustrating, but it happens. And how did you decide when to collect the waste?" },
      { speaker: "Sofia", text: "Our original plan was to cover breakfast, lunch and dinner every day, including weekends." },
      { speaker: "Ben", text: "But breakfast produced almost no waste, and the hall's closed on Sundays anyway. So in the end we only measured lunch and dinner, Monday to Friday." },
      { speaker: "Dr Patel", text: "That seems sensible. So what was the most wasted type of food?" },
      { speaker: "Ben", text: "Honestly, I expected it to be vegetables, because people always leave their salad." },
      { speaker: "Sofia", text: "But it turned out to be bread. The hall gives out two rolls with every meal, and most students only eat one. Rice came second, and vegetables were only third." },
      { speaker: "Dr Patel", text: "Interesting. Did you talk to the students themselves?" },
      { speaker: "Sofia", text: "We ran a short online questionnaire and got a hundred and twenty responses." },
      { speaker: "Ben", text: "What surprised me was that most students said they'd actually prefer smaller portions, even if the price stayed the same." },
      { speaker: "Sofia", text: "Yes, we assumed they'd complain about the cost, but price hardly came up at all. And only a few people asked for more choice on the menu." },
      { speaker: "Dr Patel", text: "So what's your main recommendation going to be?" },
      { speaker: "Ben", text: "We talked about suggesting a composting scheme, but it turns out the university already has one." },
      { speaker: "Sofia", text: "So our main recommendation is that bread should only be handed out when a student asks for it." },
      { speaker: "Dr Patel", text: "Simple and cheap. I like it. Now, I've read your draft, so let's go through the report section by section. The introduction is rather long, I felt." },
      { speaker: "Sofia", text: "We could take out the history of the dining hall. It's interesting, but it isn't really relevant." },
      { speaker: "Ben", text: "Agreed. Let's cut that and keep the introduction to about half a page." },
      { speaker: "Dr Patel", text: "Good. The methods section, on the other hand, is a bit thin. A reader wouldn't know exactly how you weighed the bins." },
      { speaker: "Ben", text: "OK, we'll add more detail there, including the problem with the scales and how we fixed it." },
      { speaker: "Dr Patel", text: "And the results are all tables of numbers at the moment." },
      { speaker: "Sofia", text: "We were going to leave them as they are, but I suppose a bar chart would show the pattern much more clearly." },
      { speaker: "Ben", text: "Yes, let's include a chart comparing the food types." },
      { speaker: "Dr Patel", text: "Then there's the full questionnaire. Does every question need to be in the main text?" },
      { speaker: "Sofia", text: "Probably not. We could put the complete questionnaire in an appendix and just mention the key questions in the report." },
      { speaker: "Ben", text: "Fine by me." },
      { speaker: "Dr Patel", text: "Lastly, the discussion. I wondered at first if you should shorten it, but actually my main concern is that it repeats a lot of what's in the conclusion." },
      { speaker: "Ben", text: "That's true. Why don't we merge the discussion and the conclusion into a single section?" },
      { speaker: "Sofia", text: "Good idea. That would save space, too." },
      { speaker: "Dr Patel", text: "Excellent. If you can send me the revised version by the end of next week, I'll give you some final comments before the deadline." },
    ],
    groups: [
      {
        id: "ls3-g1",
        type: "mcq",
        instructions: "Questions 21–25\nChoose the correct letter, A, B or C.",
        questions: [
          {
            id: "ls3-q21",
            number: 21,
            kind: "choice",
            prompt: "What was the students' main problem during data collection?",
            options: [
              { value: "A", label: "getting permission from the manager" },
              { value: "B", label: "using unreliable equipment" },
              { value: "C", label: "finding enough time" },
            ],
            answer: ["B"],
            evidence: "The scales we borrowed from the biology lab weren't accurate with large bins",
            explanation:
              "Ben ruxsat olish qiyin bo'ladi deb o'ylagan, lekin menejer yordam bergan (A — chalg'ituvchi). Asl muammo — tarozi aniq emasligi.",
          },
          {
            id: "ls3-q22",
            number: 22,
            kind: "choice",
            prompt: "The students finally collected waste",
            options: [
              { value: "A", label: "at every meal of the day." },
              { value: "B", label: "at weekday lunches and dinners." },
              { value: "C", label: "at weekends only." },
            ],
            answer: ["B"],
            evidence: "So in the end we only measured lunch and dinner, Monday to Friday.",
            explanation:
              "Dastlabki reja barcha ovqatlar va dam olish kunlari edi, lekin 'in the end' faqat ish kunlari tushlik va kechki ovqat o'lchangan.",
          },
          {
            id: "ls3-q23",
            number: 23,
            kind: "choice",
            prompt: "Which food was wasted most?",
            options: [
              { value: "A", label: "vegetables" },
              { value: "B", label: "rice" },
              { value: "C", label: "bread" },
            ],
            answer: ["C"],
            evidence: "But it turned out to be bread.",
            explanation:
              "Ben sabzavot deb kutgan, lekin Sofia 'it turned out to be bread' deydi. Guruch ikkinchi, sabzavot uchinchi o'rinda.",
          },
          {
            id: "ls3-q24",
            number: 24,
            kind: "choice",
            prompt: "What surprised the students about the questionnaire results?",
            options: [
              { value: "A", label: "Students wanted smaller portions." },
              { value: "B", label: "Students complained about prices." },
              { value: "C", label: "Students wanted a wider menu." },
            ],
            answer: ["A"],
            evidence: "most students said they'd actually prefer smaller portions",
            explanation:
              "Ben 'What surprised me' deb kichikroq porsiyalarni aytadi. Narx haqida deyarli gapirilmagan, ko'proq tanlovni esa ozchilik so'ragan.",
          },
          {
            id: "ls3-q25",
            number: 25,
            kind: "choice",
            prompt: "The students' main recommendation is to",
            options: [
              { value: "A", label: "start a composting scheme." },
              { value: "B", label: "provide bread only on request." },
              { value: "C", label: "reduce the number of dishes." },
            ],
            answer: ["B"],
            evidence: "bread should only be handed out when a student asks for it",
            explanation:
              "Kompost g'oyasi muhokama qilingan, lekin universitetda allaqachon bor (A — chalg'ituvchi). Asosiy tavsiya — non faqat so'ralganda berilsin.",
          },
        ],
      },
      {
        id: "ls3-g2",
        type: "matching-features",
        instructions:
          "Questions 26–30\nWhat do the students decide to do with each section of their report?\nChoose FIVE answers from the box and write the correct letter, A–F, next to Questions 26–30.",
        sharedOptions: [
          { value: "A", label: "make it shorter" },
          { value: "B", label: "add more detail" },
          { value: "C", label: "include a visual" },
          { value: "D", label: "move it to the end of the report" },
          { value: "E", label: "combine it with another section" },
          { value: "F", label: "leave it unchanged" },
        ],
        questions: [
          {
            id: "ls3-q26",
            number: 26,
            kind: "choice",
            prompt: "Introduction",
            answer: ["A"],
            evidence: "Let's cut that and keep the introduction to about half a page.",
            explanation:
              "Tarix qismini olib tashlab, kirishni yarim sahifagacha qisqartirishga kelishadilar — 'make it shorter'.",
          },
          {
            id: "ls3-q27",
            number: 27,
            kind: "choice",
            prompt: "Methods",
            answer: ["B"],
            evidence: "we'll add more detail there",
            explanation:
              "Tutor metodlar bo'limi 'thin' (yupqa) deydi, Ben esa ko'proq tafsilot qo'shishni va'da qiladi.",
          },
          {
            id: "ls3-q28",
            number: 28,
            kind: "choice",
            prompt: "Results",
            answer: ["C"],
            evidence: "let's include a chart comparing the food types",
            explanation:
              "Sofia avval o'zgartirmaslikni o'ylagan (F — chalg'ituvchi), lekin keyin bar chart qo'shishga kelishadilar — 'include a visual'.",
          },
          {
            id: "ls3-q29",
            number: 29,
            kind: "choice",
            prompt: "Questionnaire",
            answer: ["D"],
            evidence: "We could put the complete questionnaire in an appendix",
            explanation:
              "To'liq so'rovnoma 'appendix'ga, ya'ni hisobot oxiriga ko'chiriladi.",
          },
          {
            id: "ls3-q30",
            number: 30,
            kind: "choice",
            prompt: "Discussion",
            answer: ["E"],
            evidence: "Why don't we merge the discussion and the conclusion into a single section?",
            explanation:
              "Tutor avval qisqartirishni o'ylagan (A — chalg'ituvchi), lekin asosiy muammo takrorlanish; muhokama va xulosani birlashtirishga qaror qilinadi.",
          },
        ],
      },
    ],
  },

  // ---------------- PART 4 ----------------
  {
    id: "ls-4",
    part: 4,
    title: "Mangrove Forests",
    context: "You will hear part of a lecture about mangrove forests.",
    voices: { Lecturer: "male" },
    accent: "british",
    script: [
      { speaker: "Lecturer", text: "Good afternoon, everyone. In today's lecture on coastal ecosystems, I want to focus on mangrove forests: what they are, why they matter, what threatens them and how we might bring them back." },
      { speaker: "Lecturer", text: "It's a topic that has moved from the margins of ecology to the centre of climate policy in quite a short time, so it's worth understanding the basic science properly before we look at the politics." },
      { speaker: "Lecturer", text: "Mangroves are trees and shrubs that grow along tropical and subtropical coastlines, in the zone between high and low tide. What makes them remarkable is that, unlike almost all other trees, they're able to grow in salt water." },
      { speaker: "Lecturer", text: "They manage this partly by filtering salt out at the roots, and some species even push excess salt out through their leaves. If you've ever licked a mangrove leaf, which I don't recommend, you'll know it tastes quite salty." },
      { speaker: "Lecturer", text: "The other challenge they face is the mud. Coastal mud contains very little air, so many mangroves have developed special roots that stick straight up out of the ground, a bit like snorkels." },
      { speaker: "Lecturer", text: "Students often assume these upright roots are for collecting nutrients. In fact, their job is to take in oxygen, which the roots buried in the mud simply can't get." },
      { speaker: "Lecturer", text: "So why do mangroves matter? Firstly, they're a natural form of coastal defence. The dense tangle of roots reduces the force of waves before they reach the shore." },
      { speaker: "Lecturer", text: "People sometimes think the trees mainly act as a barrier against the wind, but their effect on wind is fairly small. It's the water they slow down, and that's why villages behind healthy mangroves suffered far less damage in some recent storms." },
      { speaker: "Lecturer", text: "Secondly, mangroves are extremely important for fisheries. The sheltered water among the roots acts as a nursery for young fish, which hide there from predators until they're big enough to move out to the open sea." },
      { speaker: "Lecturer", text: "And thirdly, there's their role in climate. Mangrove soils store huge quantities of carbon, often several times more per hectare than tropical rainforests do, because the waterlogged mud stops dead leaves and roots from decaying." },
      { speaker: "Lecturer", text: "Despite all this, the world has lost a large proportion of its mangroves in the last fifty years. Historically, a lot of forest was cleared for rice fields. Today, however, the single biggest cause of loss is clearance for shrimp farms, which are built in exactly the coastal areas where mangroves grow." },
      { speaker: "Lecturer", text: "Mangroves have also been damaged by coastal development, particularly for tourism. Hotels, marinas and beach resorts all compete for the same narrow strip of land." },
      { speaker: "Lecturer", text: "Now, the good news is that mangroves can be restored. But it's not as simple as planting trees. Many early projects planted millions of seedlings, and most of them died." },
      { speaker: "Lecturer", text: "The main reason was that the seedlings were put in the wrong location, often on open mudflats that were underwater for too long each day, where mangroves would never naturally grow." },
      { speaker: "Lecturer", text: "More recent projects have taken a different approach. Rather than planting first, they repair the natural water flow, for example by removing old walls or reopening channels that were blocked when the shrimp ponds were built." },
      { speaker: "Lecturer", text: "Once the tides can move freely again, seeds arrive on their own, and the forest often regenerates without much planting at all." },
      { speaker: "Lecturer", text: "This approach is also far cheaper, since the most expensive part of the old projects was growing and planting the seedlings by hand. And the trees that come back naturally tend to be a better mix of species for that particular site." },
      { speaker: "Lecturer", text: "Finally, experience shows that funding and government support help, but they aren't enough. The projects that last are the ones that involve local communities from the very beginning, because they're the people who will protect the forest in the long term." },
      { speaker: "Lecturer", text: "Next week, we'll look at a case study from Southeast Asia that puts these ideas into practice." },
      { speaker: "Lecturer", text: "Please read the two articles on the reading list before then, and think about which of the threats we've discussed today is most relevant to that region." },
    ],
    groups: [
      {
        id: "ls4-g1",
        type: "note-completion",
        instructions:
          "Questions 31–40\nComplete the notes below.\nWrite ONE WORD ONLY for each answer.",
        title: "Mangrove Forests",
        questions: [
          {
            id: "ls4-q31",
            number: 31,
            kind: "text",
            prompt: "Characteristics: unlike most trees, can grow in ____ water",
            answer: ["salt", "salty"],
            evidence: "they're able to grow in salt water",
            explanation:
              "Ma'ruzachi mangrovlar boshqa daraxtlardan farqli ravishda sho'r (salt) suvda o'sa olishini aytadi.",
          },
          {
            id: "ls4-q32",
            number: 32,
            kind: "text",
            prompt: "Upright roots allow the tree to take in ____",
            answer: ["oxygen"],
            evidence: "their job is to take in oxygen",
            explanation:
              "Talabalar ildizlar ozuqa (nutrients) yig'adi deb o'ylashadi, lekin 'In fact' — ular kislorod oladi. Nutrients — chalg'ituvchi.",
          },
          {
            id: "ls4-q33",
            number: 33,
            kind: "text",
            prompt: "Coastal defence: roots reduce the force of ____",
            answer: ["waves"],
            evidence: "The dense tangle of roots reduces the force of waves",
            explanation:
              "Ildizlar to'lqinlar kuchini kamaytiradi. Keyin shamol (wind) tilga olinadi, lekin ta'siri kichik deyiladi — chalg'ituvchi.",
          },
          {
            id: "ls4-q34",
            number: 34,
            kind: "text",
            prompt: "Fisheries: water among roots acts as a ____ for young fish",
            answer: ["nursery"],
            evidence: "acts as a nursery for young fish",
            explanation:
              "Ildizlar orasidagi tinch suv yosh baliqlar uchun 'nursery' (bolalar maskani) vazifasini bajaradi.",
          },
          {
            id: "ls4-q35",
            number: 35,
            kind: "text",
            prompt: "Climate: soils store large amounts of ____",
            answer: ["carbon"],
            evidence: "Mangrove soils store huge quantities of carbon",
            explanation:
              "'huge quantities' = 'large amounts' (parafraz). Tuproq katta miqdorda uglerod saqlaydi.",
          },
          {
            id: "ls4-q36",
            number: 36,
            kind: "text",
            prompt: "Main current cause of loss: clearance for ____ farms",
            answer: ["shrimp"],
            evidence: "the single biggest cause of loss is clearance for shrimp farms",
            explanation:
              "Avval guruch dalalari (rice fields) tilga olinadi, lekin bu o'tmishda edi; 'Today, however' — hozir asosiy sabab krevetka fermalari.",
          },
          {
            id: "ls4-q37",
            number: 37,
            kind: "text",
            prompt: "Also damaged by coastal development, especially for ____",
            answer: ["tourism"],
            evidence: "Mangroves have also been damaged by coastal development, particularly for tourism.",
            explanation:
              "'particularly' = 'especially'. Mehmonxona va kurortlar — turizm uchun qurilish.",
          },
          {
            id: "ls4-q38",
            number: 38,
            kind: "text",
            prompt: "Early restoration failed: seedlings planted in the wrong ____",
            answer: ["location"],
            evidence: "the seedlings were put in the wrong location",
            explanation:
              "Ko'chatlar noto'g'ri joyga (location) — juda uzoq suv ostida qoladigan loyqa tekisliklarga ekilgan.",
          },
          {
            id: "ls4-q39",
            number: 39,
            kind: "text",
            prompt: "Better approach: repair the natural water ____ first",
            answer: ["flow"],
            evidence: "they repair the natural water flow",
            explanation:
              "Yangi loyihalar avval ekish o'rniga tabiiy suv oqimini (water flow) tiklaydi.",
          },
          {
            id: "ls4-q40",
            number: 40,
            kind: "text",
            prompt: "Long-term success depends on involving local ____",
            answer: ["communities", "community"],
            evidence: "involve local communities from the very beginning",
            explanation:
              "Mablag' va hukumat yordami 'aren't enough' deyiladi (chalg'ituvchi). Uzoq muddatli muvaffaqiyat — mahalliy jamoalarni jalb qilish.",
          },
        ],
      },
    ],
  },
];

export const listeningMocks: ListeningMock[] = [
  { id: "lm-1", title: "Listening Mock Test 1", sectionIds: ["ls-1", "ls-2", "ls-3", "ls-4"] },
];

// ============================================================
// QUESTION-TYPE DRILLS
// ============================================================

export const listeningDrills: TypeDrill[] = [
  // ---------------- FORM COMPLETION ----------------
  {
    id: "ld-form",
    skill: "listening",
    type: "form-completion",
    title: "Form Completion: Bike Hire Booking",
    strategy: [
      "Audio boshlanishidan oldin formani tez ko'zdan kechiring va har bir bo'sh joyga qanday ma'lumot kerakligini taxmin qiling (ism, raqam, sana, narx).",
      "Ko'rsatmadagi so'z limitiga qat'iy amal qiling: 'ONE WORD AND/OR A NUMBER' bo'lsa, ikki so'z yozsangiz javob noto'g'ri hisoblanadi.",
      "Harflab aytilgan ismlar va ko'cha nomlarini (S-M-I-T-H) diqqat bilan yozing; ikki marta takrorlangan harflarga ('double L') e'tibor bering.",
      "Spiker o'zini tuzatishi mumkin ('sorry, no...', 'actually...'): birinchi eshitgan javobni emas, oxirgi tasdiqlangan javobni yozing.",
      "Raqam va sanalarni raqamlar bilan yozing (14, 50) — bu tezroq va imlo xatosi xavfini kamaytiradi.",
    ],
    listening: {
      context: "You will hear a man phoning a shop to book bicycles for a day trip.",
      voices: { Assistant: "female", David: "male" },
      accent: "british",
      script: [
        { speaker: "Assistant", text: "Good afternoon, Riverside Cycles. How can I help you?" },
        { speaker: "David", text: "Hi, I'd like to book some bikes for a day out along the canal path. My name's David Okafor." },
        { speaker: "Assistant", text: "Could you spell your surname for me, please?" },
        { speaker: "David", text: "Sure, it's O-K-A-F-O-R." },
        { speaker: "Assistant", text: "Thanks, David. How many bikes will you need?" },
        { speaker: "David", text: "Just two, for me and my wife. Oh, wait, my sister's coming too now, so make that three." },
        { speaker: "Assistant", text: "Three bikes, no problem. And which day were you thinking of?" },
        { speaker: "David", text: "Saturday the twelfth of June, if possible." },
        { speaker: "Assistant", text: "I'm sorry, we're fully booked that weekend because of the canal festival. Would the following Monday work?" },
        { speaker: "David", text: "Hmm, Monday the fourteenth. Yes, we can all take the day off. Let's go with the fourteenth." },
        { speaker: "Assistant", text: "Lovely. Now, we have standard road bikes, mountain bikes and electric bikes." },
        { speaker: "David", text: "The path is pretty flat, so I was thinking mountain bikes aren't really necessary. But it's a long way for my sister, so I think electric bikes would be best for all of us." },
        { speaker: "Assistant", text: "Good choice. We do ask for a refundable deposit of fifty pounds per booking, not per bike, and you get it back when the bikes are returned." },
        { speaker: "David", text: "Fifty pounds, that's fine. And where do we pick them up? Is it the shop on the high street?" },
        { speaker: "Assistant", text: "That's our repair workshop. You collect the bikes from our main shop on Bridge Street, right next to the canal." },
        { speaker: "David", text: "Bridge Street. Great, thanks very much." },
      ],
    },
    groups: [
      {
        id: "ldf-g1",
        type: "form-completion",
        instructions:
          "Questions 1–6\nComplete the form below.\nWrite ONE WORD AND/OR A NUMBER for each answer.",
        title: "Riverside Cycles – Booking Form",
        questions: [
          {
            id: "ldf-q1",
            number: 1,
            kind: "text",
            prompt: "Customer name: David ____",
            answer: ["Okafor"],
            evidence: "Sure, it's O-K-A-F-O-R.",
            explanation: "Familiya harflab aytiladi: O-K-A-F-O-R.",
          },
          {
            id: "ldf-q2",
            number: 2,
            kind: "text",
            prompt: "Number of bikes: ____",
            answer: ["3", "three"],
            evidence: "so make that three",
            explanation:
              "Avval 'Just two' deydi, lekin singlisi ham qo'shilgani uchun 'make that three' deb o'zgartiradi.",
          },
          {
            id: "ldf-q3",
            number: 3,
            kind: "text",
            prompt: "Date: ____ June",
            answer: ["14", "14th", "fourteenth"],
            evidence: "Let's go with the fourteenth.",
            explanation:
              "Avval 12-iyunni so'raydi, lekin u kun band. Oxirida 14-iyun (dushanba) tanlanadi.",
          },
          {
            id: "ldf-q4",
            number: 4,
            kind: "text",
            prompt: "Type of bike: ____",
            answer: ["electric"],
            evidence: "I think electric bikes would be best for all of us",
            explanation:
              "Mountain bike tilga olinadi, lekin kerak emas deyiladi (chalg'ituvchi). Tanlov — electric.",
          },
          {
            id: "ldf-q5",
            number: 5,
            kind: "text",
            prompt: "Deposit: £____",
            answer: ["50", "£50", "fifty"],
            evidence: "a refundable deposit of fifty pounds per booking",
            explanation:
              "Depozit har bir velosiped uchun emas, butun bron uchun £50 — 150 deb hisoblab qo'ymang.",
          },
          {
            id: "ldf-q6",
            number: 6,
            kind: "text",
            prompt: "Collect bikes from: main shop on ____ Street",
            answer: ["Bridge"],
            evidence: "You collect the bikes from our main shop on Bridge Street",
            explanation:
              "David 'high street'ni so'raydi, lekin u ta'mirlash ustaxonasi. Asosiy do'kon — Bridge Street.",
          },
        ],
      },
    ],
  },

  // ---------------- MCQ ----------------
  {
    id: "ld-mcq",
    skill: "listening",
    type: "mcq",
    title: "Multiple Choice: City Book Festival",
    strategy: [
      "Audio boshlanishidan oldin savol va variantlardagi kalit so'zlarning tagiga chizing; variantlar orasidagi farqni aniqlang.",
      "Uchala variant odatda audioda tilga olinadi — faqat so'z eshitilgani uchun variantni tanlamang, ma'nosini tekshiring.",
      "'but', 'actually', 'in fact', 'however' kabi so'zlardan keyin javob ko'pincha o'zgaradi — ularga alohida e'tibor bering.",
      "Variantlar audiodagi so'zlarning parafrazi (sinonimlar bilan qayta ifodasi) bo'ladi, aynan bir xil so'zlarni kutmang.",
      "Bir savolni o'tkazib yuborsangiz, keyingisiga o'ting; oxirida taxmin bilan bo'lsa ham javob belgilang.",
    ],
    listening: {
      context: "You will hear a radio presenter talking about a book festival.",
      voices: { Presenter: "male" },
      accent: "american",
      script: [
        { speaker: "Presenter", text: "And now for some local news. The Lakeside Book Festival returns next weekend, and this year it's moving to a new home." },
        { speaker: "Presenter", text: "For the past ten years, the festival has been held in the public library, but organizers say it simply got too crowded. So this year, all the events will take place in the old railroad station, which was recently converted into an arts center." },
        { speaker: "Presenter", text: "Tickets for individual talks are eight dollars. There's also a weekend pass for twenty-five dollars, and children under twelve get in free." },
        { speaker: "Presenter", text: "The festival opens on Friday evening with a talk by the novelist Grace Morrow. Many people expected her to discuss her prize-winning first novel, but she'll actually be reading from a book she hasn't published yet." },
        { speaker: "Presenter", text: "On Saturday, there's something new: a workshop where young people can write and illustrate their own comic book. Organizers say they added it because teenagers were the age group they saw least of last year." },
        { speaker: "Presenter", text: "If you're planning to drive, be aware that parking near the station is very limited. Organizers are strongly encouraging visitors to use the free shuttle bus that runs from the city hall every twenty minutes." },
        { speaker: "Presenter", text: "Full details are on the festival website. Now, let's check the weather." },
      ],
    },
    groups: [
      {
        id: "ldm-g1",
        type: "mcq",
        instructions: "Questions 1–5\nChoose the correct letter, A, B or C.",
        questions: [
          {
            id: "ldm-q1",
            number: 1,
            kind: "choice",
            prompt: "This year, the festival will be held in",
            options: [
              { value: "A", label: "the public library." },
              { value: "B", label: "a former railway building." },
              { value: "C", label: "the city hall." },
            ],
            answer: ["B"],
            evidence: "all the events will take place in the old railroad station",
            explanation:
              "Kutubxona — oldingi joy (A chalg'ituvchi). Bu yil eski temir yo'l bekatida; 'former railway building' — parafraz.",
          },
          {
            id: "ldm-q2",
            number: 2,
            kind: "choice",
            prompt: "How much does a ticket for one talk cost?",
            options: [
              { value: "A", label: "$8" },
              { value: "B", label: "$12" },
              { value: "C", label: "$25" },
            ],
            answer: ["A"],
            evidence: "Tickets for individual talks are eight dollars.",
            explanation:
              "Bitta ma'ruza $8. $25 — butun dam olish kunlari uchun pass, 12 esa bolalar yoshi — ikkalasi chalg'ituvchi.",
          },
          {
            id: "ldm-q3",
            number: 3,
            kind: "choice",
            prompt: "At the opening event, Grace Morrow will",
            options: [
              { value: "A", label: "talk about her first novel." },
              { value: "B", label: "receive a prize." },
              { value: "C", label: "read from unpublished work." },
            ],
            answer: ["C"],
            evidence: "she'll actually be reading from a book she hasn't published yet",
            explanation:
              "Ko'pchilik birinchi romani haqida gapiradi deb kutgan, lekin 'actually' — u hali nashr etilmagan kitobdan o'qiydi.",
          },
          {
            id: "ldm-q4",
            number: 4,
            kind: "choice",
            prompt: "Why was the comic book workshop added?",
            options: [
              { value: "A", label: "to attract more teenagers" },
              { value: "B", label: "because a local artist offered to run it" },
              { value: "C", label: "because comics are becoming popular" },
            ],
            answer: ["A"],
            evidence: "teenagers were the age group they saw least of last year",
            explanation:
              "O'tgan yili eng kam kelgan yosh guruhi o'smirlar bo'lgani uchun seminar qo'shilgan — ya'ni ularni jalb qilish uchun.",
          },
          {
            id: "ldm-q5",
            number: 5,
            kind: "choice",
            prompt: "Visitors are advised to",
            options: [
              { value: "A", label: "park at the station." },
              { value: "B", label: "use a free bus service." },
              { value: "C", label: "book tickets online." },
            ],
            answer: ["B"],
            evidence: "use the free shuttle bus that runs from the city hall every twenty minutes",
            explanation:
              "Bekat yonida joy juda kam (A chalg'ituvchi). Tashkilotchilar bepul shuttle avtobusdan foydalanishni tavsiya qiladi.",
          },
        ],
      },
    ],
  },

  // ---------------- NOTE COMPLETION ----------------
  {
    id: "ld-note",
    skill: "listening",
    type: "note-completion",
    title: "Note Completion: Beginner Beekeeping",
    strategy: [
      "Eslatmalar sarlavhasi va kichik sarlavhalarni o'qing — ular audioning tuzilishini ko'rsatadi va qayerda ekaningizni bilishga yordam beradi.",
      "Har bir bo'sh joy uchun so'z turkumini taxmin qiling (ot, sifat, fe'l) va grammatik jihatdan mos kelishini tekshiring.",
      "Eslatmalardagi so'zlar audioda sinonim bilan aytiladi; bo'sh joydan oldingi va keyingi so'zlarning ma'nosini kuting.",
      "'ONE WORD ONLY' bo'lsa, faqat bitta so'z yozing; artikl (a, the) qo'shmang.",
      "Imloga e'tibor bering: noto'g'ri yozilgan so'z ham noto'g'ri javob hisoblanadi; ko'plik -s qo'shimchasini tekshiring.",
    ],
    listening: {
      context: "You will hear a speaker giving a talk to a community group about starting beekeeping.",
      voices: { Speaker: "female" },
      accent: "australian",
      script: [
        { speaker: "Speaker", text: "Thanks for coming along tonight. I'm going to give you a few basics for anyone thinking about keeping bees in their backyard." },
        { speaker: "Speaker", text: "First, where to put your hive. Most beginners think the most important thing is lots of flowers nearby. Flowers matter, of course, but bees will fly several kilometres to find them. What really matters is shelter, so put your hive somewhere protected from strong wind." },
        { speaker: "Speaker", text: "Bees also need water every day, especially in summer. A shallow dish with a few stones in it is perfect, so they can land without drowning." },
        { speaker: "Speaker", text: "Next, equipment. You'll need a hive, of course, and a smoker to calm the bees. People often spend money on fancy gloves, but the one thing you mustn't do without is a good veil to protect your face." },
        { speaker: "Speaker", text: "As for when to start, spring is the best time to get your first colony, because the bees have the whole summer to build up their numbers." },
        { speaker: "Speaker", text: "And finally, don't expect too much in the first year. Most new hives produce only a small amount of honey at first, and some produce none at all. Be patient." },
        { speaker: "Speaker", text: "Before you buy anything, I'd really recommend finding a mentor, someone experienced in your local club, who can visit and check your hive with you." },
      ],
    },
    groups: [
      {
        id: "ldn-g1",
        type: "note-completion",
        instructions:
          "Questions 1–6\nComplete the notes below.\nWrite ONE WORD ONLY for each answer.",
        title: "Beekeeping for Beginners",
        questions: [
          {
            id: "ldn-q1",
            number: 1,
            kind: "text",
            prompt: "Location: hive should be protected from ____",
            answer: ["wind"],
            evidence: "put your hive somewhere protected from strong wind",
            explanation:
              "Gullar muhim deb o'ylanadi (chalg'ituvchi), lekin 'What really matters' — kuchli shamoldan himoya.",
          },
          {
            id: "ldn-q2",
            number: 2,
            kind: "text",
            prompt: "Provide a shallow dish of ____ every day",
            answer: ["water"],
            evidence: "Bees also need water every day",
            explanation:
              "Asalarilarga har kuni suv kerak; ichiga tosh solingan sayoz idish tavsiya qilinadi.",
          },
          {
            id: "ldn-q3",
            number: 3,
            kind: "text",
            prompt: "Essential equipment: hive, smoker and a ____",
            answer: ["veil"],
            evidence: "the one thing you mustn't do without is a good veil to protect your face",
            explanation:
              "Qimmat qo'lqoplar tilga olinadi, lekin eng zarur narsa — yuzni himoya qiluvchi veil (to'r).",
          },
          {
            id: "ldn-q4",
            number: 4,
            kind: "text",
            prompt: "Best season to get first colony: ____",
            answer: ["spring"],
            evidence: "spring is the best time to get your first colony",
            explanation:
              "Bahor eng yaxshi vaqt; 'summer' ham aytiladi, lekin u asalarilar ko'payadigan davr — chalg'ituvchi.",
          },
          {
            id: "ldn-q5",
            number: 5,
            kind: "text",
            prompt: "First year: expect only a small amount of ____",
            answer: ["honey"],
            evidence: "Most new hives produce only a small amount of honey at first",
            explanation: "Birinchi yilda yangi uyalar oz miqdorda asal beradi, ba'zilari umuman bermaydi.",
          },
          {
            id: "ldn-q6",
            number: 6,
            kind: "text",
            prompt: "Advice: find a ____ from a local club",
            answer: ["mentor"],
            evidence: "I'd really recommend finding a mentor",
            explanation:
              "Biror narsa sotib olishdan oldin mahalliy klubdan tajribali 'mentor' topish tavsiya qilinadi.",
          },
        ],
      },
    ],
  },

  // ---------------- TABLE COMPLETION ----------------
  {
    id: "ld-table",
    skill: "listening",
    type: "table-completion",
    title: "Table Completion: Choosing a Gym",
    strategy: [
      "Jadvalning ustun va qator sarlavhalarini o'qing: ma'lumot odatda chapdan o'ngga, qatorma-qator tartibda eshitiladi.",
      "Har bir ustunda qanday ma'lumot borligini aniqlang (narx, joy, afzallik, kamchilik) va shunga mos so'zni kuting.",
      "Jadvaldagi to'ldirilgan katakchalar sizga 'yo'l ko'rsatkich' bo'ladi — ular eshitilganda keyingi bo'sh joy yaqinligini biling.",
      "Narxlar va raqamlarda ehtiyot bo'ling: spikerlar ko'pincha eski narx yoki chegirmasiz narxni ham aytadi.",
      "Ikki spiker suhbatida biri xato aytib, ikkinchisi tuzatishi mumkin — yakuniy kelishilgan ma'lumotni yozing.",
    ],
    listening: {
      context: "You will hear two friends, Jack and Emma, comparing three gyms near their university.",
      voices: { Jack: "male", Emma: "female" },
      accent: "british",
      script: [
        { speaker: "Jack", text: "So, Emma, I've looked at three gyms near campus. Shall we go through them?" },
      { speaker: "Emma", text: "Yes, please. I really want to start exercising regularly this term, but I don't want to waste money on somewhere I'll never go." },
      { speaker: "Jack", text: "Same here. I made some notes on price, the good points and the bad points of each one." },
        { speaker: "Emma", text: "Sure. What about FitZone, the one opposite the library?" },
        { speaker: "Jack", text: "It's twenty-two pounds a month for students. The best thing is it's open twenty-four hours, so you can go really late." },
        { speaker: "Emma", text: "That's handy. Any problems?" },
        { speaker: "Jack", text: "Reviews say it gets very crowded in the evenings, and there's no pool." },
        { speaker: "Emma", text: "OK. What about Pulse Studio?" },
        { speaker: "Jack", text: "That one's thirty pounds a month. Oh, sorry, that's the old price. It's gone up to thirty-five." },
        { speaker: "Emma", text: "Expensive! What do you get for that?" },
        { speaker: "Jack", text: "All the classes are included, things like yoga and spinning, at no extra cost. The downside is the location. It's right on the edge of town." },
        { speaker: "Emma", text: "And the third one?" },
        { speaker: "Jack", text: "The university sports centre. It's only fifteen pounds a month, and it has a big swimming pool." },
        { speaker: "Emma", text: "That sounds ideal. What's the catch?" },
        { speaker: "Jack", text: "The equipment is pretty old, and it closes at eight in the evening, which is early." },
      { speaker: "Emma", text: "Eight is too early for me on lab days. But for that price I might just go at lunchtime." },
      { speaker: "Jack", text: "Let's visit the sports centre first, then, and see what the equipment is really like." },
      ],
    },
    groups: [
      {
        id: "ldt-g1",
        type: "table-completion",
        instructions:
          "Questions 1–6\nComplete the table below.\nWrite ONE WORD AND/OR A NUMBER for each answer.",
        title: "Gyms near campus",
        questions: [
          {
            id: "ldt-q1",
            number: 1,
            kind: "text",
            prompt: "FitZone — Advantage: open ____ hours",
            answer: ["24", "twenty-four"],
            evidence: "it's open twenty-four hours",
            explanation: "FitZone'ning eng yaxshi tomoni — 24 soat ochiq. £22 — narx, javob emas.",
          },
          {
            id: "ldt-q2",
            number: 2,
            kind: "text",
            prompt: "FitZone — Disadvantage: very ____ in the evenings",
            answer: ["crowded"],
            evidence: "Reviews say it gets very crowded in the evenings",
            explanation: "Kechqurunlari juda gavjum (crowded) bo'lishi aytiladi; hovuz yo'qligi ham kamchilik.",
          },
          {
            id: "ldt-q3",
            number: 3,
            kind: "text",
            prompt: "Pulse Studio — Cost per month: £____",
            answer: ["35", "£35", "thirty-five"],
            evidence: "It's gone up to thirty-five.",
            explanation: "Avval £30 deydi, lekin bu eski narx ekanini aytib, £35 ga tuzatadi.",
          },
          {
            id: "ldt-q4",
            number: 4,
            kind: "text",
            prompt: "Pulse Studio — Advantage: all ____ included",
            answer: ["classes"],
            evidence: "All the classes are included",
            explanation: "Yoga va spinning kabi barcha darslar (classes) narxga kiritilgan.",
          },
          {
            id: "ldt-q5",
            number: 5,
            kind: "text",
            prompt: "University sports centre — Advantage: large swimming ____",
            answer: ["pool"],
            evidence: "it has a big swimming pool",
            explanation: "'big' = 'large' (parafraz). Sport markazida katta suzish havzasi bor.",
          },
          {
            id: "ldt-q6",
            number: 6,
            kind: "text",
            prompt: "University sports centre — Disadvantage: old equipment; closes at ____ p.m.",
            answer: ["8", "eight", "8.00", "8:00"],
            evidence: "it closes at eight in the evening",
            explanation: "Jihozlar eski va markaz kechki soat 8 da yopiladi.",
          },
        ],
      },
    ],
  },
];
