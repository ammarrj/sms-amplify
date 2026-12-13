import { generateClient } from 'aws-amplify/data';
import { fetchAuthSession, signOut } from 'aws-amplify/auth';
import { getUrl, remove, uploadData } from 'aws-amplify/storage';
import type { Schema } from '../../amplify/data/resource';
import type { CarInput, CarView, Contact, Session } from './types';

const client = generateClient<Schema>();

/* ---------- session ---------- */
export async function getSession(): Promise<Session> {
  try {
    const s = await fetchAuthSession();
    const groups = (s.tokens?.idToken?.payload?.['cognito:groups'] as string[] | undefined) ?? [];
    return { signedIn: !!s.tokens?.idToken, admin: groups.includes('admins') };
  } catch {
    return { signedIn: false, admin: false };
  }
}
export const logOut = () => signOut();

// Visitors read through the guest role; signed-in staff use their user pool token.
const modeFor = (s: Session) => (s.signedIn ? ('userPool' as const) : ('identityPool' as const));

/* ---------- cars ---------- */
type CarRow = Schema['Car']['type'];

const toView = (r: CarRow): CarView => ({
  id: r.id,
  make: r.make,
  model: r.model,
  year: r.year ?? null,
  category: r.category ?? null,
  price: r.price,
  seats: r.seats ?? null,
  bags: r.bags ?? null,
  trans: r.transmission ?? null,
  fuel: r.fuel ?? null,
  desc: r.description ?? null,
  features: (r.features ?? []).filter((x): x is string => !!x),
  images: (r.images ?? []).filter((x): x is string => !!x),
  available: r.available !== false,
  created: Date.parse(r.createdAt) || 0,
});

const toRow = (c: CarInput) => ({
  make: c.make,
  model: c.model,
  year: c.year,
  category: c.category,
  price: c.price,
  seats: c.seats,
  bags: c.bags,
  transmission: c.trans,
  fuel: c.fuel,
  description: c.desc,
  features: c.features,
  images: c.images,
  available: c.available,
});

function check(errors?: readonly { message: string }[]) {
  if (errors && errors.length) throw new Error(errors[0].message);
}

export async function listCars(s: Session): Promise<CarView[]> {
  const { data, errors } = await client.models.Car.list({ authMode: modeFor(s), limit: 1000 });
  check(errors);
  return data.map(toView);
}
export async function createCar(id: string, c: CarInput) {
  const { errors } = await client.models.Car.create({ id, ...toRow(c) }, { authMode: 'userPool' });
  check(errors);
}
export async function updateCar(id: string, c: CarInput) {
  const { errors } = await client.models.Car.update({ id, ...toRow(c) }, { authMode: 'userPool' });
  check(errors);
}
export async function deleteCar(id: string) {
  const { errors } = await client.models.Car.delete({ id }, { authMode: 'userPool' });
  check(errors);
}

/* ---------- contact details ---------- */
export async function getContact(s: Session): Promise<Contact> {
  const { data, errors } = await client.models.SiteContact.list({ authMode: modeFor(s), limit: 1 });
  check(errors);
  const r = data[0];
  return r
    ? { id: r.id, phone: r.phone ?? '', email: r.email ?? '', area: r.area ?? '', hours: r.hours ?? '' }
    : { phone: '', email: '', area: '', hours: '' };
}
export async function saveContact(c: Contact) {
  const body = { phone: c.phone, email: c.email, area: c.area, hours: c.hours };
  const res = c.id
    ? await client.models.SiteContact.update({ id: c.id, ...body }, { authMode: 'userPool' })
    : await client.models.SiteContact.create(body, { authMode: 'userPool' });
  check(res.errors);
}

/* ---------- photos ---------- */
const urlCache = new Map<string, { at: number; p: Promise<string> }>();
const FRESH_MS = 30 * 60 * 1000;

/** Short-lived signed link for a stored photo; refreshed every 30 minutes. */
export function photoUrl(path: string): Promise<string> {
  const hit = urlCache.get(path);
  if (hit && Date.now() - hit.at < FRESH_MS) return hit.p;
  const p = getUrl({ path, options: { expiresIn: 3600 } }).then((r) => r.url.toString());
  urlCache.set(path, { at: Date.now(), p });
  p.catch(() => urlCache.delete(path));
  return p;
}

export async function uploadPhoto(carId: string, file: Blob): Promise<string> {
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : file.type === 'image/gif' ? 'gif' : 'jpg';
  const rand = Math.random().toString(36).slice(2, 8);
  const path = `cars/${carId}/${Date.now()}-${rand}.${ext}`;
  await uploadData({ path, data: file, options: { contentType: file.type || 'image/jpeg' } }).result;
  return path;
}

export async function removePhoto(path: string) {
  try {
    await remove({ path });
  } catch {
    /* an orphaned file is harmless */
  }
}

/** Downscale big phone photos before upload. */
export async function shrink(file: File): Promise<Blob> {
  if (!('createImageBitmap' in window) || /gif|svg/.test(file.type)) return file;
  try {
    const bm = await createImageBitmap(file);
    const max = 1800;
    const s = Math.min(1, max / Math.max(bm.width, bm.height));
    if (s === 1 && file.size < 1.5e6) return file;
    const cv = document.createElement('canvas');
    cv.width = Math.round(bm.width * s);
    cv.height = Math.round(bm.height * s);
    cv.getContext('2d')!.drawImage(bm, 0, 0, cv.width, cv.height);
    return await new Promise<Blob>((res) => cv.toBlob((b) => res(b || file), 'image/jpeg', 0.86));
  } catch {
    return file;
  }
}
