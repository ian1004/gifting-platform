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

/** The quiz interest a profile interest belongs to, e.g. "coffee" → Coffee & tea. */
function groupOf(interest: string) {
  const text = interest.toLowerCase();
  return INTEREST_GROUPS.find((g) => g.label.toLowerCase() === text || g.tags.some((t) => t === text));
}

/** Quiz interests the person's profile already covers. */
function knownGroups(person: Person) {
  const known = person.interests.map(groupOf);
  return INTEREST_GROUPS.filter((g) => known.includes(g));
}

/** The catalogue tags for each interest chosen in the quiz, e.g. Coffee & tea → ["coffee", "tea"]. */
export function interestTagGroups(answers: QuizAnswers): (readonly InterestTag[])[] {
  return INTEREST_GROUPS.filter((g) => answers.interests.includes(g.value)).map((g) => g.tags);
}

/** Marks the line of a person's notes that the quiz wrote, so the next run can find and replace it. */
const QUIZ_NOTE = "Gift quiz: ";

/** Splits a person's notes into what they wrote themselves and what the quiz saved. */
export function splitNotes(notes: string): { own: string; extra: string } {
  const lines = notes.split("\n");
  return {
    own: lines.filter((l) => !l.startsWith(QUIZ_NOTE)).join("\n").trim(),
    extra: lines.find((l) => l.startsWith(QUIZ_NOTE))?.slice(QUIZ_NOTE.length).trim() ?? "",
  };
}

/**
 * Interests from the profile to mention alongside the quiz answers. The quiz answers are newer, so
 * anything belonging to an interest that's on the quiz but wasn't ticked is left out.
 */
export function otherInterests(person: Person, answers: QuizAnswers): string[] {
  return person.interests.filter((interest) => {
    const group = groupOf(interest);
    if (!group) return true; // not on the quiz, e.g. "crime novels"
    if (answers.interests.length === 0) return true; // the question was skipped
    return answers.interests.includes(group.value) && interest !== group.label;
  });
}

/** Where the quiz starts: filled in with what we already know, everything else blank. */
export function startingAnswers(person: Person): QuizAnswers {
  return {
    ...NO_ANSWERS,
    interests: knownGroups(person).slice(0, QUESTIONS[0].max).map((g) => g.value),
    extra: splitNotes(person.notes).extra,
  };
}

/** The answers in words for the prompt, one line per answered question. */
export function answerLines(answers: QuizAnswers): string[] {
  return QUESTIONS.flatMap((q) => {
    const chosen = q.options.filter((o) => answers[q.key].includes(o.value)).map((o) => o.label);
    return chosen.length > 0 ? [`- ${q.promptLabel}: ${chosen.join(", ")}`] : [];
  });
}

/**
 * Profile changes for "Remember for next time". The latest answers REPLACE what the quiz saved before,
 * so old answers never pile up. Interests and notes the user typed themselves are never removed.
 * `notesFull` means the extra details didn't fit. They're left out whole rather than cut short.
 */
export function rememberAnswers(
  person: Person,
  answers: QuizAnswers,
): { changes: Pick<Person, "interests" | "notes">; notesFull: boolean } {
  let interests = person.interests;
  // Skipping the interests question changes nothing.
  if (answers.interests.length > 0) {
    const chosen = INTEREST_GROUPS.filter((g) => answers.interests.includes(g.value));
    // The quiz saves interests by their label, e.g. "Coffee & tea", so that's how we spot old ones.
    const typed = interests.filter((i) => !INTEREST_GROUPS.some((g) => g.label === i));
    const covered = typed.map(groupOf);
    interests = chosen.filter((g) => !covered.includes(g)).reduce((list, g) => addInterest(list, g.label), typed);
  }

  const { own } = splitNotes(person.notes);
  const extra = answers.extra.trim();
  const notes = extra === "" ? own : [own, QUIZ_NOTE + extra].filter(Boolean).join("\n");
  const notesFull = notes.length > MAX_NOTES_LENGTH;
  return { changes: { interests, notes: notesFull ? own : notes }, notesFull };
}
