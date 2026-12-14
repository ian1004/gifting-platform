/*
  The gift quiz: five quick multiple-choice questions about the person, then a box for anything else.

  Every question can be skipped. The answers go into the prompt (see prompt.ts), and "Remember for
  next time" saves the lasting ones to the person's profile.

  To change the quiz, edit QUESTIONS: the pop-up and the prompt both follow it.
*/
import type { InterestTag, Vibe } from "../catalogue/types";
import { addInterest, MAX_NOTES_LENGTH } from "../profile";
import type { AgeRange, Person } from "../types";

export type QuestionKey = "interests" | "vibe" | "kind" | "life" | "avoid";

type Option = {
  value: string;
  label: string;
  /** Not offered when we know the person is a child or teenager, e.g. "New job". */
  adultsOnly?: boolean;
};

export type Question = {
  key: QuestionKey;
  title: string;
  /** How many answers can be picked. */
  max: number;
  /** How the answer is introduced to the AI. */
  promptLabel: string;
  options: readonly Option[];
};

/** Interests are grouped so there aren't 24 to read. `tags` are the catalogue tags each group covers. */
const INTEREST_GROUPS: readonly (Option & { tags: readonly InterestTag[] })[] = [
  { value: "food", label: "Food & cooking", tags: ["cooking", "baking"] },
  { value: "coffee", label: "Coffee & tea", tags: ["coffee", "tea"] },
  { value: "fitness", label: "Fitness & sport", tags: ["fitness", "running", "sport"] },
  { value: "outdoors", label: "Outdoors & travel", tags: ["outdoors", "travel"] },
  { value: "gaming", label: "Gaming & tech", tags: ["gaming", "tech"] },
  { value: "music", label: "Music & film", tags: ["music", "film"] },
  { value: "reading", label: "Reading", tags: ["reading"] },
  { value: "arts", label: "Arts & crafts", tags: ["art", "crafts", "photography"] },
  { value: "beauty", label: "Beauty & wellbeing", tags: ["skincare", "wellbeing"] },
  { value: "home", label: "Home & garden", tags: ["home", "gardening"] },
  { value: "fashion", label: "Fashion", tags: ["fashion"] },
  { value: "pets", label: "Pets", tags: ["pets"] },
];

// `satisfies` makes TypeScript check these match the vibes products are labelled with.
const VIBE_OPTIONS = [
  { value: "practical", label: "Something useful they'd use every day" },
  { value: "fun", label: "Something fun" },
  { value: "thoughtful", label: "Something thoughtful" },
  { value: "treat", label: "A treat they wouldn't buy themselves" },
] as const satisfies readonly { value: Vibe; label: string }[];

export const QUESTIONS: readonly Question[] = [
  {
    key: "interests",
    title: "What are they into?",
    max: 3,
    promptLabel: "Most into",
    options: INTEREST_GROUPS,
  },
  {
    key: "vibe",
    title: "What sort of gift would they love most?",
    max: 1,
    promptLabel: "The vibe I want",
    options: VIBE_OPTIONS,
  },
  {
    key: "kind",
    title: "Would they rather have a thing or an experience?",
    max: 1,
    promptLabel: "They'd rather have",
    options: [
      { value: "thing", label: "Something to keep" },
      { value: "experience", label: "Something to do" },
      { value: "consumable", label: "Something to enjoy and use up" },
    ],
  },
  {
    key: "life",
    title: "Anything new in their life?",
    max: 2,
    promptLabel: "New in their life",
    options: [
      { value: "home", label: "Moved home" },
      { value: "job", label: "New job", adultsOnly: true },
      { value: "baby", label: "New baby", adultsOnly: true },
      { value: "pet", label: "New pet" },
      { value: "hobby", label: "New hobby" },
      { value: "studying", label: "Started studying" },
      { value: "trip", label: "A trip coming up" },
      { value: "retired", label: "Retired", adultsOnly: true },
    ],
  },
  {
    key: "avoid",
    title: "Anything we should avoid?",
    max: 5,
    promptLabel: "Avoid",
    options: [
      { value: "alcohol", label: "Alcohol", adultsOnly: true },
      { value: "food", label: "Food & drink" },
      { value: "scented", label: "Scented or beauty products" },
      { value: "bulky", label: "Things that take up space" },
      { value: "hobby-kit", label: "Kit for hobbies they already do" },
    ],
  },
];

/** The chosen option values for each question (an empty list means skipped), plus the user's own words. */
export type QuizAnswers = Record<QuestionKey, string[]> & { extra: string };

export const MAX_EXTRA_LENGTH = 300;

export const NO_ANSWERS: QuizAnswers = { interests: [], vibe: [], kind: [], life: [], avoid: [], extra: "" };

/** The options to show, leaving out grown-up ones for children and teenagers. */
export function optionsFor(question: Question, ageRange: AgeRange | undefined): readonly Option[] {
  const young = ageRange === "child" || ageRange === "teen";
  return young ? question.options.filter((o) => !o.adultsOnly) : question.options;
}

/** Interest groups the person's profile already covers, e.g. "coffee" → Coffee & tea. */
function knownGroups(person: Person) {
  const known = new Set(person.interests.map((i) => i.toLowerCase()));
  return INTEREST_GROUPS.filter((g) => known.has(g.label.toLowerCase()) || g.tags.some((t) => known.has(t)));
}

/** Where the quiz starts: interests we already know are ticked, everything else is blank. */
export function startingAnswers(person: Person): QuizAnswers {
  return { ...NO_ANSWERS, interests: knownGroups(person).slice(0, QUESTIONS[0].max).map((g) => g.value) };
}

/** The answers in words for the prompt, one line per answered question. */
export function answerLines(answers: QuizAnswers): string[] {
  return QUESTIONS.flatMap((q) => {
    const chosen = q.options.filter((o) => answers[q.key].includes(o.value)).map((o) => o.label);
    return chosen.length > 0 ? [`- ${q.promptLabel}: ${chosen.join(", ")}`] : [];
  });
}

/**
 * Profile changes for "Remember for next time": adds interests the profile doesn't already cover, and
 * adds the extra details to the notes. `previousExtra` is what an earlier run of the quiz saved, so
 * changing your answers replaces it rather than adding a second copy.
 * `notesFull` means the extra details didn't fit. They're left out whole rather than cut short.
 */
export function rememberAnswers(
  person: Person,
  answers: QuizAnswers,
  previousExtra = "",
): { changes: Pick<Person, "interests" | "notes">; notesFull: boolean } {
  const known = knownGroups(person);
  const interests = INTEREST_GROUPS.filter((g) => answers.interests.includes(g.value) && !known.includes(g)).reduce(
    (list, g) => addInterest(list, g.label),
    person.interests,
  );

  const extra = answers.extra.trim();
  const lines = person.notes.split("\n");
  const kept = (previousExtra ? lines.filter((l) => l !== previousExtra) : lines).join("\n").trim();
  const notes = extra === "" || kept.includes(extra) ? kept : [kept, extra].filter(Boolean).join("\n");
  const notesFull = notes.length > MAX_NOTES_LENGTH;
  return { changes: { interests, notes: notesFull ? person.notes : notes }, notesFull };
}
