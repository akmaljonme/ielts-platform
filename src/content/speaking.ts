import type { ShadowingClip, SpeakingMock } from "./types";

// ============================================================
// Speaking — shadowing kliplari va to'liq speaking mock testlar.
// Barcha matnlar original. videoUrl keyinchalik aktyor kliplari bilan qo'shiladi.
// ============================================================

export const shadowingClips: ShadowingClip[] = [
  // ---------------- AMERICAN ----------------
  {
    id: "sh-us-morning",
    accent: "american",
    title: "My Morning Routine",
    speaker: "Namuna (AI ovoz)",
    level: "boshlang'ich",
    script: [
      "I'm not really a morning person, so I set two alarms every night.",
      "The first one goes off at six thirty, and I usually ignore it.",
      "By the second one, I'm up and heading straight to the kitchen for a glass of water and a cup of coffee.",
      "Then I check the weather on my phone and decide what to wear.",
      "If I've got a little extra time, I'll take my dog out for a quick walk around the block.",
      "It's a simple routine, but it actually helps me get my day started.",
    ],
    focus: [
      "\"water\", \"little\", \"started\" so'zlarida amerikancha flap T: ikki unli orasidagi t yumshoq \"d\"ga o'xshab talaffuz qilinadi — \"wader\", \"liddle\".",
      "Rhotic R: \"morning\", \"first\", \"wear\" so'zlarida r tovushi aniq eshitiladi, til uchi orqaga bukiladi.",
      "Bog'lanish (linking): \"set two alarms\" → \"set-two-alarms\", \"heading straight to\", \"take my dog out\" — undosh bilan tugagan so'z keyingi unliga ulanadi.",
      "\"I'm\", \"I'll\", \"It's\" kabi qisqartmalarni to'liq emas, tez va yengil ayting — bu tabiiy so'zlashuv uslubi.",
    ],
  },
  {
    id: "sh-us-motivation",
    accent: "american",
    title: "Small Steps Matter",
    speaker: "Namuna (AI ovoz)",
    level: "o'rta",
    script: [
      "A lot of people think success comes from one big moment, but that's rarely how it works.",
      "Most of the time, it's about the small things you do every single day.",
      "You read ten pages instead of zero, or you practice for twenty minutes even when you don't feel like it.",
      "None of that seems exciting at the time.",
      "But give it a few months, and you'll look back and barely recognize how far you've come.",
      "So don't wait for the perfect moment — just take the next small step.",
    ],
    focus: [
      "\"A lot of\" amerikancha talaffuzda \"a-lodda\"ga yaqin eshitiladi: flap T va \"of\" ning kuchsiz shakli /əv/ → /ə/.",
      "\"twenty\" so'zida n dan keyingi t ko'pincha tushib qoladi: \"twenny\". \"don't feel\" da esa t deyarli eshitilmaydi (glottal stop).",
      "Urg'u bilan ma'no beriladi: \"SMALL things\", \"EVERY single day\", \"TEN pages instead of ZERO\" — kontrast so'zlarini kuchliroq ayting.",
      "Oxirgi gapda ovoz pastga tushadi (falling intonation) — maslahat va qat'iy fikrni bildiradi.",
    ],
  },
  {
    id: "sh-us-story",
    accent: "american",
    title: "The Wrong Train",
    speaker: "Namuna (AI ovoz)",
    level: "yuqori",
    script: [
      "So, last fall I was supposed to meet a friend in Boston, and I was running a little late.",
      "I got to the station, saw a train that was just about to leave, and jumped on without really thinking about it.",
      "About twenty minutes later, I noticed that none of the stops sounded familiar.",
      "It turned out I was heading in the complete opposite direction.",
      "I ended up getting off at this tiny town I'd never heard of, and honestly, it was kind of beautiful.",
      "I missed lunch with my friend, but I found the best little bookstore I've ever been to.",
      "Now, whenever I get lost, I try to remember that it might lead somewhere better.",
    ],
    focus: [
      "\"supposed to\" → \"suppose-tuh\", \"going to\" kabi birikmalarda \"to\" kuchsiz /tə/ shaklida aytiladi.",
      "\"about it\", \"got to\", \"little\" — flap T: \"abou-dit\", \"go-da\", \"liddle\". Bu amerikancha nutqning eng yorqin belgisi.",
      "\"turned\", \"heard\", \"never\", \"better\" — R aniq talaffuz qilinadi; \"fall\" (kuz) so'zi ham amerikancha lug'atga xos.",
      "Hikoya ohangi: \"So,\" va \"Now,\" dan keyin qisqa pauza qiling; kutilmagan joylarda (\"complete opposite direction\") ovozni ko'taring.",
    ],
  },

  // ---------------- BRITISH ----------------
  {
    id: "sh-uk-weekend",
    accent: "british",
    title: "A Quiet Weekend",
    speaker: "Namuna (AI ovoz)",
    level: "boshlang'ich",
    script: [
      "At the weekend, I like to take things a bit slower.",
      "On Saturday morning, I usually go to the market and buy some fresh bread and flowers.",
      "In the afternoon, I might meet a friend for a cup of tea in the park, if the weather's nice.",
      "Sunday is my day for doing absolutely nothing.",
      "I read a book, watch a film, and have an early night before the start of another week.",
    ],
    focus: [
      "Non-rhotic R: \"market\", \"flowers\", \"park\", \"start\" so'zlarida r talaffuz qilinmaydi — \"maa-kit\", \"paak\", \"staat\".",
      "Uzun /ɑː/ tovushi: \"afternoon\", \"bath\", \"park\" — britancha talaffuzda \"a\" og'iz keng ochilib, cho'zib aytiladi.",
      "Aniq T: \"a bit\", \"take\", \"start\" — britancha standart talaffuzda t amerikancha kabi \"d\"ga aylanmaydi.",
      "Kuchsiz shakllar: \"a cup of tea\" → \"a cup-ə tea\", \"for a\" → /fər ə/ — kichik so'zlarni urg'usiz ayting.",
    ],
  },
  {
    id: "sh-uk-advice",
    accent: "british",
    title: "Learning a Language",
    speaker: "Namuna (AI ovoz)",
    level: "o'rta",
    script: [
      "When I started learning French, I was terrified of making mistakes.",
      "I'd rehearse every sentence in my head before I dared to say it out loud.",
      "The problem was that by the time I was ready, the conversation had already moved on.",
      "Eventually, a teacher told me that mistakes aren't a sign of failure; they're a sign of progress.",
      "After that, I stopped worrying and simply tried to communicate.",
      "My French is still far from perfect, but it's a great deal more natural than it used to be.",
    ],
    focus: [
      "Linking R: britancha nutqda so'z oxiridagi r odatda aytilmaydi (\"far from\", \"teacher told\"), lekin keyingi so'z unli bilan boshlansa paydo bo'ladi: \"they're a sign\" → \"they-ra sign\", \"after all\" → \"aaf-tə-rall\".",
      "\"aren't\", \"after\", \"far\" — britancha uzun /ɑː/ va oxirgi r ning tushib qolishi: \"aant\", \"aaf-tə\", \"faa\".",
      "\"mistakes aren't a sign of failure; they're a sign of progress\" — parallel tuzilma: ikkala \"sign\" ni ham bir xil ritmda, \"failure\" va \"progress\" ni urg'u bilan ayting.",
      "\"used to\" → /juːstə/ — bitta so'zdek, \"to\" kuchsiz shaklda.",
    ],
  },
  {
    id: "sh-uk-city",
    accent: "british",
    title: "Moving to London",
    speaker: "Namuna (AI ovoz)",
    level: "yuqori",
    script: [
      "I moved to London about four years ago, and I have to admit, the first few months were rather overwhelming.",
      "Everything seemed to happen at twice the speed I was used to, and the Underground felt like a maze.",
      "I remember standing on a crowded platform, wondering whether I'd made a terrible mistake.",
      "Gradually, though, I started to discover the quieter side of the city — little cafés, hidden gardens and neighbourhood markets.",
      "Nowadays, I can't imagine living anywhere else.",
      "It's taught me that the places that challenge us the most are often the ones that end up feeling like home.",
    ],
    focus: [
      "Non-rhotic R: \"four years\", \"rather\", \"Underground\", \"gardens\", \"markets\" — r faqat unli oldida eshitiladi: \"four_years\" da linking R paydo bo'ladi.",
      "\"rather\", \"can't\" — uzun /ɑː/: \"raa-thə\", \"kaant\". Amerikacha \"ræther\", \"kænt\" dan farq qiladi.",
      "Glottal stop: \"that the\", \"it's taught me\" — so'z oxiridagi t ba'zan tomoqda to'xtatiladi; lekin \"city\", \"little\" da aniq t aytiladi.",
      "Uzun gaplarda (\"Gradually, though, ...\") vergul joylarida qisqa pauza qilib, sanash ohangini ishlating: ko'tariluvchi — ko'tariluvchi — tushuvchi.",
    ],
  },
];

