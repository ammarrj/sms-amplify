import { useEffect, useState, type FormEvent } from 'react';
import Modal from './Modal';
import { saveContact } from '../lib/api';
import type { Contact } from '../lib/types';

export default function ContactDialog({ open, contact, onClose, onSaved }: { open: boolean; contact: Contact; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState<Contact>(contact);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setF(contact);
      setMsg('');
    }
  }, [open, contact]);

  const set = (k: keyof Contact, v: string) => setF((p) => ({ ...p, [k]: v }));

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveContact({ ...f, phone: f.phone.trim(), email: f.email.trim(), area: f.area.trim(), hours: f.hours.trim() });
      onSaved();
      onClose();
    } catch (x) {
      setMsg(x instanceof Error ? x.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} label="Contact details">
      <form className="d-body" onSubmit={save}>
        <div className="d-head">
          <h2>Contact details</h2>
          <button className="btn btn-ghost btn-sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="fields">
          <label className="f">
            Phone
            <input type="tel" placeholder="04xx xxx xxx" value={f.phone} onChange={(e) => set('phone', e.target.value)} />
          </label>
          <label className="f">
            Email
            <input type="email" placeholder="bookings@example.com" value={f.email} onChange={(e) => set('email', e.target.value)} />
          </label>
          <label className="f">
            Pickup area
            <input type="text" placeholder="Sydney NSW" value={f.area} onChange={(e) => set('area', e.target.value)} />
          </label>
          <label className="f">
            Hours
            <input type="text" placeholder="Daily 8am to 6pm" value={f.hours} onChange={(e) => set('hours', e.target.value)} />
          </label>
        </div>
        <p className="msg err" role="alert">
          {msg}
        </p>
        <div className="row">
          <button className="btn btn-primary" type="submit" disabled={busy}>
            Save details
          </button>
        </div>
      </form>
    </Modal>
  );
}
