/**
 * Bookable grown-up services for the Parent Zone.
 * Prices are example prices in Kenya shillings.
 */

export const SERVICES = [
  {
    id: 'birthday-party',
    name: 'Jungle Birthday Party',
    price: 8000,
    perChild: false,
    blurb: 'Games, music and a jungle adventure for the birthday star.',
  },
  {
    id: 'playdate',
    name: 'Weekend Playdate',
    price: 1500,
    perChild: true,
    blurb: 'A supervised play session with crafts and outdoor fun.',
  },
  {
    id: 'story-hour',
    name: 'Story Hour',
    price: 800,
    perChild: true,
    blurb: 'Stories, songs and a small snack in the reading corner.',
  },
  {
    id: 'art-workshop',
    name: 'Art Workshop',
    price: 1200,
    perChild: true,
    blurb: 'Paint, clay and glitter — take a masterpiece home.',
  },
];

export function getService(id) {
  return SERVICES.find((service) => service.id === id);
}
