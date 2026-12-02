/**
 * Jungle Jam child avatar options (Figma animals).
 */
import lionImg from '../assets/images/avatars/lion.png';
import tigerImg from '../assets/images/avatars/tiger.png';
import alligatorImg from '../assets/images/avatars/alligator.png';
import monkeyImg from '../assets/images/avatars/monkey.png';
import giraffeImg from '../assets/images/avatars/giraffe.png';

export const AVATARS = [
  {
    id: 'lion',
    name: 'Lion',
    image: lionImg,
    usernameToken: 'Lion',
    tint: '#ffe8c8',
  },
  {
    id: 'tiger',
    name: 'Tiger',
    image: tigerImg,
    usernameToken: 'Tiger',
    tint: '#ffe0d6',
  },
  {
    id: 'alligator',
    name: 'Alligator',
    image: alligatorImg,
    usernameToken: 'Gator',
    tint: '#dff3e8',
  },
  {
    id: 'monkey',
    name: 'Monkey',
    image: monkeyImg,
    usernameToken: 'Monkey',
    tint: '#f5e4d4',
  },
  {
    id: 'giraffe',
    name: 'Giraffe',
    image: giraffeImg,
    usernameToken: 'Giraffe',
    tint: '#fff4c8',
  },
];

export function getAvatar(id) {
  return AVATARS.find((avatar) => avatar.id === id) || null;
}

export const USERNAME_PREFIXES = [
  'Happy',
  'Jungle',
  'Smiley',
  'Magic',
  'Brave',
  'Sunny',
  'Lucky',
  'Cosy',
  'Swift',
  'Gentle',
];

export const USERNAME_SUFFIXES = [
  'Star',
  'Scout',
  'Buddy',
  'Spark',
  'Hero',
  'Pal',
  'Explorer',
];
