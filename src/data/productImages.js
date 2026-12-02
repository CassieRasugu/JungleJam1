/**
 * Maps each product id to its picture in src/assets/images/products/.
 * ProductImage uses this map; add a new image here when you add a product.
 */
import capybaraPlush from '../assets/images/products/capybara-plush.png';
import monkeyPlush from '../assets/images/products/monkey-plush.png';
import redPandaPlush from '../assets/images/products/red-panda-plush.png';
import adventureJournal from '../assets/images/products/adventure-journal.png';
import sketchbook from '../assets/images/products/sketchbook.png';
import gelPens from '../assets/images/products/gel-pens.jpg';
import pencilCase from '../assets/images/products/pencil-case.png';
import tshirt from '../assets/images/products/tshirt.png';
import hoodie from '../assets/images/products/hoodie.png';
import cap from '../assets/images/products/cap.png';
import backpack from '../assets/images/products/backpack.png';
import rubiksCube from '../assets/images/products/rubiks-cube.png';
import boardGame from '../assets/images/products/board-game.jpg';
import jigsaw from '../assets/images/products/jigsaw.png';
import braceletKit from '../assets/images/products/bracelet-kit.jpg';
import paintingSet from '../assets/images/products/painting-set.jpg';
import clayKit from '../assets/images/products/clay-kit.png';
import waterBottle from '../assets/images/products/water-bottle.png';
import headphones from '../assets/images/products/headphones.png';
import keychain from '../assets/images/products/keychain.png';
import watch from '../assets/images/products/watch.png';

const PRODUCT_IMAGES = {
  'capybara-plush': capybaraPlush,
  'monkey-plush': monkeyPlush,
  'red-panda-plush': redPandaPlush,
  'adventure-journal': adventureJournal,
  sketchbook,
  'gel-pens': gelPens,
  'pencil-case': pencilCase,
  tshirt,
  hoodie,
  cap,
  backpack,
  'rubiks-cube': rubiksCube,
  'board-game': boardGame,
  jigsaw,
  'bracelet-kit': braceletKit,
  'painting-set': paintingSet,
  'clay-kit': clayKit,
  'water-bottle': waterBottle,
  headphones,
  keychain,
  watch,
};

export function getProductImage(productId) {
  return PRODUCT_IMAGES[productId] || null;
}

export default PRODUCT_IMAGES;
