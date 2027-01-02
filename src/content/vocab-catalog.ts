import { vocabTopics } from "./vocab";
import collections from "./lexicon.json";
import type { VocabTopic } from "./types";

// Keep the extended dictionary in server pages, out of the test runner bundle.
export const catalog: VocabTopic[] = [
  ...vocabTopics,
  ...collections.map(collection => ({
    ...collection,
    article: { title: "", paragraphs: [] },
    speakingQuestions: [],
    essayPrompt: "",
  })),
];
