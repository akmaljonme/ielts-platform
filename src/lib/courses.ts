/** SAT kurs bo'limlari. Ichidagi testlarni admin panelidan ("Kurslar") biriktirasiz. */
export const SAT_COURSES = [
  { slug: "math800", title: "Math 800", desc: "Math bo'limidan 800 ball olish uchun: mavzular bo'yicha tartiblangan mashqlar va testlar." },
  { slug: "ace-reading", title: "ACE the Reading", desc: "Reading & Writing bo'limini mukammal egallash uchun: savol turlari bo'yicha mashqlar va testlar." },
] as const;
export type CourseSlug = (typeof SAT_COURSES)[number]["slug"];