export const speakingMocks: SpeakingMock[] = [
  {
    id: "sm-1",
    title: "Speaking Mock 1",
    part1: [
      {
        topic: "Home and accommodation",
        questions: [
          "Do you live in a house or an apartment?",
          "What is your favourite room in your home? Why?",
          "Is there anything you would like to change about the place where you live?",
          "Do you think you will live in the same place in five years' time?",
        ],
      },
      {
        topic: "Music",
        questions: [
          "What kind of music do you enjoy listening to?",
          "Did you learn to play a musical instrument when you were a child?",
          "Do you prefer listening to music alone or with other people?",
        ],
      },
      {
        topic: "Mornings",
        questions: [
          "Are you a morning person?",
          "What do you usually do in the first hour after you wake up?",
          "Has your morning routine changed since you were younger?",
        ],
      },
    ],
    part2: {
      cue: "Describe a skill you learned that took you a long time to master.",
      points: [
        "what the skill is",
        "when and how you started learning it",
        "what difficulties you faced",
        "and explain how you felt when you finally mastered it.",
      ],
      followUp: "Do you still use this skill regularly?",
    },
    part3: {
      topic: "Learning skills",
      questions: [
        "What skills do you think young people need most in today's world?",
        "Is it better to learn a practical skill from a teacher or by teaching yourself online?",
        "Why do some people give up on learning new skills so quickly?",
        "Do you think schools focus too much on academic subjects and not enough on practical skills?",
        "How might the skills people need for work change over the next twenty years?",
      ],
    },
  },
  {
    id: "sm-2",
    title: "Speaking Mock 2",
    part1: [
      {
        topic: "Work or studies",
        questions: [
          "Do you work or are you a student?",
          "What do you like most about your job or your studies?",
          "Is there anything you find difficult about it?",
          "What would you like to do in the future?",
        ],
      },
      {
        topic: "Weather",
        questions: [
          "What is the weather usually like in your hometown?",
          "What is your favourite season of the year?",
          "Does the weather ever affect your mood?",
          "Do you check the weather forecast every day?",
        ],
      },
    ],
    part2: {
      cue: "Describe a place in your country that you would recommend to a visitor.",
      points: [
        "where it is",
        "what a visitor can see and do there",
        "the best time of year to go",
        "and explain why you would recommend this place.",
      ],
      followUp: "Have you been there many times yourself?",
    },
    part3: {
      topic: "Tourism",
      questions: [
        "Why do you think people enjoy travelling to other countries?",
        "What are the positive effects of tourism on a local community?",
        "Can tourism ever cause problems for the places that people visit?",
        "Should historical sites charge foreign tourists more than local people?",
        "How do you think the way people travel will change in the future?",
        "Is it still important to visit a place in person now that we can see it online?",
      ],
    },
  },
  {
    id: "sm-3",
    title: "Speaking Mock 3",
    part1: [
      {
        topic: "Friends",
        questions: [
          "How often do you spend time with your friends?",
          "What do you and your friends usually do together?",
          "Is it easy for you to make new friends?",
        ],
      },
      {
        topic: "Food and cooking",
        questions: [
          "What is your favourite dish?",
          "Do you enjoy cooking? Why or why not?",
          "Did you eat the same kinds of food when you were a child?",
          "Do you prefer eating at home or in restaurants?",
        ],
      },
      {
        topic: "Mobile phones",
        questions: [
          "How much time do you spend on your phone each day?",
          "What do you mainly use your phone for?",
          "Could you live without your phone for a week?",
        ],
      },
    ],
    part2: {
      cue: "Describe a time when you helped someone in your family or community.",
      points: [
        "who you helped",
        "what the situation was",
        "what you did to help",
        "and explain how you felt about helping this person.",
      ],
      followUp: "Did the person thank you in any special way?",
    },
    part3: {
      topic: "Helping others",
      questions: [
        "Why do some people volunteer their time to help others without being paid?",
        "Do you think people today are more or less helpful to their neighbours than in the past?",
        "Should schools require students to do community service?",
        "Who should be mainly responsible for helping elderly people: their families or the government?",
        "How can technology be used to help people in need?",
      ],
    },
  },
];
