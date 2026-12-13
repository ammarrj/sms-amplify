import { useEffect, useState, type DragEvent, type FormEvent } from 'react';
import Modal from './Modal';
import Photo from './Photo';
import { createCar, deleteCar, removePhoto, shrink, updateCar, uploadPhoto } from '../lib/api';
import { CATS, type CarInput, type CarView } from '../lib/types';

interface Props {
  open: boolean;
  car: CarView | null; // null = adding a new car
  onClose: () => void;
  onSaved: () => void;
}

interface NewPhoto {
  file: File;
  url: string;
}

const num = (s: string) => (s.trim() === '' || isNaN(Number(s)) ? null : Number(s));

export default function EditorDialog({ open, car, onClose, onSaved }: Props) {
  const [f, setF] = useState({ make: '', model: '', year: '', category: 'Sedan', price: '', seats: '', bags: '', trans: 'Automatic', fuel: 'Petrol', desc: '', features: '', available: true });
  const [keep, setKeep] = useState<string[]>([]);
  const [added, setAdded] = useState<NewPhoto[]>([]);
  const [msg, setMsg] = useState<{ text: string; err?: boolean }>({ text: '' });
  const [busy, setBusy] = useState(false);
  const [armed, setArmed] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (!open) return;
    setF({
      make: car?.make ?? '',
      model: car?.model ?? '',
      year: car?.year?.toString() ?? '',
      category: car?.category ?? 'Sedan',
      price: car?.price?.toString() ?? '',
      seats: car?.seats?.toString() ?? '',
      bags: car?.bags?.toString() ?? '',
      trans: car?.trans ?? 'Automatic',
      fuel: car?.fuel ?? 'Petrol',
      desc: car?.desc ?? '',
      features: (car?.features ?? []).join(', '),
      available: car ? car.available : true,
    });
    setKeep(car?.images ?? []);
    setAdded((old) => {
      old.forEach((a) => URL.revokeObjectURL(a.url));
      return [];
    });
    setMsg({ text: '' });
    setArmed(false);
  }, [open, car]);

  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));
  const cats = CATS.concat(['Other']);
  if (f.category && !cats.includes(f.category)) cats.splice(cats.length - 1, 0, f.category);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const next: NewPhoto[] = [];
    Array.from(files).forEach((file) => {
      if (/^image\//.test(file.type)) next.push({ file, url: URL.createObjectURL(file) });
    });
    setAdded((p) => [...p, ...next]);
  };
  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setOver(false);
    addFiles(e.dataTransfer.files);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ text: added.length ? 'Uploading photos...' : 'Saving...' });
    const id = car?.id ?? crypto.randomUUID();
    const uploaded: string[] = [];
    try {
      for (const a of added) {
        const blob = await shrink(a.file);
        uploaded.push(await uploadPhoto(id, blob));
      }
      const input: CarInput = {
        make: f.make.trim(),
        model: f.model.trim(),
        year: num(f.year),
        category: f.category,
        price: num(f.price) ?? 0,
        seats: num(f.seats),
        bags: num(f.bags),
        trans: f.trans,
        fuel: f.fuel,
        desc: f.desc.trim(),
        features: f.features.split(',').map((s) => s.trim()).filter(Boolean),
        images: [...keep, ...uploaded],
        available: f.available,
      };
      if (car) await updateCar(id, input);
      else await createCar(id, input);
      const removed = (car?.images ?? []).filter((p) => !keep.includes(p));
      await Promise.all(removed.map(removePhoto));
      added.forEach((a) => URL.revokeObjectURL(a.url));
      setAdded([]);
      onSaved();
      onClose();
    } catch (x) {
      // Clean up photos that were uploaded but not saved against the car
      await Promise.all(uploaded.map(removePhoto));
      setMsg({ text: x instanceof Error ? x.message : 'Something went wrong.', err: true });
    } finally {
      setBusy(false);
    }
  };

  const del = async () => {
    if (!car) return;
    if (!armed) {
      setArmed(true);
      return;
    }
    setBusy(true);
    try {
      await deleteCar(car.id);
      await Promise.all(car.images.map(removePhoto));
      onSaved();
      onClose();
    } catch (x) {
      setMsg({ text: x instanceof Error ? x.message : 'Could not delete.', err: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} label="Add or edit a car">
      <form className="d-body" autoComplete="off" onSubmit={save}>
        <div className="d-head">
          <h2>{car ? 'Edit car' : 'Add a car'}</h2>
          <button className="btn btn-ghost btn-sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="fields">
          <label className="f">
            Make
            <input type="text" required placeholder="Toyota" value={f.make} onChange={(e) => set('make', e.target.value)} />
          </label>
          <label className="f">
            Model
            <input type="text" required placeholder="Corolla Hybrid" value={f.model} onChange={(e) => set('model', e.target.value)} />
          </label>
          <label className="f">
            Year
            <input type="number" min={1990} max={2100} placeholder="2023" value={f.year} onChange={(e) => set('year', e.target.value)} />
          </label>
          <label className="f">
            Type
            <select value={f.category} onChange={(e) => set('category', e.target.value)}>
              {cats.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="f">
            Price per day (AUD)
            <input type="number" min={0} step={1} required placeholder="85" value={f.price} onChange={(e) => set('price', e.target.value)} />
          </label>
          <label className="f">
            Seats
            <input type="number" min={1} max={20} placeholder="5" value={f.seats} onChange={(e) => set('seats', e.target.value)} />
          </label>
          <label className="f">
            Bags
            <input type="number" min={0} max={20} placeholder="3" value={f.bags} onChange={(e) => set('bags', e.target.value)} />
          </label>
          <label className="f">
            Transmission
            <select value={f.trans} onChange={(e) => set('trans', e.target.value)}>
              <option>Automatic</option>
              <option>Manual</option>
            </select>
          </label>
          <label className="f">
            Fuel
            <select value={f.fuel} onChange={(e) => set('fuel', e.target.value)}>
              <option>Petrol</option>
              <option>Diesel</option>
              <option>Hybrid</option>
              <option>Electric</option>
            </select>
          </label>
          <label className="f full">
            Description
            <textarea placeholder="A short description of the car." value={f.desc} onChange={(e) => set('desc', e.target.value)} />
          </label>
          <label className="f full">
            Features (separate with commas)
            <input type="text" placeholder="Bluetooth, Reversing camera, Cruise control" value={f.features} onChange={(e) => set('features', e.target.value)} />
          </label>
        </div>
        <label className="check">
          <input type="checkbox" checked={f.available} onChange={(e) => set('available', e.target.checked)} /> Available to enquire about
        </label>
        <div>
          <p className="eyebrow" style={{ marginBottom: 8 }}>
            Photos
          </p>
          <label
            className={'drop' + (over ? ' over' : '')}
            onDragEnter={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={onDrop}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = '';
              }}
            />
            Drop photos here or tap to choose. JPEG, PNG, WebP or GIF.
          </label>
          <div className="imgs" style={{ marginTop: 12 }}>
            {keep.map((p, i) => (
              <figure key={p}>
                <Photo path={p} alt={`Saved photo ${i + 1}`} />
                <button type="button" aria-label="Remove photo" onClick={() => setKeep((k) => k.filter((x) => x !== p))}>
                  ×
                </button>
              </figure>
            ))}
            {added.map((a, i) => (
              <figure key={a.url}>
                <img src={a.url} alt={`New photo ${i + 1}`} />
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => {
                    URL.revokeObjectURL(a.url);
                    setAdded((p) => p.filter((x) => x !== a));
                  }}
                >
                  ×
                </button>
              </figure>
            ))}
          </div>
        </div>
        <p className={'msg' + (msg.err ? ' err' : '')} role="alert">
          {msg.text}
        </p>
        <div className="row">
          <button className="btn btn-primary" type="submit" disabled={busy}>
            Save car
          </button>
          {car && (
            <button className="btn btn-danger" type="button" disabled={busy} onClick={del}>
              {armed ? 'Click again to delete for good' : 'Delete car'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
