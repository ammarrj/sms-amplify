import type { CarView } from './types';

/** Shown until the first real car is added, so the site never looks empty. */
const base = { images: [], available: true, sample: true, bags: 3, desc: '' };

export const SAMPLES: CarView[] = [
  { ...base, id: 'sample-1', make: 'Toyota', model: 'Corolla Hybrid', year: 2023, category: 'Hatchback', price: 68, seats: 5, bags: 2, trans: 'Automatic', fuel: 'Hybrid', desc: 'Easy to park, light on fuel and comfortable around town.', features: ['Bluetooth', 'Reversing camera', 'Cruise control'], created: 5 },
  { ...base, id: 'sample-2', make: 'Toyota', model: 'Camry', year: 2023, category: 'Sedan', price: 82, seats: 5, bags: 3, trans: 'Automatic', fuel: 'Hybrid', desc: 'A roomy sedan for airport runs and longer drives.', features: ['Apple CarPlay', 'Lane assist', 'Climate control'], created: 4 },
  { ...base, id: 'sample-3', make: 'Mazda', model: 'CX-5', year: 2022, category: 'SUV', price: 95, seats: 5, bags: 4, trans: 'Automatic', fuel: 'Petrol', desc: 'Comfortable family SUV with plenty of boot space.', features: ['Bluetooth', 'Reversing camera', 'Roof rails'], created: 3 },
  { ...base, id: 'sample-4', make: 'Kia', model: 'Carnival', year: 2022, category: 'Van', price: 135, seats: 8, bags: 5, trans: 'Automatic', fuel: 'Diesel', desc: 'Seats eight with room for luggage, ideal for groups.', features: ['Sliding doors', 'Rear air conditioning', 'USB ports'], created: 2 },
  { ...base, id: 'sample-5', make: 'Toyota', model: 'HiLux', year: 2022, category: 'Ute', price: 110, seats: 5, bags: 3, trans: 'Automatic', fuel: 'Diesel', desc: 'A tough dual-cab ute for work or weekends away.', features: ['Tow bar', 'Bluetooth', 'Reversing camera'], created: 1 },
];
