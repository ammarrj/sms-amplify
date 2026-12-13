import { useState } from 'react';
import Modal from './Modal';
import { createCar } from '../lib/api';
import { CATS, type CarInput } from '../lib/types';

function parseCSV(t: string): string[][] {
  const rows: string[][] = [];
  let r: string[] = [];
  let f = '';
  let inq = false;
  const endRow = () => {
    r.push(f);
    f = '';
    if (r.some((x) => x.trim())) rows.push(r);
    r = [];
  };
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (inq) {
      if (ch === '"') {
        if (t[i + 1] === '"') {
          f += '"';
          i++;
        } else inq = false;
      } else f += ch;
    } else if (ch === '"') inq = true;
    else if (ch === ',') {
      r.push(f);
      f = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && t[i + 1] === '\n') i++;
      endRow();
    } else f += ch;
  }
  endRow();
  return rows;
}

const ALIAS: Record<string, string> = {
  priceperday: 'price', rate: 'price', dailyrate: 'price',
  transmission: 'trans', type: 'category', bodytype: 'category',
  description: 'desc', seatcount: 'seats',
};

export default function ImportDialog({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const [msg, setMsg] = useState<{ text: string; err?: boolean }>({ text: '' });
  const [busy, setBusy] = useState(false);

  const run = async (file: File) => {
    setBusy(true);
    setMsg({ text: 'Reading file...' });
    try {
      const rows = parseCSV((await file.text()).replace(/^﻿/, ''));
      if (rows.length < 2) {
        setMsg({ text: 'No rows found. The first row must name the columns.', err: true });
        return;
      }
      const head = rows[0].map((x) => x.trim().toLowerCase().replace(/[^a-z]/g, '')).map((x) => ALIAS[x] || x);
      const n = (x: string | undefined) => (x == null || x === '' || isNaN(Number(x)) ? null : Number(x));
      let ok = 0;
      let skip = 0;
      for (const r of rows.slice(1, 201)) {
        const o: Record<string, string> = {};
        head.forEach((k, i) => (o[k] = (r[i] || '').trim()));
        if (!o.make || !o.model || o.price === undefined || o.price === '' || isNaN(Number(o.price))) {
          skip++;
          continue;
        }
        const cat = o.category ? CATS.find((c) => c.toLowerCase() === o.category.toLowerCase()) || o.category : 'Sedan';
        const car: CarInput = {
          make: o.make,
          model: o.model,
          year: n(o.year),
          category: cat,
          price: Number(o.price),
          seats: n(o.seats),
          bags: n(o.bags),
          trans: o.trans || 'Automatic',
          fuel: o.fuel || 'Petrol',
          desc: o.desc || '',
          features: (o.features || '').split(/[;|]/).map((s) => s.trim()).filter(Boolean),
          images: [],
          available: !/^(no|false|0)$/i.test(o.available || ''),
        };
        setMsg({ text: `Importing ${ok + 1}...` });
        await createCar(crypto.randomUUID(), car);
        ok++;
      }
      onSaved();
      setMsg({
        text: `Imported ${ok} ${ok === 1 ? 'car' : 'cars'}${skip ? `. Skipped ${skip} rows missing make, model or a numeric price.` : '.'} Open a car and choose Edit to add photos.`,
      });
    } catch (x) {
      setMsg({ text: x instanceof Error ? x.message : 'Import failed.', err: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} label="Import cars from CSV">
      <div className="d-body">
        <div className="d-head">
          <h2>Import cars</h2>
          <button className="btn btn-ghost btn-sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <p>Upload a CSV file with one car per row. The first row names the columns. Photos are added afterwards by editing each car.</p>
        <p className="msg">
          Columns: <code>make</code> <code>model</code> <code>year</code> <code>category</code> <code>price</code> <code>seats</code> <code>bags</code> <code>transmission</code> <code>fuel</code>{' '}
          <code>description</code> <code>features</code> <code>available</code>. Separate features with semicolons. Only make, model and price are required.
        </p>
        <div className="out">
          <span className="eyebrow">Example</span>
          <code style={{ display: 'block', whiteSpace: 'pre-wrap' }}>
            {'make,model,year,category,price,seats,transmission,fuel,features\nToyota,Camry,2023,Sedan,82,5,Automatic,Hybrid,Bluetooth;Cruise control'}
          </code>
        </div>
        <label className="f">
          CSV file
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) run(file);
            }}
          />
        </label>
        <p className={'msg' + (msg.err ? ' err' : '')} role="status">
          {msg.text}
        </p>
      </div>
    </Modal>
  );
}
