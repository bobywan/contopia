import type { AgeBand, AgeProfile } from "./types";

export const AGE_PROFILES: Readonly<Record<AgeBand, AgeProfile>> = {
  age4to6: {
    ageBand: "age4to6",
    minSteps: 3,
    maxSteps: 5,
    readingMode: "readAloud",
    allowedRiddleKinds: ["description", "rhyme"],
    emotionalIntensity: "gentle",
    titleMaxWords: 6,
    pitchMaxWords: 60,
    riddleMaxWords: 25,
    hintMaxWords: 12,
    conclusionMaxWords: 50,
  },
  age7to9: {
    ageBand: "age7to9",
    minSteps: 5,
    maxSteps: 8,
    readingMode: "childReads",
    allowedRiddleKinds: ["description", "rhyme", "question", "charade"],
    emotionalIntensity: "moderate",
    titleMaxWords: 8,
    pitchMaxWords: 100,
    riddleMaxWords: 40,
    hintMaxWords: 18,
    conclusionMaxWords: 80,
  },
  age10plus: {
    ageBand: "age10plus",
    minSteps: 6,
    maxSteps: 10,
    readingMode: "childReads",
    allowedRiddleKinds: ["rhyme", "question", "charade", "wordplay", "simpleCipher", "deduction"],
    emotionalIntensity: "thrilling",
    titleMaxWords: 10,
    pitchMaxWords: 150,
    riddleMaxWords: 60,
    hintMaxWords: 25,
    conclusionMaxWords: 110,
  },
};

export function getAgeProfile(ageBand: AgeBand): AgeProfile {
  return AGE_PROFILES[ageBand];
}
