export interface CarView {
  id: string;
  make: string;
  model: string;
  year: number | null;
  category: string | null;
  price: number;
  seats: number | null;
  bags: number | null;
  trans: string | null;
  fuel: string | null;
  desc: string | null;
  features: string[];
  images: string[];
  available: boolean;
  created: number;
  sample?: boolean;
}

export interface Contact {
  id?: string;
  phone: string;
  email: string;
  area: string;
  hours: string;
}

export interface Session {
  signedIn: boolean;
  admin: boolean;
}

export interface CarInput {
  make: string;
  model: string;
  year: number | null;
  category: string;
  price: number;
  seats: number | null;
  bags: number | null;
  trans: string;
  fuel: string;
  desc: string;
  features: string[];
  images: string[];
  available: boolean;
}

export const CATS = ['Hatchback', 'Sedan', 'SUV', 'Van', 'Ute', 'Luxury'];

export const title = (c: Pick<CarView, 'year' | 'make' | 'model'>) =>
  [c.year, c.make, c.model].filter(Boolean).join(' ');

export const money = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
  maximumFractionDigits: 0,
});

export const dayWord = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
