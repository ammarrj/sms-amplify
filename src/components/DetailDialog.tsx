import { useRef, useState, type FormEvent } from 'react';
import Modal from './Modal';
import Photo, { CarArt } from './Photo';
import { dayWord, money, title, type CarView, type Contact } from '../lib/types';

interface Props {
  car: CarView | null;
  from: string;
  to: string;
  contact: Contact;
  admin: boolean;
  onClose: () => void;
}

function Gallery({ car }: { car: CarView }) {
  const sc = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const ids = car.images;
  if (!ids.length)
    return (
      <div className="gallery">
        <CarArt />
      </div>
    );
  const go = (d: number) => sc.current?.scrollBy({ left: d * sc.current.clientWidth, behavior: 'smooth' });
  return (
    <div className="gallery">
      <div
        className="g-scroll"
        ref={sc}
        tabIndex={0}
        aria-label={`Photos of ${title(car)}`}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIdx(Math.round(el.scrollLeft / el.clientWidth));
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            go(1);
          }
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            go(-1);
          }
        }}
      >
        {ids.map((p) => (
          <Photo key={p} path={p} alt={title(car)} />
        ))}
      </div>
      {ids.length > 1 && (
        <>
          <button className="g-nav g-prev" type="button" aria-label="Previous photo" onClick={() => go(-1)}>
            ‹
          </button>
          <button className="g-nav g-next" type="button" aria-label="Next photo" onClick={() => go(1)}>
            ›
          </button>
          <span className="g-count">
            {idx + 1} / {ids.length}
          </span>
        </>
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string | number | null }) {
  if (value == null || value === '') return null;
  return (
    <div>
      <span>{label}</span>
      <strong>{String(value)}</strong>
    </div>
  );
}

function Enquiry({ car, from, to, contact, admin }: Omit<Props, 'onClose' | 'car'> & { car: CarView }) {
  const [out, setOut] = useState<{ text: string } | { error: string } | null>(null);
  const [copied, setCopied] = useState('');
  const taRef = useRef<HTMLTextAreaElement>(null);
  const today = new Date().toISOString().slice(0, 10);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? '').trim();
    if (v('to') < v('from')) {
      setOut({ error: 'The return date must be on or after the pick-up date.' });
      return;
    }
    const n = Math.max(1, Math.round((new Date(v('to')).getTime() - new Date(v('from')).getTime()) / 864e5));
    const lines = [
      'Hi SMS Car Rentals,',
      '',
      `I would like to enquire about the ${title(car)}.`,
      `Pick-up: ${v('from')}`,
      `Return: ${v('to')} (${dayWord(n)}, about ${money.format(car.price * n)} at ${money.format(car.price)} per day)`,
      `Name: ${v('name')}`,
    ];
    if (v('phone')) lines.push(`Phone: ${v('phone')}`);
    if (v('email')) lines.push(`Email: ${v('email')}`);
    if (v('notes')) lines.push(`Notes: ${v('notes')}`);
    lines.push('', 'Please let me know if it is available.', 'Thanks');
    setCopied('');
    setOut({ text: lines.join('\n') });
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copied.');
    } catch {
      taRef.current?.focus();
      taRef.current?.select();
      setCopied('Selected. Press Ctrl+C or Cmd+C to copy.');
    }
  };

  const rows = [
    ['Phone', contact.phone],
    ['Email', contact.email],
    ['Pickup area', contact.area],
    ['Hours', contact.hours],
  ].filter((r) => r[1]);

  return (
    <form className="enq" autoComplete="on" onSubmit={submit}>
      <h3>Enquire about this car</h3>
      <div className="fields">
        <label className="f">
          Pick-up date
          <input type="date" name="from" defaultValue={from} min={today} required />
        </label>
        <label className="f">
          Return date
          <input type="date" name="to" defaultValue={to} min={today} required />
        </label>
        <label className="f">
          Your name
          <input type="text" name="name" autoComplete="name" required />
        </label>
        <label className="f">
          Phone
          <input type="tel" name="phone" autoComplete="tel" />
        </label>
        <label className="f">
          Email
          <input type="email" name="email" autoComplete="email" />
        </label>
        <label className="f full">
          Anything we should know?
          <textarea name="notes" />
        </label>
      </div>
      <div className="row">
        <button className="btn btn-primary" type="submit" disabled={!car.available}>
          {car.available ? 'Prepare my enquiry' : 'Not available right now'}
        </button>
      </div>
      <p className="msg">This does not reserve the car or take payment. We confirm availability and price with you first.</p>
      {out && (
        <div className="out" aria-live="polite">
          {'error' in out ? (
            <p className="msg err">{out.error}</p>
          ) : (
            <>
              <strong>Your enquiry is ready</strong>
              <textarea ref={taRef} readOnly value={out.text} aria-label="Enquiry message" />
              <div className="row">
                <button className="btn btn-blue btn-sm" type="button" onClick={() => copy(out.text)}>
                  Copy message
                </button>
                <span className="msg">{copied}</span>
              </div>
              <p className="msg">Send it to us using the details below. Nothing has been sent yet.</p>
              {rows.length ? (
                <div className="msg">
                  {rows.map((r) => (
                    <div key={r[0]}>
                      <strong>{r[0]}: </strong>
                      {r[1]}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="msg">{admin ? 'Add your phone and email under Manage fleet, then Contact details.' : 'Contact details have not been added yet.'}</p>
              )}
              {contact.email && (
                <p className="msg">
                  <a href={`mailto:${contact.email}?subject=${encodeURIComponent('Enquiry: ' + title(car))}&body=${encodeURIComponent(out.text)}`}>
                    Open in your email app
                  </a>
                </p>
              )}
            </>
          )}
        </div>
      )}
    </form>
  );
}

export default function DetailDialog({ car, from, to, contact, admin, onClose }: Props) {
  return (
    <Modal open={!!car} onClose={onClose} label="Car details">
      {car && (
        <div className="dlg" style={{ position: 'relative' }}>
          <button className="dlg-x" type="button" aria-label="Close" onClick={onClose}>
            ×
          </button>
          <Gallery car={car} />
          <div className="d-body">
            <div className="d-head">
              <div>
                <p className="eyebrow">
                  {car.category || 'Car'}
                  {car.sample ? ' · sample listing' : ''}
                </p>
                <h2>{title(car)}</h2>
              </div>
              <div className="price">
                {money.format(car.price)}
                <small> / day</small>
              </div>
            </div>
            <div className="facts">
              <Fact label="Seats" value={car.seats} />
              <Fact label="Bags" value={car.bags} />
              <Fact label="Transmission" value={car.trans} />
              <Fact label="Fuel" value={car.fuel} />
              <Fact label="Type" value={car.category} />
            </div>
            {car.desc && <p>{car.desc}</p>}
            {car.features.length > 0 && (
              <ul className="feat">
                {car.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            <Enquiry car={car} from={from} to={to} contact={contact} admin={admin} />
          </div>
        </div>
      )}
    </Modal>
  );
}
