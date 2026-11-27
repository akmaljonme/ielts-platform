import type { WritingPrompt } from "./types";

// ============================================================
// Writing topshiriqlari — Task 1 (Academic) va Task 2.
// Barcha matn va ma'lumotlar original (o'ylab topilgan).
// ============================================================

export const writingPrompts: WritingPrompt[] = [
  // ---------------- TASK 1 ----------------
  {
    id: "w1-line",
    task: 1,
    type: "line-graph",
    topic: "Technology",
    prompt:
      "The graph below shows the percentage of households with a home broadband connection in three countries between 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    chart: {
      kind: "line",
      title: "Households with home broadband, 2000–2020",
      unit: "%",
      labels: ["2000", "2004", "2008", "2012", "2016", "2020"],
      series: [
        { name: "Country A", values: [8, 25, 47, 66, 79, 88] },
        { name: "Country B", values: [3, 9, 22, 41, 63, 81] },
        { name: "Country C", values: [15, 31, 44, 52, 57, 60] },
      ],
    },
    minWords: 150,
    minutes: 20,
  },
  {
    id: "w1-bar",
    task: 1,
    type: "bar-chart",
    topic: "Leisure",
    prompt:
      "The bar chart below shows the average number of hours per week that people in different age groups spent on three leisure activities in one European country in 2023.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    chart: {
      kind: "bar",
      title: "Average weekly hours spent on leisure activities by age group, 2023",
      unit: "hours per week",
      labels: ["16–24", "25–34", "35–49", "50–64", "65+"],
      series: [
        { name: "Online gaming and streaming", values: [21, 16, 11, 7, 4] },
        { name: "Sport and exercise", values: [6, 5, 4, 4, 3] },
        { name: "Reading", values: [2, 3, 4, 6, 9] },
      ],
    },
    minWords: 150,
    minutes: 20,
  },
  {
    id: "w1-pie",
    task: 1,
    type: "pie-chart",
    topic: "Energy",
    prompt:
      "The pie chart below shows the sources of energy used to heat homes in one country in 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    chart: {
      kind: "pie",
      title: "Sources of household heating energy, 2022",
      unit: "%",
      labels: ["Natural gas", "Electricity", "Heating oil", "Solar and heat pumps", "Wood and biomass"],
      series: [{ name: "Share of total", values: [41, 24, 14, 12, 9] }],
    },
    minWords: 150,
    minutes: 20,
  },
  {
    id: "w1-table",
    task: 1,
    type: "table",
    topic: "Tourism",
    prompt:
      "The table below shows the number of international visitors (in millions) to four countries in 2011, 2015, 2019 and 2023.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    chart: {
      kind: "table",
      title: "International visitor arrivals, 2011–2023",
      unit: "millions",
      labels: ["2011", "2015", "2019", "2023"],
      series: [
        { name: "Portugal", values: [7.4, 10.2, 16.6, 18.9] },
        { name: "Thailand", values: [19.2, 29.9, 39.8, 28.2] },
        { name: "Morocco", values: [9.3, 10.2, 12.9, 14.5] },
        { name: "New Zealand", values: [2.6, 3.1, 3.9, 3.0] },
      ],
    },
    minWords: 150,
    minutes: 20,
  },
  {
    id: "w1-mixed",
    task: 1,
    type: "mixed",
    topic: "Culture",
    prompt:
      "The bar chart below shows the number of visitors to a city museum each year from 2019 to 2023. The pie chart shows the age profile of the museum's visitors in 2023.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    chart: {
      kind: "bar",
      title: "Annual visitors to the city museum, 2019–2023",
      unit: "thousands",
      labels: ["2019", "2020", "2021", "2022", "2023"],
      series: [
        { name: "Adult visitors", values: [210, 64, 118, 190, 236] },
        { name: "School groups", values: [85, 12, 40, 92, 104] },
      ],
    },
    visualDescription: [
      "Second chart: a pie chart titled 'Age profile of museum visitors, 2023' (percentage of all visitors).",
      "Under 18: 31% — the largest single group, mostly made up of school groups.",
      "18–34: 18%.",
      "35–54: 26%.",
      "55–69: 15%.",
      "70 and over: 10% — the smallest group.",
      "Together, visitors under 18 and those aged 35–54 account for more than half of all visitors.",
    ],
    minWords: 150,
    minutes: 20,
  },
  {
    id: "w1-process",
    task: 1,
    type: "process",
    topic: "Recycling",
    prompt:
      "The diagram below shows how used plastic bottles are recycled to make polyester fibre for clothing.\n\nSummarise the information by selecting and reporting the main features.",
    visualDescription: [
      "Stage 1 – Collection: used plastic bottles are placed in recycling bins and collected by lorries.",
      "Stage 2 – Sorting: at a recycling plant, bottles are sorted by type and colour on a conveyor belt; caps and labels are removed.",
      "Stage 3 – Washing: the sorted bottles are washed in hot water to remove dirt and glue.",
      "Stage 4 – Shredding: clean bottles are cut into small flakes by a shredding machine.",
      "Stage 5 – Melting: the flakes are dried and then heated to about 260°C until they melt.",
      "Stage 6 – Spinning: the liquid plastic is pushed through tiny holes (a spinneret) to form long, thin threads, which cool and harden.",
      "Stage 7 – Finishing: the threads are stretched, crimped and wound onto large reels as polyester fibre.",
      "Stage 8 – Manufacturing: the fibre is sent to textile factories, where it is woven into fabric for jackets and sportswear.",
    ],
    minWords: 150,
    minutes: 20,
  },
  {
    id: "w1-map",
    task: 1,
    type: "map",
    topic: "Urban",
    prompt:
      "The maps below show the village of Westbrook in 2000 and in 2024.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    visualDescription: [
      "Both maps: a river runs from north to south along the eastern edge of the village; a main road crosses the village from west to east and over a bridge.",
      "2000: farmland covers the whole northern half of the village, north of the main road.",
      "2000: south of the road there is a small cluster of about 20 houses, a post office and a primary school in the south-west corner.",
      "2000: a large forest occupies the south-east corner beside the river.",
      "2024: the northern farmland has been replaced by a housing estate with around 120 houses and a new secondary school in the north-west.",
      "2024: the post office has become a café, and a supermarket with a car park has been built on the south side of the main road.",
      "2024: about half of the forest has been cut down to make room for a sports centre; the remaining trees are now a public park with footpaths.",
      "2024: a second, pedestrian-only bridge now crosses the river near the park, and the primary school is unchanged.",
    ],
    minWords: 150,
    minutes: 20,
  },

  // ---------------- TASK 2 ----------------
  {
    id: "w2-opinion-1",
    task: 2,
    type: "opinion",
    topic: "Education",
    prompt:
      "Some people believe that university education should be free for all students, regardless of their family income or the subject they choose to study.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-opinion-2",
    task: 2,
    type: "opinion",
    topic: "Technology",
    prompt:
      "Children under the age of twelve should not be allowed to own a smartphone.\n\nTo what extent do you agree or disagree with this statement?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-discussion-1",
    task: 2,
    type: "discussion",
    topic: "Work",
    prompt:
      "Some people think that employees work best when they are in an office with their colleagues. Others believe that working from home makes people more productive.\n\nDiscuss both these views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-discussion-2",
    task: 2,
    type: "discussion",
    topic: "Environment",
    prompt:
      "Some people argue that individuals can do little to protect the environment and that only governments and large companies can make a real difference. Others believe that every person has a responsibility to change their own behaviour.\n\nDiscuss both these views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-advantages-disadvantages-1",
    task: 2,
    type: "advantages-disadvantages",
    topic: "Tourism",
    prompt:
      "International tourism has grown rapidly in recent decades, and many small towns and villages now receive large numbers of foreign visitors.\n\nDo the advantages of this development outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-advantages-disadvantages-2",
    task: 2,
    type: "advantages-disadvantages",
    topic: "Society",
    prompt:
      "In many countries, more and more people are choosing to live alone rather than with family members or friends.\n\nWhat are the advantages and disadvantages of this trend?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-problem-solution-1",
    task: 2,
    type: "problem-solution",
    topic: "Cities",
    prompt:
      "In many large cities, traffic congestion is becoming worse every year.\n\nWhat problems does this cause, and what measures could be taken to solve them?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-problem-solution-2",
    task: 2,
    type: "problem-solution",
    topic: "Health",
    prompt:
      "Rates of obesity among young people are rising in many parts of the world.\n\nWhat are the main causes of this problem, and what can be done to tackle it?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-two-part-1",
    task: 2,
    type: "two-part",
    topic: "Media",
    prompt:
      "Nowadays, many people get most of their news from social media rather than from newspapers or television.\n\nWhy is this happening? Is this a positive or negative development?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
  {
    id: "w2-two-part-2",
    task: 2,
    type: "two-part",
    topic: "Family",
    prompt:
      "In some countries, young adults are continuing to live with their parents until their late twenties or thirties.\n\nWhat are the reasons for this? What effects does it have on families and on society?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    minWords: 250,
    minutes: 40,
  },
];
