import { ALPHABET } from './alphabet';
import { VOCABULARY } from './vocabulary';

export interface Question {
  id: string;
  type: 'multiple_choice';
  prompt: string;
  promptArabic?: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface LessonContent {
  type: 'letter' | 'word';
  letterId?: string;
  wordId?: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  title: string;
  subtitle: string;
  type: 'alphabet' | 'vocabulary' | 'phrases';
  xpReward: number;
  content: LessonContent[];
  questions: Question[];
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  color: string;
  icon: string;
  lessonIds: string[];
}

// Helper to shuffle array
function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function makeLetterQuestions(letterIds: string[]): Question[] {
  const letters = letterIds.map((id) => ALPHABET.find((l) => l.id === id)!).filter(Boolean);
  const allLetters = ALPHABET;

  const questions: Question[] = [];

  letters.forEach((letter, idx) => {
    // Q type 1: "What is the name of this letter?"
    const otherNames = shuffle(allLetters.filter((l) => l.id !== letter.id).map((l) => l.name)).slice(0, 3);
    const nameOptions = shuffle([letter.name, ...otherNames]);
    questions.push({
      id: `${letter.id}_name`,
      type: 'multiple_choice',
      prompt: 'What is the name of this Arabic letter?',
      promptArabic: letter.arabic,
      options: nameOptions,
      correctIndex: nameOptions.indexOf(letter.name),
      explanation: `This is "${letter.name}" (${letter.transliteration}). ${letter.pronunciation}`,
    });

    // Q type 2: "Which Arabic letter is called X?"
    if (idx % 2 === 0) {
      const otherLetters = shuffle(allLetters.filter((l) => l.id !== letter.id).map((l) => l.arabic)).slice(0, 3);
      const letterOptions = shuffle([letter.arabic, ...otherLetters]);
      questions.push({
        id: `${letter.id}_identify`,
        type: 'multiple_choice',
        prompt: `Which letter is called "${letter.name}"?`,
        options: letterOptions,
        correctIndex: letterOptions.indexOf(letter.arabic),
        explanation: `"${letter.name}" is written as ${letter.arabic} and sounds like: ${letter.pronunciation}`,
      });
    }

    // Q type 3: "What does this word mean?" (using example)
    const otherWords = shuffle(allLetters.filter((l) => l.id !== letter.id).map((l) => l.example.english)).slice(0, 3);
    const wordOptions = shuffle([letter.example.english, ...otherWords]);
    questions.push({
      id: `${letter.id}_word`,
      type: 'multiple_choice',
      prompt: `What does this word mean?`,
      promptArabic: letter.example.arabic,
      options: wordOptions,
      correctIndex: wordOptions.indexOf(letter.example.english),
      explanation: `${letter.example.arabic} (${letter.example.transliteration}) means "${letter.example.english}". It starts with the letter ${letter.arabic} (${letter.name}).`,
    });
  });

  return questions.slice(0, 6); // max 6 per lesson
}

function makeVocabQuestions(wordIds: string[]): Question[] {
  const words = wordIds.map((id) => VOCABULARY.find((w) => w.id === id)!).filter(Boolean);
  const allWords = VOCABULARY;
  const questions: Question[] = [];

  words.forEach((word) => {
    // Q type 1: "What does this Arabic word mean?"
    const otherMeanings = shuffle(allWords.filter((w) => w.id !== word.id).map((w) => w.english)).slice(0, 3);
    const meaningOptions = shuffle([word.english, ...otherMeanings]);
    questions.push({
      id: `${word.id}_meaning`,
      type: 'multiple_choice',
      prompt: 'What does this word mean?',
      promptArabic: word.arabic,
      options: meaningOptions,
      correctIndex: meaningOptions.indexOf(word.english),
      explanation: `${word.arabic} (${word.transliteration}) means "${word.english}"`,
    });

    // Q type 2: "Which Arabic word means X?"
    const otherArabic = shuffle(allWords.filter((w) => w.id !== word.id).map((w) => w.arabic)).slice(0, 3);
    const arabicOptions = shuffle([word.arabic, ...otherArabic]);
    questions.push({
      id: `${word.id}_arabic`,
      type: 'multiple_choice',
      prompt: `How do you say "${word.english}" in Arabic?`,
      options: arabicOptions,
      correctIndex: arabicOptions.indexOf(word.arabic),
      explanation: `"${word.english}" in Arabic is ${word.arabic} (${word.transliteration})`,
    });
  });

  return questions.slice(0, 6);
}

// ── LESSONS ──────────────────────────────────────────────────────────────────

export const LESSONS: Lesson[] = [
  // Unit 1 – First Letters
  {
    id: 'L1',
    unitId: 'U1',
    title: 'First 7 Letters',
    subtitle: 'Alif to Kha',
    type: 'alphabet',
    xpReward: 20,
    content: ['alif', 'ba', 'ta', 'tha', 'jim', 'ha_deep', 'kha'].map((id) => ({ type: 'letter' as const, letterId: id })),
    questions: makeLetterQuestions(['alif', 'ba', 'ta', 'tha', 'jim', 'ha_deep', 'kha']),
  },

  // Unit 2 – Letters 8-14
  {
    id: 'L2',
    unitId: 'U2',
    title: 'Letters 8 to 14',
    subtitle: 'Dal to Sad',
    type: 'alphabet',
    xpReward: 20,
    content: ['dal', 'dhal', 'ra', 'zay', 'sin', 'shin', 'sad'].map((id) => ({ type: 'letter' as const, letterId: id })),
    questions: makeLetterQuestions(['dal', 'dhal', 'ra', 'zay', 'sin', 'shin', 'sad']),
  },

  // Unit 3 – Letters 15-21
  {
    id: 'L3',
    unitId: 'U3',
    title: 'Letters 15 to 21',
    subtitle: 'Dad to Qaf',
    type: 'alphabet',
    xpReward: 20,
    content: ['dad', 'ta_emphatic', 'dha_emphatic', 'ain', 'ghayn', 'fa', 'qaf'].map((id) => ({ type: 'letter' as const, letterId: id })),
    questions: makeLetterQuestions(['dad', 'ta_emphatic', 'dha_emphatic', 'ain', 'ghayn', 'fa', 'qaf']),
  },

  // Unit 4 – Letters 22-28
  {
    id: 'L4',
    unitId: 'U4',
    title: 'Final 7 Letters',
    subtitle: 'Kaf to Ya',
    type: 'alphabet',
    xpReward: 20,
    content: ['kaf', 'lam', 'mim', 'nun', 'ha_soft', 'waw', 'ya'].map((id) => ({ type: 'letter' as const, letterId: id })),
    questions: makeLetterQuestions(['kaf', 'lam', 'mim', 'nun', 'ha_soft', 'waw', 'ya']),
  },

  // Unit 5 – Greetings
  {
    id: 'L5',
    unitId: 'U5',
    title: 'Greetings & Expressions',
    subtitle: 'Essential social phrases',
    type: 'vocabulary',
    xpReward: 25,
    content: ['v1', 'v2', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10', 'v11'].map((id) => ({ type: 'word' as const, wordId: id })),
    questions: makeVocabQuestions(['v1', 'v2', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10', 'v11']),
  },

  // Unit 6 – Numbers
  {
    id: 'L6',
    unitId: 'U6',
    title: 'Numbers 0–10',
    subtitle: 'Count in Arabic',
    type: 'vocabulary',
    xpReward: 25,
    content: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10', 'n11'].map((id) => ({ type: 'word' as const, wordId: id })),
    questions: makeVocabQuestions(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10', 'n11']),
  },

  // Unit 7 – Daily Life
  {
    id: 'L7',
    unitId: 'U7',
    title: 'Daily Life',
    subtitle: 'Food, colors, and objects',
    type: 'vocabulary',
    xpReward: 30,
    content: ['c1', 'c2', 'c3', 'c4', 'fd2', 'fd3', 'fd4', 'fd7', 'fd8', 'o1', 'o2'].map((id) => ({ type: 'word' as const, wordId: id })),
    questions: makeVocabQuestions(['c1', 'c2', 'c3', 'c4', 'fd2', 'fd3', 'fd4', 'fd7', 'fd8', 'o1', 'o2']),
  },

  // Unit 8 – Phrases
  {
    id: 'L8',
    unitId: 'U8',
    title: 'Useful Phrases',
    subtitle: 'Speak from day one',
    type: 'phrases',
    xpReward: 30,
    content: ['ph1', 'ph2', 'ph3', 'ph4', 'ph5', 'vb1', 'vb2', 'vb3', 'vb5', 'vb6'].map((id) => ({ type: 'word' as const, wordId: id })),
    questions: makeVocabQuestions(['ph1', 'ph2', 'ph3', 'ph4', 'ph5', 'vb1', 'vb2', 'vb3', 'vb5', 'vb6']),
  },
];

// ── UNITS ────────────────────────────────────────────────────────────────────

export const UNITS: Unit[] = [
  { id: 'U1', title: 'The Alphabet — Part 1', description: 'Learn the first 7 Arabic letters', color: '#1B4F72', icon: 'book', lessonIds: ['L1'] },
  { id: 'U2', title: 'The Alphabet — Part 2', description: 'Master letters 8 through 14', color: '#7D3C98', icon: 'book', lessonIds: ['L2'] },
  { id: 'U3', title: 'The Alphabet — Part 3', description: 'Tackle the trickier letters 15–21', color: '#1A8A6F', icon: 'book', lessonIds: ['L3'] },
  { id: 'U4', title: 'The Alphabet — Part 4', description: 'Complete the Arabic alphabet', color: '#C0392B', icon: 'award', lessonIds: ['L4'] },
  { id: 'U5', title: 'Greetings', description: 'Say hello and be polite in Arabic', color: '#D35400', icon: 'message-circle', lessonIds: ['L5'] },
  { id: 'U6', title: 'Numbers', description: 'Count from zero to ten', color: '#1F618D', icon: 'hash', lessonIds: ['L6'] },
  { id: 'U7', title: 'Daily Life', description: 'Essential words for everyday situations', color: '#117A65', icon: 'sun', lessonIds: ['L7'] },
  { id: 'U8', title: 'Phrases', description: 'Start having real conversations', color: '#6C3483', icon: 'message-square', lessonIds: ['L8'] },
];

export const getLessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const getUnitById = (id: string) => UNITS.find((u) => u.id === id);
export const getLessonsByUnit = (unitId: string) => LESSONS.filter((l) => l.unitId === unitId);
