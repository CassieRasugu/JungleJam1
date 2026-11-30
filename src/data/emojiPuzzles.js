/**
 * Emoji Game puzzles
 * --------------------
 * Each puzzle has two emoji clues and one answer word.
 * To add a new question later, copy one object and change the values.
 *
 * acceptedAnswers = other spellings kids might type that still count
 */
const emojiPuzzles = [
  {
    id: 1,
    emojis: ["🍳", "🎂"],
    answer: "PANCAKE",
    acceptedAnswers: ["PAN CAKE", "PAN-CAKE"],
  },
  {
    id: 2,
    emojis: ["🧀", "🎂"],
    answer: "CHEESECAKE",
    acceptedAnswers: ["CHEESE CAKE", "CHEESE-CAKE"],
  },
  {
    id: 3,
    emojis: ["☀️", "🕶️"],
    answer: "SUNGLASSES",
    acceptedAnswers: ["SUN GLASSES", "SUN-GLASSES"],
  },
  {
    id: 4,
    emojis: ["🌧️", "🌈"],
    answer: "RAINBOW",
    acceptedAnswers: ["RAIN BOW", "RAIN-BOW"],
  },
  {
    id: 5,
    emojis: ["❄️", "⛄"],
    answer: "SNOWMAN",
    acceptedAnswers: ["SNOW MAN", "SNOW-MAN"],
  },
  {
    id: 6,
    emojis: ["⭐", "🐟"],
    answer: "STARFISH",
    acceptedAnswers: ["STAR FISH", "STAR-FISH"],
  },
  {
    id: 7,
    emojis: ["🌲", "🏠"],
    answer: "TREEHOUSE",
    acceptedAnswers: ["TREE HOUSE", "TREE-HOUSE"],
  },
  {
    id: 8,
    emojis: ["🐱", "🐟"],
    answer: "CATFISH",
    acceptedAnswers: ["CAT FISH", "CAT-FISH"],
  },
];

/** Turn a guess into a simple comparable string (ignore spaces, case, hyphens) */
export function normalizeAnswer(text) {
  return text
    .trim()
    .toUpperCase()
    .replace(/[\s\-_'']/g, "");
}

/** Check if the player's guess matches the puzzle answer */
export function isCorrectAnswer(puzzle, guess) {
  const normalizedGuess = normalizeAnswer(guess);
  if (!normalizedGuess) return false;

  const options = [puzzle.answer, ...(puzzle.acceptedAnswers || [])];
  return options.some((option) => normalizeAnswer(option) === normalizedGuess);
}

export default emojiPuzzles;
