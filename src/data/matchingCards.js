/**
 * Matching Game – jungle animal cards
 * ------------------------------------
 * Each animal appears twice in a round (identical-picture matching).
 * To add more animals later, add an object here and include its id
 * in a difficulty level's animalIds list.
 */

export const jungleAnimals = [
  { id: "bear", name: "Bear", headband: "#3d2b1f" },
  { id: "panda", name: "Panda", headband: "#c0392b" },
  { id: "monkey", name: "Monkey", headband: "#e67e22" },
  { id: "tiger", name: "Tiger", headband: "#2c3e50" },
  { id: "parrot", name: "Parrot", headband: "#27ae60" },
  { id: "frog", name: "Frog", headband: "#8e44ad" },
];

/**
 * Difficulty levels (easy to expand later).
 * beginner = 6 pairs = 12 cards (matches the Figma grid)
 */
export const matchingLevels = {
  beginner: {
    id: "beginner",
    label: "Beginner",
    columns: 4,
    animalIds: ["bear", "panda", "monkey", "tiger", "parrot", "frog"],
  },
};

/** Shuffle an array (Fisher–Yates) without changing the original */
export function shuffleList(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Build a playable deck for a level:
 * two cards per animal, shuffled, each with a unique card id.
 */
export function createDeck(levelId = "beginner") {
  const level = matchingLevels[levelId] || matchingLevels.beginner;
  const animals = level.animalIds
    .map((id) => jungleAnimals.find((animal) => animal.id === id))
    .filter(Boolean);

  const pairs = animals.flatMap((animal) => [
    { cardId: `${animal.id}-a`, animalId: animal.id, name: animal.name },
    { cardId: `${animal.id}-b`, animalId: animal.id, name: animal.name },
  ]);

  return {
    level,
    cards: shuffleList(pairs),
    totalPairs: animals.length,
  };
}
