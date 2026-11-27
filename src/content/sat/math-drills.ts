import type { SatDrill } from "./types";

// Digital SAT Math — ko'nikma bo'yicha mashqlar (8 ta mashq × 5 savol).
// Barcha savollar original; javoblar alohida skript bilan qayta hisoblab tekshirilgan.

export const mathDrills: SatDrill[] = [
  // ------------------------------------------------------------
  // 1. Linear Equations
  // ------------------------------------------------------------
  {
    id: "sd-m-linear",
    section: "math",
    domain: "algebra",
    skill: "linear-equations",
    title: "Linear Equations",
    titleUz: "Chiziqli tenglamalar",
    strategy: [
      "Avval qavslarni oching va o'xshash hadlarni jamlang, shundan keyingina $x$ ni bir tomonga o'tkazing.",
      "Kasrli tenglamada ikkala tomonni umumiy maxrajga ko'paytiring: $\\frac{a}{b} = \\frac{c}{d}$ bo'lsa, $ad = bc$.",
      "Hadni tenglamaning boshqa tomoniga o'tkazganda ishorasi o'zgaradi; manfiy sonni qavsga ko'paytirganda har bir hadning ishorasini tekshiring.",
      "Matnli masalada o'zgarmas to'lov va birlik narxini ajrating: $\\text{jami} = \\text{boshlang'ich} + \\text{narx} \\cdot x$.",
      "$ax + b = cx + d$ ko'rinishida: $a = c$ va $b \\ne d$ bo'lsa yechim yo'q; $a = c$ va $b = d$ bo'lsa cheksiz ko'p yechim bor.",
      "Topilgan javobni dastlabki tenglamaga qo'yib tekshiring — bu 10 soniya oladi, lekin xatoni ushlaydi.",
    ],
    questions: [
      {
        id: "sd-m-linear-q1",
        section: "math",
        domain: "algebra",
        skill: "linear-equations",
        difficulty: 1,
        prompt: "If $4x - 9 = 23$, what is the value of $x$?",
        kind: "choice",
        options: [
          { value: "A", label: "$\\frac{7}{2}$" },
          { value: "B", label: "$8$" },
          { value: "C", label: "$14$" },
          { value: "D", label: "$32$" },
        ],
        answer: ["B"],
        explanation:
          "Ikkala tomonga $9$ ni qo'shamiz: $4x = 32$. Keyin $4$ ga bo'lamiz: $x = 8$. A varianti $9$ ni qo'shish o'rniga ayirib yuborish xatosidan chiqadi ($4x = 14$), D varianti esa $4$ ga bo'lishni unutganda hosil bo'ladi.",
      },
      {
        id: "sd-m-linear-q2",
        section: "math",
        domain: "algebra",
        skill: "linear-equations",
        difficulty: 1,
        prompt:
          "A plumber charges a fixed visit fee of $45$ dollars plus $30$ dollars for each hour of work. If the total bill for one job was $165$ dollars, how many hours did the plumber work?",
        kind: "choice",
        options: [
          { value: "A", label: "$7$" },
          { value: "B", label: "$5.5$" },
          { value: "C", label: "$2.2$" },
          { value: "D", label: "$4$" },
        ],
        answer: ["D"],
        explanation:
          "Tenglama tuzamiz: $45 + 30h = 165$. Bundan $30h = 120$ va $h = 4$. B varianti o'zgarmas to'lovni ayirmasdan $165 \\div 30$ ni hisoblash xatosidan, A varianti esa $45$ ni ayirish o'rniga qo'shishdan ($210 \\div 30$) kelib chiqadi.",
      },
      {
        id: "sd-m-linear-q3",
        section: "math",
        domain: "algebra",
        skill: "linear-equations",
        difficulty: 2,
        prompt: "What value of $x$ satisfies the equation $\\frac{2x + 1}{3} = \\frac{x - 4}{2}$?",
        kind: "choice",
        options: [
          { value: "A", label: "$-14$" },
          { value: "B", label: "$-13$" },
          { value: "C", label: "$-5$" },
          { value: "D", label: "$14$" },
        ],
        answer: ["A"],
        explanation:
          "Ayqash ko'paytiramiz: $2(2x + 1) = 3(x - 4)$, ya'ni $4x + 2 = 3x - 12$. Bundan $x = -14$. C varianti maxrajlarni e'tiborsiz qoldirib, $2x + 1 = x - 4$ deb yechish xatosidan chiqadi; B varianti $2$ ni qavs ichidagi $1$ ga ko'paytirmaslikdan hosil bo'ladi.",
      },
      {
        id: "sd-m-linear-q4",
        section: "math",
        domain: "algebra",
        skill: "linear-equations",
        difficulty: 2,
        prompt: "If $3(2x - 5) - 4x = 7x - 22$, what is the value of $x$?",
        kind: "text",
        answer: ["7/5", "1.4"],
        explanation:
          "Qavsni ochamiz: $6x - 15 - 4x = 7x - 22$, ya'ni $2x - 15 = 7x - 22$. $x$ larni o'ngga, sonlarni chapga o'tkazamiz: $7 = 5x$, demak $x = \\frac{7}{5} = 1.4$. Tipik xato — $3$ ni faqat $2x$ ga ko'paytirib, $-5$ ni ko'paytirmaslik; unda noto'g'ri $x = \\frac{17}{5}$ chiqadi.",
      },
      {
        id: "sd-m-linear-q5",
        section: "math",
        domain: "algebra",
        skill: "linear-equations",
        difficulty: 3,
        prompt:
          "In the equation $2(kx - 3) = 14x + 5$, $k$ is a constant. If the equation has no solution, what is the value of $k$?",
        kind: "choice",
        options: [
          { value: "A", label: "$\\frac{7}{2}$" },
          { value: "B", label: "$14$" },
          { value: "C", label: "$7$" },
          { value: "D", label: "$28$" },
        ],
        answer: ["C"],
        explanation:
          "Qavsni ochamiz: $2kx - 6 = 14x + 5$. Yechim bo'lmasligi uchun $x$ oldidagi koeffitsiyentlar teng, ozod hadlar esa har xil bo'lishi kerak: $2k = 14$, ya'ni $k = 7$ (bunda $-6 \\ne 5$). B varianti $2$ ni qavsga ko'paytirmasdan $k = 14$ deb olish xatosidan chiqadi.",
      },
    ],
  },

  // ------------------------------------------------------------
  // 2. Linear Functions
  // ------------------------------------------------------------
  {
    id: "sd-m-functions",
    section: "math",
    domain: "algebra",
    skill: "linear-functions",
    title: "Linear Functions",
    titleUz: "Chiziqli funksiyalar",
    strategy: [
      "Chiziqli funksiya $f(x) = mx + b$ ko'rinishida: $m$ — og'ish (o'zgarish tezligi), $b$ — $x = 0$ dagi qiymat.",
      "Ikki nuqta berilsa, og'ishni $m = \\frac{y_2 - y_1}{x_2 - x_1}$ formulasi bilan toping; ayirish tartibi suratda va maxrajda bir xil bo'lsin.",
      "Jadvalda $x$ bir xil qadam bilan o'sganda $f(x)$ ham bir xil songa o'zgarsa, funksiya chiziqli; og'ish — shu ikki o'zgarishning nisbati.",
      "Parallel to'g'ri chiziqlarning og'ishlari teng, perpendikulyarlarniki esa $m_1 \\cdot m_2 = -1$ shartni qanoatlantiradi.",
      "$x$-kesishmani topish uchun $y = 0$, $y$-kesishmani topish uchun $x = 0$ qo'ying — ikkalasini adashtirmang.",
      "Variantlarda tenglamalar berilgan bo'lsa, berilgan nuqtalarni har biriga qo'yib tekshirish eng tez yo'l.",
    ],
    questions: [
      {
        id: "sd-m-functions-q1",
        section: "math",
        domain: "algebra",
        skill: "linear-functions",
        difficulty: 1,
        prompt: "The function $f$ is defined by $f(x) = 3x - 7$. What is the value of $f(4)$?",
        kind: "choice",
        options: [
          { value: "A", label: "$-9$" },
          { value: "B", label: "$0$" },
          { value: "C", label: "$5$" },
          { value: "D", label: "$19$" },
        ],
        answer: ["C"],
        explanation:
          "$x$ o'rniga $4$ ni qo'yamiz: $f(4) = 3 \\cdot 4 - 7 = 12 - 7 = 5$. B varianti ko'paytirish o'rniga qo'shish ($3 + 4 - 7$) xatosidan, D varianti esa $7$ ni ayirish o'rniga qo'shishdan chiqadi.",
      },
      {
        id: "sd-m-functions-q2",
        section: "math",
        domain: "algebra",
        skill: "linear-functions",
        difficulty: 1,
        table: {
          headers: ["$x$", "$f(x)$"],
          rows: [
            ["$0$", "$5$"],
            ["$2$", "$11$"],
            ["$4$", "$17$"],
            ["$6$", "$23$"],
          ],
        },
        prompt:
          "The table shows four values of $x$ and their corresponding values of $f(x)$ for the linear function $f$. Which equation defines $f$?",
        kind: "choice",
        options: [
          { value: "A", label: "$f(x) = 3x + 5$" },
          { value: "B", label: "$f(x) = 6x + 5$" },
          { value: "C", label: "$f(x) = 3x + 11$" },
          { value: "D", label: "$f(x) = 5x + 3$" },
        ],
        answer: ["A"],
        explanation:
          "$x$ har safar $2$ ga oshganda $f(x)$ $6$ ga oshadi, demak og'ish $m = \\frac{6}{2} = 3$. $x = 0$ da $f(x) = 5$, ya'ni $b = 5$ va $f(x) = 3x + 5$. B varianti $f(x)$ ning o'zgarishini ($6$) $x$ ning qadamiga bo'lmasdan og'ish deb olish xatosidan chiqadi.",
      },
      {
        id: "sd-m-functions-q3",
        section: "math",
        domain: "algebra",
        skill: "linear-functions",
        difficulty: 2,
        prompt:
          "In the $xy$-plane, a line passes through the points $(-2, 7)$ and $(4, -5)$. Which of the following is an equation of this line?",
        kind: "choice",
        options: [
          { value: "A", label: "$y = 2x + 11$" },
          { value: "B", label: "$y = -\\frac{1}{2}x + 6$" },
          { value: "C", label: "$y = -2x + 11$" },
          { value: "D", label: "$y = -2x + 3$" },
        ],
        answer: ["D"],
        explanation:
          "Og'ish: $m = \\frac{-5 - 7}{4 - (-2)} = \\frac{-12}{6} = -2$. $(-2, 7)$ nuqtani qo'yamiz: $7 = -2(-2) + b$, bundan $b = 3$ va $y = -2x + 3$. C varianti $-2 \\cdot (-2)$ ni $-4$ deb hisoblash (ishora xatosi) natijasida $b = 11$ chiqqanda hosil bo'ladi; B variantida og'ish teskari kasr qilib olingan.",
      },
      {
        id: "sd-m-functions-q4",
        section: "math",
        domain: "algebra",
        skill: "linear-functions",
        difficulty: 2,
        prompt: "For the linear function $g$, $g(2) = 9$ and $g(6) = 15$. What is the value of $g(7)$?",
        kind: "text",
        answer: ["33/2", "16.5"],
        explanation:
          "Og'ish: $m = \\frac{15 - 9}{6 - 2} = \\frac{3}{2}$. $x = 6$ dan $x = 7$ gacha yana bir qadam: $g(7) = 15 + \\frac{3}{2} = \\frac{33}{2} = 16.5$. Tipik xato — og'ishni $6$ deb olish ($4$ ga bo'lishni unutish); unda noto'g'ri $21$ chiqadi.",
      },
      {
        id: "sd-m-functions-q5",
        section: "math",
        domain: "algebra",
        skill: "linear-functions",
        difficulty: 3,
        prompt:
          "In the $xy$-plane, line $p$ is perpendicular to the line with equation $3x - 4y = 8$ and passes through the point $(6, -4)$. What is the $x$-coordinate of the $x$-intercept of line $p$?",
        kind: "choice",
        options: [
          { value: "A", label: "$9$" },
          { value: "B", label: "$3$" },
          { value: "C", label: "$4$" },
          { value: "D", label: "$\\frac{34}{3}$" },
        ],
        answer: ["B"],
        explanation:
          "Berilgan chiziq: $y = \\frac{3}{4}x - 2$, og'ishi $\\frac{3}{4}$. Perpendikulyar chiziqning og'ishi $-\\frac{4}{3}$, tenglamasi $y + 4 = -\\frac{4}{3}(x - 6)$, ya'ni $y = -\\frac{4}{3}x + 4$. $y = 0$ qo'ysak $x = 3$. C varianti $x$-kesishma o'rniga $y$-kesishmani ($4$) olish xatosi; D varianti perpendikulyar o'rniga parallel og'ish $\\frac{3}{4}$ ishlatilganda chiqadi.",
      },
    ],
  },

  // ------------------------------------------------------------
  // 3. Systems of Equations
  // ------------------------------------------------------------
  {
    id: "sd-m-systems",
    section: "math",
    domain: "algebra",
    skill: "systems",
    title: "Systems of Equations",
    titleUz: "Tenglamalar sistemasi",
    strategy: [
      "Bir o'zgaruvchi ifodalangan bo'lsa ($y = 2x$ kabi) o'rniga qo'yish usulini, koeffitsiyentlar qarama-qarshi bo'lsa qo'shish usulini tanlang.",
      "Savol aynan nimani so'rayotganini qayta o'qing: $x$ ni, $y$ ni yoki $x + y$ ni. Ko'p xato javoblar — ikkinchi o'zgaruvchining qiymati.",
      "Matnli masalada ikkita tenglama tuzing: biri sonlar yig'indisi uchun, ikkinchisi pul yoki og'irlik yig'indisi uchun.",
      "$a_1x + b_1y = c_1$ va $a_2x + b_2y = c_2$ sistemasi: $\\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2}$ bo'lsa cheksiz ko'p yechim; $\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\ne \\frac{c_1}{c_2}$ bo'lsa yechim yo'q.",
      "Topilgan juftlikni IKKALA tenglamaga ham qo'yib tekshiring — faqat bittasini qanoatlantiradigan variantlar tuzoq bo'ladi.",
    ],
    questions: [
      {
        id: "sd-m-systems-q1",
        section: "math",
        domain: "algebra",
        skill: "systems",
        difficulty: 1,
        prompt:
          "$x + y = 12$\n\n$x - y = 4$\n\nThe solution to the given system of equations is $(x, y)$. What is the value of $x$?",
        kind: "choice",
        options: [
          { value: "A", label: "$2$" },
          { value: "B", label: "$4$" },
          { value: "C", label: "$6$" },
          { value: "D", label: "$8$" },
        ],
        answer: ["D"],
        explanation:
          "Ikki tenglamani qo'shamiz: $2x = 16$, demak $x = 8$. Tekshiruv: $y = 12 - 8 = 4$ va $8 - 4 = 4$. B varianti $x$ o'rniga $y$ ning qiymatini belgilash xatosidan chiqadi.",
      },
      {
        id: "sd-m-systems-q2",
        section: "math",
        domain: "algebra",
        skill: "systems",
        difficulty: 1,
        prompt:
          "$y = 2x$\n\n$3x + y = 20$\n\nWhich ordered pair $(x, y)$ is the solution to the given system of equations?",
        kind: "choice",
        options: [
          { value: "A", label: "$(8, 4)$" },
          { value: "B", label: "$(4, 8)$" },
          { value: "C", label: "$(5, 10)$" },
          { value: "D", label: "$(4, 2)$" },
        ],
        answer: ["B"],
        explanation:
          "Ikkinchi tenglamaga $y = 2x$ ni qo'yamiz: $3x + 2x = 20$, ya'ni $5x = 20$ va $x = 4$. Unda $y = 2 \\cdot 4 = 8$, javob $(4, 8)$. A variantida koordinatalar o'rni almashib qolgan; C varianti birinchi tenglamani qanoatlantiradi, lekin ikkinchisini emas ($15 + 10 = 25$).",
      },
      {
        id: "sd-m-systems-q3",
        section: "math",
        domain: "algebra",
        skill: "systems",
        difficulty: 2,
        prompt:
          "A museum sold a total of $60$ tickets one morning. Adult tickets cost $9$ dollars each and child tickets cost $5$ dollars each. If the total ticket revenue that morning was $412$ dollars, how many adult tickets were sold?",
        kind: "choice",
        options: [
          { value: "A", label: "$28$" },
          { value: "B", label: "$30$" },
          { value: "C", label: "$32$" },
          { value: "D", label: "$46$" },
        ],
        answer: ["A"],
        explanation:
          "Kattalar chiptasi $a$ ta bo'lsin, bolalarniki $60 - a$ ta. Tenglama: $9a + 5(60 - a) = 412$, ya'ni $4a + 300 = 412$ va $a = 28$. C varianti ($32$) — bolalar chiptalari soni, ya'ni noto'g'ri o'zgaruvchi belgilangan.",
      },
      {
        id: "sd-m-systems-q4",
        section: "math",
        domain: "algebra",
        skill: "systems",
        difficulty: 2,
        prompt:
          "$3x + 2y = 17$\n\n$5x - 2y = 7$\n\nIf $(x, y)$ is the solution to the given system of equations, what is the value of $x + y$?",
        kind: "choice",
        options: [
          { value: "A", label: "$1$" },
          { value: "B", label: "$3$" },
          { value: "C", label: "$7$" },
          { value: "D", label: "$12$" },
        ],
        answer: ["C"],
        explanation:
          "Tenglamalarni qo'shsak $y$ yo'qoladi: $8x = 24$, $x = 3$. Birinchi tenglamadan $9 + 2y = 17$, $y = 4$. Demak $x + y = 7$. B varianti faqat $x$ ni topib to'xtash xatosidan, D varianti esa yig'indi o'rniga ko'paytma $xy$ ni hisoblashdan chiqadi.",
      },
      {
        id: "sd-m-systems-q5",
        section: "math",
        domain: "algebra",
        skill: "systems",
        difficulty: 3,
        prompt:
          "$6x - ky = 10$\n\n$9x - 12y = 15$\n\nIn the given system of equations, $k$ is a constant. If the system has infinitely many solutions, what is the value of $k$?",
        kind: "text",
        answer: ["8"],
        explanation:
          "Cheksiz ko'p yechim bo'lishi uchun barcha koeffitsiyentlar proporsional bo'lishi kerak: $\\frac{6}{9} = \\frac{k}{12} = \\frac{10}{15}$. $\\frac{6}{9} = \\frac{2}{3}$ va $\\frac{10}{15} = \\frac{2}{3}$, demak $k = 12 \\cdot \\frac{2}{3} = 8$. Tipik xato — nisbatni teskari olib, $k = 12 \\cdot \\frac{3}{2} = 18$ deb hisoblash.",
      },
    ],
  },

  // ------------------------------------------------------------
  // 4. Quadratic Equations
  // ------------------------------------------------------------
  {
    id: "sd-m-quadratics",
    section: "math",
    domain: "advanced-math",
    skill: "quadratics",
    title: "Quadratic Equations",
    titleUz: "Kvadrat tenglamalar",
    strategy: [
      "Avval tenglamani $ax^2 + bx + c = 0$ ko'rinishiga keltiring — hamma hadlar bir tomonda bo'lsin.",
      "Ko'paytuvchilarga ajrating: $x^2 + bx + c = (x + p)(x + q)$, bunda $p + q = b$ va $pq = c$. Ildizlar ishorasi $p$, $q$ ga qarama-qarshi.",
      "Ajralmasa, formuladan foydalaning: $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.",
      "Diskriminant $D = b^2 - 4ac$: $D > 0$ — ikkita, $D = 0$ — bitta, $D < 0$ — haqiqiy yechim yo'q.",
      "Ildizlar yig'indisi $-\\frac{b}{a}$, ko'paytmasi $\\frac{c}{a}$ — ildizlarni topmasdan ham javob berish mumkin.",
      "Parabola uchi $x = -\\frac{b}{2a}$ da; eng katta yoki eng kichik qiymatni topish uchun shu $x$ ni funksiyaga qo'ying.",
    ],
    questions: [
      {
        id: "sd-m-quadratics-q1",
        section: "math",
        domain: "advanced-math",
        skill: "quadratics",
        difficulty: 1,
        prompt: "What are the solutions to the equation $x^2 - 7x + 10 = 0$?",
        kind: "choice",
        options: [
          { value: "A", label: "$x = -2$ and $x = -5$" },
          { value: "B", label: "$x = 2$ and $x = 5$" },
          { value: "C", label: "$x = 1$ and $x = 10$" },
          { value: "D", label: "$x = -10$ and $x = 3$" },
        ],
        answer: ["B"],
        explanation:
          "Ko'paytmasi $10$, yig'indisi $-7$ bo'lgan sonlar: $-2$ va $-5$. Demak $(x - 2)(x - 5) = 0$ va $x = 2$ yoki $x = 5$. A varianti ko'paytuvchilardagi sonlarni ishorasini o'zgartirmasdan ildiz deb olish xatosidan chiqadi.",
      },
      {
        id: "sd-m-quadratics-q2",
        section: "math",
        domain: "advanced-math",
        skill: "quadratics",
        difficulty: 1,
        prompt: "What is the positive solution to the equation $x^2 = 5x + 24$?",
        kind: "text",
        answer: ["8"],
        explanation:
          "Hamma hadni chapga o'tkazamiz: $x^2 - 5x - 24 = 0$. Ko'paytuvchilarga ajratamiz: $(x - 8)(x + 3) = 0$, ildizlar $x = 8$ va $x = -3$. Musbat yechim — $8$. Tipik xato — ishoralarni adashtirib $(x + 8)(x - 3)$ deb ajratish va $3$ deb javob berish.",
      },
      {
        id: "sd-m-quadratics-q3",
        section: "math",
        domain: "advanced-math",
        skill: "quadratics",
        difficulty: 2,
        prompt: "What is the sum of the solutions to the equation $2x^2 - 12x + 7 = 0$?",
        kind: "choice",
        options: [
          { value: "A", label: "$-6$" },
          { value: "B", label: "$\\frac{7}{2}$" },
          { value: "C", label: "$6$" },
          { value: "D", label: "$12$" },
        ],
        answer: ["C"],
        explanation:
          "Ildizlar yig'indisi $-\\frac{b}{a}$ ga teng: $-\\frac{-12}{2} = 6$. Diskriminant $144 - 56 = 88 > 0$, ya'ni ikkita haqiqiy ildiz bor. B varianti ($\\frac{7}{2}$) — ildizlar ko'paytmasi $\\frac{c}{a}$; D varianti $a = 2$ ga bo'lishni unutish xatosidan chiqadi.",
      },
      {
        id: "sd-m-quadratics-q4",
        section: "math",
        domain: "advanced-math",
        skill: "quadratics",
        difficulty: 2,
        prompt: "The function $f$ is defined by $f(x) = -2x^2 + 16x - 5$. What is the maximum value of $f$?",
        kind: "choice",
        options: [
          { value: "A", label: "$27$" },
          { value: "B", label: "$4$" },
          { value: "C", label: "$-5$" },
          { value: "D", label: "$91$" },
        ],
        answer: ["A"],
        explanation:
          "Parabola uchi $x = -\\frac{b}{2a} = -\\frac{16}{2 \\cdot (-2)} = 4$ da. Qiymati: $f(4) = -2 \\cdot 16 + 64 - 5 = 27$. B varianti ($4$) — uchning $x$-koordinatasi, funksiyaning qiymati emas; D varianti $-2 \\cdot 16$ ni $+32$ deb hisoblashdan chiqadi.",
      },
      {
        id: "sd-m-quadratics-q5",
        section: "math",
        domain: "advanced-math",
        skill: "quadratics",
        difficulty: 3,
        prompt:
          "In the $xy$-plane, the graphs of $y = x^2 - 4x + 7$ and $y = 2x + c$ intersect at exactly one point, where $c$ is a constant. What is the value of $c$?",
        kind: "choice",
        options: [
          { value: "A", label: "$7$" },
          { value: "B", label: "$2$" },
          { value: "C", label: "$-9$" },
          { value: "D", label: "$-2$" },
        ],
        answer: ["D"],
        explanation:
          "Tenglashtiramiz: $x^2 - 4x + 7 = 2x + c$, ya'ni $x^2 - 6x + (7 - c) = 0$. Bitta kesishish nuqtasi uchun $D = 0$: $36 - 4(7 - c) = 0$, bundan $7 - c = 9$ va $c = -2$. B varianti oxirgi qadamdagi ishora xatosidan ($c = 9 - 7$) chiqadi.",
      },
    ],
  },

  // ------------------------------------------------------------
  // 5. Exponential Functions
  // ------------------------------------------------------------
  {
    id: "sd-m-exponentials",
    section: "math",
    domain: "advanced-math",
    skill: "exponentials",
    title: "Exponential Functions",
    titleUz: "Ko'rsatkichli funksiyalar",
    strategy: [
      "Umumiy ko'rinish: $f(x) = a \\cdot b^x$, bunda $a$ — boshlang'ich qiymat ($x = 0$ da), $b$ — har qadamdagi ko'paytuvchi.",
      "Foizli o'sish: $b = 1 + \\frac{r}{100}$; foizli kamayish: $b = 1 - \\frac{r}{100}$. Masalan, $15\\%$ kamayish — $0.85$ ga ko'paytirish.",
      "Avval daraja hisoblanadi, keyin ko'paytiriladi: $3 \\cdot 2^4 = 3 \\cdot 16$, lekin $6^4$ emas.",
      "\"Har $k$ yilda ikki baravar\" degani ko'rsatkich $\\frac{t}{k}$ ekanini bildiradi: $P = P_0 \\cdot 2^{t/k}$.",
      "Ko'rsatkichli tenglamada ikkala tomonni bir xil asosga keltiring: $9 = 3^2$, $27 = 3^3$, $8 = 2^3$; so'ng ko'rsatkichlarni tenglang.",
      "Foizli o'zgarish chiziqli emas: ikki yil $15\\%$ dan kamayish $30\\%$ kamayishga teng emas.",
    ],
    questions: [
      {
        id: "sd-m-exponentials-q1",
        section: "math",
        domain: "advanced-math",
        skill: "exponentials",
        difficulty: 1,
        prompt: "The function $f$ is defined by $f(x) = 3 \\cdot 2^x$. What is the value of $f(4)$?",
        kind: "choice",
        options: [
          { value: "A", label: "$48$" },
          { value: "B", label: "$24$" },
          { value: "C", label: "$19$" },
          { value: "D", label: "$1296$" },
        ],
        answer: ["A"],
        explanation:
          "Avval darajani hisoblaymiz: $2^4 = 16$. Keyin ko'paytiramiz: $3 \\cdot 16 = 48$. D varianti avval $3 \\cdot 2 = 6$ ni topib, keyin $6^4$ ni hisoblash xatosidan chiqadi; B variantida daraja o'rniga ko'paytirish ($3 \\cdot 2 \\cdot 4$) bajarilgan.",
      },
      {
        id: "sd-m-exponentials-q2",
        section: "math",
        domain: "advanced-math",
        skill: "exponentials",
        difficulty: 1,
        prompt:
          "A bacteria culture starts with $500$ cells, and the number of cells doubles every $6$ hours. Which function gives the number of cells, $P(t)$, in the culture $t$ hours after it starts?",
        kind: "choice",
        options: [
          { value: "A", label: "$P(t) = 500(2)^{6t}$" },
          { value: "B", label: "$P(t) = 500(6)^{\\frac{t}{2}}$" },
          { value: "C", label: "$P(t) = 500(2)^{\\frac{t}{6}}$" },
          { value: "D", label: "$P(t) = 500\\left(1 + \\frac{t}{6}\\right)$" },
        ],
        answer: ["C"],
        explanation:
          "Boshlang'ich qiymat $500$, ko'paytuvchi $2$, va $t$ soat ichida $\\frac{t}{6}$ marta ikkilanish bo'ladi, demak $P(t) = 500(2)^{\\frac{t}{6}}$. Tekshiruv: $P(6) = 1000$, $P(12) = 2000$. A variantida ko'rsatkich $6t$ — bu har soatda $6$ marta ikkilanishni bildiradi; D varianti chiziqli model bo'lib, $P(12) = 1500$ beradi.",
      },
      {
        id: "sd-m-exponentials-q3",
        section: "math",
        domain: "advanced-math",
        skill: "exponentials",
        difficulty: 2,
        prompt:
          "A car is purchased for $24{,}000$ dollars, and its value decreases by 15% each year. What is the value of the car, in dollars, $2$ years after it is purchased?",
        kind: "choice",
        options: [
          { value: "A", label: "$16{,}800$" },
          { value: "B", label: "$17{,}340$" },
          { value: "C", label: "$20{,}400$" },
          { value: "D", label: "$31{,}740$" },
        ],
        answer: ["B"],
        explanation:
          "Har yili qiymat $0.85$ ga ko'payadi: $24{,}000 \\cdot 0.85^2 = 24{,}000 \\cdot 0.7225 = 17{,}340$. A varianti ikki yilni birdaniga $30\\%$ kamayish deb hisoblash xatosidan ($24{,}000 \\cdot 0.70$) chiqadi; C varianti faqat bir yildan keyingi qiymat.",
      },
      {
        id: "sd-m-exponentials-q4",
        section: "math",
        domain: "advanced-math",
        skill: "exponentials",
        difficulty: 2,
        prompt: "If $9^x = 27^3$, what is the value of $x$?",
        kind: "text",
        answer: ["9/2", "4.5"],
        explanation:
          "Ikkala tomonni $3$ asosga keltiramiz: $9^x = (3^2)^x = 3^{2x}$ va $27^3 = (3^3)^3 = 3^9$. Ko'rsatkichlarni tenglaymiz: $2x = 9$, demak $x = \\frac{9}{2} = 4.5$. Tipik xato — asoslarni $27 \\div 9 = 3$ deb bo'lib, $x = 9$ deb javob berish.",
      },
      {
        id: "sd-m-exponentials-q5",
        section: "math",
        domain: "advanced-math",
        skill: "exponentials",
        difficulty: 3,
        prompt:
          "The function $f$ is defined by $f(x) = a \\cdot b^x$, where $a$ and $b$ are positive constants. If $f(1) = 12$ and $f(3) = 108$, what is the value of $f(0)$?",
        kind: "choice",
        options: [
          { value: "A", label: "$-36$" },
          { value: "B", label: "$3$" },
          { value: "C", label: "$36$" },
          { value: "D", label: "$4$" },
        ],
        answer: ["D"],
        explanation:
          "Bo'lamiz: $\\frac{f(3)}{f(1)} = b^2 = \\frac{108}{12} = 9$, $b > 0$ bo'lgani uchun $b = 3$. Unda $ab = 12$ dan $a = 4$, va $f(0) = a = 4$. A varianti funksiyani chiziqli deb olish xatosidan chiqadi (og'ish $48$, $12 - 48 = -36$); B varianti $a$ o'rniga $b$ ni belgilashdan.",
      },
    ],
  },

  // ------------------------------------------------------------
  // 6. Ratios, Rates, and Percentages
  // ------------------------------------------------------------
  {
    id: "sd-m-percent",
    section: "math",
    domain: "data-analysis",
    skill: "ratios-rates-percent",
    title: "Ratios, Rates, and Percentages",
    titleUz: "Nisbat, tezlik va foiz",
    strategy: [
      "Foizni o'nli kasrga aylantiring: $p\\%$ of $N$ $= \\frac{p}{100} \\cdot N$.",
      "Foizli o'zgarish: $\\frac{\\text{yangi} - \\text{eski}}{\\text{eski}} \\cdot 100\\%$ — maxrajda har doim ESKI (boshlang'ich) qiymat turadi.",
      "Ketma-ket foizlar ko'paytiriladi, qo'shilmaydi: $20\\%$ chegirma va $5\\%$ soliq — $0.80 \\cdot 1.05$.",
      "Nisbat masalasida proporsiya tuzing va birliklarni bir xil tartibda yozing: $\\frac{5}{2} = \\frac{15}{x}$.",
      "Birlik almashtirishda birliklar qisqarishini yozib boring: $\\frac{\\text{km}}{\\text{soat}} \\cdot \\frac{1000\\ \\text{m}}{1\\ \\text{km}} \\cdot \\frac{1\\ \\text{soat}}{3600\\ \\text{s}}$.",
      "Boshlang'ich qiymatni topish kerak bo'lsa, ko'paytuvchiga BO'LING: $\\text{eski} = \\frac{\\text{yangi}}{\\text{ko'paytuvchi}}$.",
    ],
    questions: [
      {
        id: "sd-m-percent-q1",
        section: "math",
        domain: "data-analysis",
        skill: "ratios-rates-percent",
        difficulty: 1,
        prompt: "What is 35% of $240$?",
        kind: "choice",
        options: [
          { value: "A", label: "$8.4$" },
          { value: "B", label: "$72$" },
          { value: "C", label: "$84$" },
          { value: "D", label: "$156$" },
        ],
        answer: ["C"],
        explanation:
          "$35\\% = 0.35$, shuning uchun $0.35 \\cdot 240 = 84$. A varianti foizni $0.035$ deb yozish (vergulni bir xona ortiqcha surish) xatosidan chiqadi; D varianti — qolgan $65\\%$ qism ($240 - 84$).",
      },
      {
        id: "sd-m-percent-q2",
        section: "math",
        domain: "data-analysis",
        skill: "ratios-rates-percent",
        difficulty: 1,
        prompt:
          "A bread recipe uses flour and sugar in a ratio of $5$ to $2$ by volume. If a baker uses $15$ cups of flour, how many cups of sugar are needed?",
        kind: "choice",
        options: [
          { value: "A", label: "$3$" },
          { value: "B", label: "$6$" },
          { value: "C", label: "$12$" },
          { value: "D", label: "$37.5$" },
        ],
        answer: ["B"],
        explanation:
          "Proporsiya: $\\frac{5}{2} = \\frac{15}{s}$, bundan $5s = 30$ va $s = 6$. D varianti nisbatni teskari qo'yish xatosidan ($15 \\cdot \\frac{5}{2}$) chiqadi; A varianti faqat $15 \\div 5 = 3$ ni topib, $2$ ga ko'paytirishni unutganda hosil bo'ladi.",
      },
      {
        id: "sd-m-percent-q3",
        section: "math",
        domain: "data-analysis",
        skill: "ratios-rates-percent",
        difficulty: 2,
        prompt:
          "The price of a monthly bus pass increased from $80$ dollars to $92$ dollars. The price increased by $p\\%$. What is the value of $p$?",
        kind: "text",
        answer: ["15"],
        explanation:
          "O'zgarish: $92 - 80 = 12$. Uni boshlang'ich narxga bo'lamiz: $\\frac{12}{80} = 0.15$, ya'ni $p = 15$. Tipik xato — yangi narxga bo'lish ($\\frac{12}{92} \\approx 13$) yoki farqning o'zini ($12$) javob deb yozish.",
      },
      {
        id: "sd-m-percent-q4",
        section: "math",
        domain: "data-analysis",
        skill: "ratios-rates-percent",
        difficulty: 2,
        prompt:
          "A cyclist rides at a constant speed of $54$ kilometers per hour. What is this speed in meters per second? ($1$ kilometer $= 1000$ meters)",
        kind: "choice",
        options: [
          { value: "A", label: "$194.4$" },
          { value: "B", label: "$900$" },
          { value: "C", label: "$0.9$" },
          { value: "D", label: "$15$" },
        ],
        answer: ["D"],
        explanation:
          "$54$ km $= 54{,}000$ m va $1$ soat $= 3600$ s, demak tezlik $\\frac{54{,}000}{3600} = 15$ m/s. A varianti $3.6$ ga bo'lish o'rniga ko'paytirish xatosidan chiqadi; B varianti soatni sekundga emas, daqiqaga ($60$) aylantirganda hosil bo'ladi.",
      },
      {
        id: "sd-m-percent-q5",
        section: "math",
        domain: "data-analysis",
        skill: "ratios-rates-percent",
        difficulty: 3,
        prompt:
          "A jacket is on sale for 20% off its original price. A 5% sales tax is then applied to the sale price, and the final amount paid is $63$ dollars. What was the original price of the jacket, in dollars?",
        kind: "choice",
        options: [
          { value: "A", label: "$75.00$" },
          { value: "B", label: "$52.92$" },
          { value: "C", label: "$72.45$" },
          { value: "D", label: "$78.75$" },
        ],
        answer: ["A"],
        explanation:
          "Boshlang'ich narx $x$ bo'lsin: $x \\cdot 0.80 \\cdot 1.05 = 63$, ya'ni $0.84x = 63$ va $x = 75$. B varianti bo'lish o'rniga ko'paytirish ($63 \\cdot 0.84$) xatosidan chiqadi; C varianti foizlarni qo'shib-ayirib ($20\\% - 5\\% = 15\\%$), $63 \\cdot 1.15$ ni hisoblashdan.",
      },
    ],
  },

  // ------------------------------------------------------------
  // 7. Statistics and Probability
  // ------------------------------------------------------------
  {
    id: "sd-m-stats",
    section: "math",
    domain: "data-analysis",
    skill: "statistics",
    title: "Statistics and Probability",
    titleUz: "Statistika va ehtimollik",
    strategy: [
      "O'rta qiymat: $\\text{mean} = \\frac{\\text{yig'indi}}{\\text{soni}}$. Teskari masalada avval yig'indini toping: $\\text{yig'indi} = \\text{mean} \\cdot n$.",
      "Medianani topishdan oldin sonlarni o'sish tartibida joylashtiring; $n$ juft bo'lsa, o'rtadagi ikki sonning o'rtachasini oling.",
      "Chastotalar jadvalida mediana uchun chastotalarni ketma-ket qo'shib, o'rtadagi o'rin qaysi qiymatga tushishini aniqlang.",
      "Ehtimollik: $P = \\frac{\\text{qulay holatlar}}{\\text{barcha holatlar}}$ — maxrajga jami sonni qo'ying, qolganlarini emas.",
      "Shartli ehtimollikda (\"given that\") maxraj butun jadval emas, faqat shart bajarilgan qator yoki ustun yig'indisi bo'ladi.",
      "Savol mean, median, mode yoki range dan qaysi birini so'rayotganini belgilab oling — noto'g'ri variantlar odatda boshqa o'lchovning qiymati.",
    ],
    questions: [
      {
        id: "sd-m-stats-q1",
        section: "math",
        domain: "data-analysis",
        skill: "statistics",
        difficulty: 1,
        prompt: "What is the mean of the data set $6, 9, 9, 14, 22$?",
        kind: "choice",
        options: [
          { value: "A", label: "$9$" },
          { value: "B", label: "$16$" },
          { value: "C", label: "$60$" },
          { value: "D", label: "$12$" },
        ],
        answer: ["D"],
        explanation:
          "Yig'indi: $6 + 9 + 9 + 14 + 22 = 60$. Sonlar $5$ ta, demak o'rta qiymat $\\frac{60}{5} = 12$. A varianti ($9$) — mediana va moda, o'rta qiymat emas; C varianti yig'indini $5$ ga bo'lishni unutganda chiqadi.",
      },
      {
        id: "sd-m-stats-q2",
        section: "math",
        domain: "data-analysis",
        skill: "statistics",
        difficulty: 1,
        table: {
          title: "Marbles in a bag",
          headers: ["Color", "Number of marbles"],
          rows: [
            ["Red", "$8$"],
            ["Blue", "$12$"],
            ["Green", "$5$"],
            ["Yellow", "$15$"],
          ],
        },
        prompt:
          "The table shows the number of marbles of each color in a bag. If one marble is selected at random from the bag, what is the probability that it is blue?",
        kind: "choice",
        options: [
          { value: "A", label: "$\\frac{3}{10}$" },
          { value: "B", label: "$\\frac{3}{7}$" },
          { value: "C", label: "$\\frac{1}{4}$" },
          { value: "D", label: "$\\frac{3}{25}$" },
        ],
        answer: ["A"],
        explanation:
          "Jami sharchalar: $8 + 12 + 5 + 15 = 40$. Ko'k sharchalar $12$ ta, demak $P = \\frac{12}{40} = \\frac{3}{10}$. B varianti maxrajga jami sonni emas, ko'k bo'lmagan sharchalar sonini ($28$) qo'yish xatosidan chiqadi; C varianti to'rt rangni teng ehtimolli deb hisoblashdan.",
      },
      {
        id: "sd-m-stats-q3",
        section: "math",
        domain: "data-analysis",
        skill: "statistics",
        difficulty: 2,
        table: {
          title: "Quiz scores of 20 students",
          headers: ["Score", "Number of students"],
          rows: [
            ["$1$", "$3$"],
            ["$2$", "$5$"],
            ["$3$", "$4$"],
            ["$4$", "$6$"],
            ["$5$", "$2$"],
          ],
        },
        prompt: "The table shows the distribution of quiz scores for $20$ students. What is the median score?",
        kind: "choice",
        options: [
          { value: "A", label: "$2.95$" },
          { value: "B", label: "$3$" },
          { value: "C", label: "$3.5$" },
          { value: "D", label: "$4$" },
        ],
        answer: ["B"],
        explanation:
          "$20$ ta qiymatda mediana — tartiblangan qatordagi 10- va 11-qiymatlarning o'rtachasi. $1$ ball 1–3-o'rinlarni, $2$ ball 4–8-o'rinlarni, $3$ ball 9–12-o'rinlarni egallaydi, demak ikkalasi ham $3$ va mediana $3$. D varianti ($4$) — eng ko'p uchraydigan qiymat (moda); A varianti — o'rta qiymat ($\\frac{59}{20}$).",
      },
      {
        id: "sd-m-stats-q4",
        section: "math",
        domain: "data-analysis",
        skill: "statistics",
        difficulty: 2,
        prompt:
          "The mean of $5$ numbers is $18$. When a sixth number is added to the set, the mean of the $6$ numbers is $20$. What is the sixth number?",
        kind: "text",
        answer: ["30"],
        explanation:
          "Beshta sonning yig'indisi: $5 \\cdot 18 = 90$. Oltita sonning yig'indisi: $6 \\cdot 20 = 120$. Oltinchi son: $120 - 90 = 30$. Tipik xato — o'rta qiymat $2$ ga oshgani uchun oltinchi sonni $22$ deb olish.",
      },
      {
        id: "sd-m-stats-q5",
        section: "math",
        domain: "data-analysis",
        skill: "statistics",
        difficulty: 3,
        table: {
          title: "How students travel to school",
          headers: ["Grade", "Takes the bus", "Does not take the bus", "Total"],
          rows: [
            ["Grade 11", "$48$", "$72$", "$120$"],
            ["Grade 12", "$27$", "$53$", "$80$"],
            ["Total", "$75$", "$125$", "$200$"],
          ],
        },
        prompt:
          "The table summarizes how $200$ students at a school travel to school. If a student who takes the bus is selected at random, what is the probability that the student is in grade 12?",
        kind: "choice",
        options: [
          { value: "A", label: "$\\frac{27}{200}$" },
          { value: "B", label: "$\\frac{27}{80}$" },
          { value: "C", label: "$\\frac{9}{25}$" },
          { value: "D", label: "$\\frac{3}{8}$" },
        ],
        answer: ["C"],
        explanation:
          "Shart — o'quvchi avtobusda qatnaydi, shuning uchun maxraj avtobusda qatnaydiganlar soni: $75$. Ulardan $27$ nafari 12-sinfda, demak $P = \\frac{27}{75} = \\frac{9}{25}$. B varianti maxrajga 12-sinf o'quvchilari sonini ($80$) qo'yish xatosi — bu teskari shartli ehtimollik; A variantida maxraj butun jadval ($200$).",
      },
    ],
  },

  // ------------------------------------------------------------
  // 8. Geometry and Trigonometry
  // ------------------------------------------------------------
  {
    id: "sd-m-geometry",
    section: "math",
    domain: "geometry-trig",
    skill: "area-volume",
    title: "Geometry and Trigonometry",
    titleUz: "Geometriya va trigonometriya",
    strategy: [
      "Chizma berilmagan bo'lsa, shaklni o'zingiz chizib, barcha berilgan o'lchamlarni belgilang.",
      "Pifagor teoremasi: $a^2 + b^2 = c^2$, bunda $c$ — gipotenuza. Tez-tez uchraydigan uchliklar: $3$-$4$-$5$, $5$-$12$-$13$, $8$-$15$-$17$.",
      "Doira: $A = \\pi r^2$, $C = 2\\pi r$. Diametr berilgan bo'lsa, avval $2$ ga bo'lib radiusni toping.",
      "Sektor yuzi va yoy uzunligi burchakka proporsional: $A_{\\text{sektor}} = \\frac{\\theta}{360^\\circ} \\cdot \\pi r^2$.",
      "Hajmlar: silindr $V = \\pi r^2 h$, konus $V = \\frac{1}{3}\\pi r^2 h$, shar $V = \\frac{4}{3}\\pi r^3$.",
      "To'g'ri burchakli uchburchakda: $\\sin\\theta = \\frac{\\text{qarshi katet}}{\\text{gipotenuza}}$, $\\cos\\theta = \\frac{\\text{yopishgan katet}}{\\text{gipotenuza}}$, $\\tan\\theta = \\frac{\\text{qarshi}}{\\text{yopishgan}}$.",
    ],
    questions: [
      {
        id: "sd-m-geometry-q1",
        section: "math",
        domain: "geometry-trig",
        skill: "area-volume",
        difficulty: 1,
        prompt: "A rectangle has a length of $12$ and a width of $5$. What is the length of a diagonal of the rectangle?",
        kind: "choice",
        options: [
          { value: "A", label: "$7$" },
          { value: "B", label: "$\\sqrt{119}$" },
          { value: "C", label: "$13$" },
          { value: "D", label: "$17$" },
        ],
        answer: ["C"],
        explanation:
          "Diagonal to'g'ri to'rtburchakni katetlari $12$ va $5$ bo'lgan to'g'ri burchakli uchburchakka ajratadi. Pifagor teoremasi: $d = \\sqrt{12^2 + 5^2} = \\sqrt{169} = 13$. D varianti tomonlarni shunchaki qo'shish ($12 + 5$) xatosidan, B varianti esa kvadratlarni qo'shish o'rniga ayirishdan ($144 - 25$) chiqadi.",
      },
      {
        id: "sd-m-geometry-q2",
        section: "math",
        domain: "geometry-trig",
        skill: "area-volume",
        difficulty: 1,
        prompt: "A circle has a diameter of $12$. What is the area of the circle?",
        kind: "choice",
        options: [
          { value: "A", label: "$6\\pi$" },
          { value: "B", label: "$12\\pi$" },
          { value: "C", label: "$144\\pi$" },
          { value: "D", label: "$36\\pi$" },
        ],
        answer: ["D"],
        explanation:
          "Radius diametrning yarmi: $r = 6$. Yuzi: $A = \\pi r^2 = \\pi \\cdot 6^2 = 36\\pi$. C varianti radius o'rniga diametrni kvadratga oshirish xatosidan chiqadi; B varianti — aylana uzunligi ($2\\pi r$), yuza emas.",
      },
      {
        id: "sd-m-geometry-q3",
        section: "math",
        domain: "geometry-trig",
        skill: "area-volume",
        difficulty: 2,
        prompt:
          "A right circular cylinder has a base radius of $3$ centimeters and a height of $10$ centimeters. What is the volume of the cylinder, in cubic centimeters?",
        kind: "choice",
        options: [
          { value: "A", label: "$90\\pi$" },
          { value: "B", label: "$30\\pi$" },
          { value: "C", label: "$60\\pi$" },
          { value: "D", label: "$300\\pi$" },
        ],
        answer: ["A"],
        explanation:
          "Silindr hajmi: $V = \\pi r^2 h = \\pi \\cdot 3^2 \\cdot 10 = 90\\pi$. C varianti hajm o'rniga yon sirt yuzini ($2\\pi r h = 60\\pi$) hisoblash xatosidan chiqadi; D variantida radius va balandlik o'rni almashgan ($\\pi \\cdot 10^2 \\cdot 3$).",
      },
      {
        id: "sd-m-geometry-q4",
        section: "math",
        domain: "geometry-trig",
        skill: "area-volume",
        difficulty: 2,
        prompt: "In a right triangle, one of the acute angles has measure $\\theta$, and $\\sin\\theta = \\frac{5}{13}$. What is the value of $\\cos\\theta$?",
        kind: "choice",
        options: [
          { value: "A", label: "$\\frac{5}{12}$" },
          { value: "B", label: "$\\frac{12}{13}$" },
          { value: "C", label: "$\\frac{8}{13}$" },
          { value: "D", label: "$\\frac{13}{12}$" },
        ],
        answer: ["B"],
        explanation:
          "$\\sin\\theta = \\frac{5}{13}$ — qarshi katet $5$, gipotenuza $13$. Yopishgan katet: $\\sqrt{13^2 - 5^2} = \\sqrt{144} = 12$, demak $\\cos\\theta = \\frac{12}{13}$. A varianti ($\\frac{5}{12}$) — bu $\\tan\\theta$; C varianti katetni Pifagor teoremasisiz, $13 - 5 = 8$ deb topish xatosidan chiqadi.",
      },
      {
        id: "sd-m-geometry-q5",
        section: "math",
        domain: "geometry-trig",
        skill: "area-volume",
        difficulty: 3,
        prompt:
          "A circle has a radius of $9$. A sector of the circle is formed by a central angle that measures $120^\\circ$. The area of the sector is $k\\pi$, where $k$ is a constant. What is the value of $k$?",
        kind: "text",
        answer: ["27"],
        explanation:
          "Butun doira yuzi: $\\pi \\cdot 9^2 = 81\\pi$. Sektor doiraning $\\frac{120}{360} = \\frac{1}{3}$ qismini tashkil etadi, demak yuzi $\\frac{1}{3} \\cdot 81\\pi = 27\\pi$ va $k = 27$. Tipik xato — yuza o'rniga yoy uzunligini ($\\frac{1}{3} \\cdot 18\\pi = 6\\pi$) hisoblab, $6$ deb javob berish.",
      },
    ],
  },
];
