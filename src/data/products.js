// The Jungle Finds catalogue. Prices are example prices in Kenya shillings.
// To show a real picture for a product, save an image named after its id
// (for example monkey-plush.png) in src/assets/images/products/ , no code changes needed.

export const CATEGORIES = [
  { id: 'plushies', name: 'Plushies & Collectibles', short: 'Plushies', emoji: '🧸', tint: '#fde4e8' },
  { id: 'stationery', name: 'Stationery', short: 'Stationery', emoji: '✏️', tint: '#fff1c9' },
  { id: 'fashion', name: 'Fashion', short: 'Fashion', emoji: '👕', tint: '#e1f0fa' },
  { id: 'games', name: 'Games & Puzzles', short: 'Games', emoji: '🧩', tint: '#e3f1e6' },
  { id: 'art', name: 'Art & DIY', short: 'Art & DIY', emoji: '🎨', tint: '#efe3f8' },
  { id: 'accessories', name: 'Accessories', short: 'Accessories', emoji: '🎧', tint: '#ffe9d6' },
];

export const PRODUCTS = [
  // Plushies & Collectibles
  { id: 'capybara-plush', category: 'plushies', name: 'Capybara Plushie', price: 1500, emoji: '🐹', blurb: 'The chilliest friend in the jungle. Super soft!' },
  { id: 'monkey-plush', category: 'plushies', name: 'Monkey Plushie', price: 1200, emoji: '🐒', blurb: 'A cuddly monkey with a bendy tail.' },
  { id: 'red-panda-plush', category: 'plushies', name: 'Red Panda Plushie', price: 1400, emoji: '🦊', blurb: 'Fluffy red panda with a stripy tail.' },

  // Stationery
  { id: 'adventure-journal', category: 'stationery', name: 'Adventure Journal', price: 450, emoji: '📓', blurb: 'Write down your jungle adventures.' },
  { id: 'sketchbook', category: 'stationery', name: 'Sketchbook', price: 600, emoji: '📒', blurb: 'Thick pages for drawing and doodling.' },
  { id: 'gel-pens', category: 'stationery', name: 'Rainbow Gel Pens', price: 350, emoji: '🖊️', blurb: 'A pack of bright, smooth pens.' },
  { id: 'pencil-case', category: 'stationery', name: 'Pencil Case', price: 500, emoji: '✏️', blurb: 'Space for all your pens and pencils.' },

  // Fashion
  { id: 'tshirt', category: 'fashion', name: 'Jungle Jam T-Shirt', price: 1000, emoji: '👕', blurb: 'Soft cotton tee with the JJ logo.' },
  { id: 'hoodie', category: 'fashion', name: 'Jungle Jam Hoodie', price: 2200, emoji: '🧥', blurb: 'Warm and cosy for cool days.' },
  { id: 'cap', category: 'fashion', name: 'Explorer Cap', price: 700, emoji: '🧢', blurb: 'Keeps the sun out of your eyes.' },
  { id: 'backpack', category: 'fashion', name: 'Adventure Backpack', price: 2500, emoji: '🎒', blurb: 'Room for books, snacks and treasures.' },

  // Games & Puzzles
  { id: 'rubiks-cube', category: 'games', name: 'Puzzle Cube', price: 800, emoji: '🧊', blurb: 'Twist and turn until every side matches.' },
  { id: 'board-game', category: 'games', name: 'Jungle Jam Board Game', price: 1800, emoji: '🎲', blurb: 'Race through the jungle with friends.' },
  { id: 'jigsaw', category: 'games', name: 'Jungle Jigsaw Puzzle', price: 900, emoji: '🧩', blurb: 'A 100-piece puzzle of jungle animals.' },

  // Art & DIY
  { id: 'bracelet-kit', category: 'art', name: 'Bracelet Making Kit', price: 750, emoji: '📿', blurb: 'Beads and string to make your own bracelets.' },
  { id: 'painting-set', category: 'art', name: 'Painting Set', price: 1300, emoji: '🎨', blurb: 'Paints, brushes and a palette.' },
  { id: 'clay-kit', category: 'art', name: 'Clay Modelling Kit', price: 950, emoji: '🏺', blurb: 'Squish and shape your own animals.' },

  // Accessories
  { id: 'water-bottle', category: 'accessories', name: 'Water Bottle', price: 900, emoji: '🥤', blurb: 'Stay hydrated on every adventure.' },
  { id: 'headphones', category: 'accessories', name: 'Kids Headphones', price: 2000, emoji: '🎧', blurb: 'Volume-limited to protect young ears.' },
  { id: 'keychain', category: 'accessories', name: 'Animal Keychain', price: 300, emoji: '🔑', blurb: 'Clip a jungle friend to your bag.' },
  { id: 'watch', category: 'accessories', name: 'Explorer Watch', price: 1500, emoji: '⌚', blurb: 'A colourful watch for little explorers.' },
];

export function getProduct(id) {
  return PRODUCTS.find((product) => product.id === id);
}

export function formatKES(amount) {
  return `KES ${Number(amount).toLocaleString('en-US')}`;
}
