import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import '@aws-amplify/ui-react/styles.css';
import CarCard from './components/CarCard';
import DetailDialog from './components/DetailDialog';
import EditorDialog from './components/EditorDialog';
import ImportDialog from './components/ImportDialog';
import ContactDialog from './components/ContactDialog';
import StaffDialog from './components/StaffDialog';
import { getContact, getSession, listCars, logOut } from './lib/api';
import { SAMPLES } from './lib/samples';
import type { CarView, Contact, Session } from './lib/types';

type Sort = 'price-asc' | 'price-desc' | 'seats-desc' | 'new';
const EMPTY_CONTACT: Contact = { phone: '', email: '', area: '', hours: '' };
const today = () => new Date().toISOString().slice(0, 10);

export default function App() {
  const [session, setSession] = useState<Session>({ signedIn: false, admin: false });
  const [cars, setCars] = useState<CarView[]>([]);
  const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState<Sort>('price-asc');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  // Hero form values are applied when "Find cars" is pressed
  const [hFrom, setHFrom] = useState('');
  const [hTo, setHTo] = useState('');
  const [hCat, setHCat] = useState('All');

  const [detail, setDetail] = useState<CarView | null>(null);
  const [editing, setEditing] = useState<{ open: boolean; car: CarView | null }>({ open: false, car: null });
  const [importing, setImporting] = useState(false);
  const [editContact, setEditContact] = useState(false);
  const [staff, setStaff] = useState(false);

  const load = useCallback(async (s: Session) => {
    try {
      const [c, k] = await Promise.all([listCars(s), getContact(s)]);
      setCars(c);
      setContact(k);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const s = await getSession();
    setSession(s);
    await load(s);
  }, [load]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const usingSamples = cars.length === 0;
  const all = usingSamples ? SAMPLES : cars;
  const cats = useMemo(() => ['All', ...Array.from(new Set(all.map((c) => c.category).filter((x): x is string => !!x)))], [all]);
  const activeCat = cats.includes(cat) ? cat : 'All';

  const list = useMemo(() => {
    const l = all.filter((c) => activeCat === 'All' || c.category === activeCat);
    return l.slice().sort((a, b) => {
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'seats-desc') return (b.seats ?? 0) - (a.seats ?? 0);
      if (sort === 'new') return b.created - a.created;
      return a.price - b.price;
    });
  }, [all, activeCat, sort]);

  const days = from && to && to >= from ? Math.max(1, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 864e5)) : 0;

  const find = (e: FormEvent) => {
    e.preventDefault();
    setFrom(hFrom);
    setTo(hTo && hFrom && hTo < hFrom ? hFrom : hTo);
    setCat(hCat);
    document.getElementById('fleet')?.scrollIntoView();
  };

  const contactRows = [
    ['Phone', contact.phone],
    ['Email', contact.email],
    ['Pickup area', contact.area],
    ['Hours', contact.hours],
  ].filter((r) => r[1]);

  return (
    <>
      <div className="wrap" id="top">
        <header className="top">
          <a className="brand" href="#top">
            <img src="/logo.webp" alt="SMS Car Rentals logo" />
            <span>
              SMS <b>Car Rentals</b>
            </span>
          </a>
          <nav className="nav" aria-label="Sections">
            <a href="#fleet">Fleet</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQs</a>
            <a href="#contact" className="cta">
              Enquire
            </a>
          </nav>
        </header>

        <section className="hero band" aria-labelledby="h1">
          <div className="hero-in">
            <div>
              <p className="eyebrow">Sydney car rentals</p>
              <h1 id="h1">
                Driven by <em>service.</em> Powered by <i>trust.</i>
              </h1>
              <p className="lead">Browse our cars, choose your dates and send an enquiry. We confirm availability and pickup details with you directly.</p>
              <form className="finder" onSubmit={find} aria-label="Find a car">
                <label>
                  Pick-up
                  <input type="date" min={today()} value={hFrom} onChange={(e) => setHFrom(e.target.value)} />
                </label>
                <label>
                  Return
                  <input type="date" min={hFrom || today()} value={hTo} onChange={(e) => setHTo(e.target.value)} />
                </label>
                <label>
                  Type
                  <select value={hCat} onChange={(e) => setHCat(e.target.value)}>
                    {cats.map((c) => (
                      <option key={c} value={c}>
                        {c === 'All' ? 'All types' : c}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="btn btn-primary" type="submit">
                  Find cars
                </button>
              </form>
            </div>
            <div className="emblem">
              <img src="/logo.webp" alt="" />
            </div>
          </div>
        </section>

        <div className="trust" aria-label="Why SMS">
          <div>
            <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 3l12 4.5v8.7c0 8-5 13.3-12 16.3C11 29.5 6 24.2 6 16.2V7.5z" />
              <path d="M12.5 18l4 4 7.5-8" />
            </svg>
            <p>
              <strong>Reliable</strong>
              <span>Well-kept cars and clear communication.</span>
            </p>
          </div>
          <div>
            <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="18" cy="18" r="14" />
              <path d="M22 12.5c-1-1.2-2.5-1.8-4.2-1.8-2.5 0-4 1.3-4 3.2 0 4.6 8.6 2.2 8.6 7 0 1.9-1.700 3.300-4.400 3.300-1.900 0-3.600-.7-4.600-2M18 8v3M18 24.5v3" />
            </svg>
            <p>
              <strong>Affordable</strong>
              <span>Straightforward daily rates, shown upfront.</span>
            </p>
          </div>
          <div>
            <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="18" cy="18" r="14" />
              <path d="M18 9.5V18l6 3.5" />
            </svg>
            <p>
              <strong>Save time</strong>
              <span>Pick a car, send your dates, we handle the rest.</span>
            </p>
          </div>
        </div>

        <section className="block" id="fleet" aria-labelledby="fleet-h">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Our cars</p>
              <h2 id="fleet-h">Choose your car</h2>
              <p>Daily rates in Australian dollars. Dates are confirmed when you enquire.</p>
            </div>
            <div className="row">
              {!session.signedIn && (
                <button className="btn btn-ghost btn-sm" type="button" onClick={() => setStaff(true)}>
                  Staff sign in
                </button>
              )}
              {session.signedIn && (
                <button
                  className="btn btn-ghost btn-sm"
                  type="button"
                  onClick={async () => {
                    await logOut();
                    await refreshSession();
                  }}
                >
                  Sign out
                </button>
              )}
            </div>
          </div>

          {session.admin && (
            <div className="adminbar">
              <strong>Manage fleet</strong>
              <button className="btn btn-primary btn-sm" type="button" onClick={() => setEditing({ open: true, car: null })}>
                Add a car
              </button>
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => setImporting(true)}>
                Import CSV
              </button>
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEditContact(true)}>
                Contact details
              </button>
            </div>
          )}
          {session.signedIn && !session.admin && (
            <div className="notice">You are signed in, but this account is not in the admins group yet, so fleet controls are hidden.</div>
          )}
          {status === 'error' && <div className="notice">The fleet could not be loaded. Showing sample listings. Refresh to try again.</div>}
          {status !== 'error' && usingSamples && status === 'ready' && (
            <div className="notice">
              {session.admin ? 'These are sample listings so you can see how the fleet looks. Add your first car to replace them.' : 'These are sample listings. The real fleet will appear here soon.'}
            </div>
          )}

          <div className="tools">
            <div className="chips" role="group" aria-label="Car type">
              {cats.map((c) => (
                <button key={c} className="chip" type="button" aria-pressed={activeCat === c} onClick={() => setCat(c)}>
                  {c}
                </button>
              ))}
            </div>
            <label className="sortbox">
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="seats-desc">Most seats</option>
                <option value="new">Newest listed</option>
              </select>
            </label>
          </div>

          <div className="grid">
            {list.length ? (
              list.map((c) => <CarCard key={c.id} car={c} days={days} admin={session.admin} onOpen={setDetail} onEdit={(x) => setEditing({ open: true, car: x })} />)
            ) : (
              <div className="empty">No cars match this type yet. Try another type.</div>
            )}
          </div>
          <p className="msg" style={{ marginTop: 14 }} aria-live="polite">
            {list.length} {list.length === 1 ? 'car' : 'cars'}
            {activeCat !== 'All' ? ` in ${activeCat}` : ''}
          </p>
        </section>

        <section className="block" id="how" aria-labelledby="how-h" style={{ paddingTop: 0 }}>
          <div className="sec-head">
            <div>
              <p className="eyebrow">How it works</p>
              <h2 id="how-h">Three steps to the keys</h2>
            </div>
          </div>
          <ol className="steps">
            <li>
              <h3>Pick a car</h3>
              <p>Look through the photos and specs, then choose the car and dates that suit your trip.</p>
            </li>
            <li>
              <h3>Send an enquiry</h3>
              <p>Fill in a short form and send it to us. An enquiry does not reserve a car or take payment.</p>
            </li>
            <li>
              <h3>Confirm and drive</h3>
              <p>We confirm the car, dates, price and pickup with you, then hand over the keys.</p>
            </li>
          </ol>
        </section>

        <section className="block" id="faq" aria-labelledby="faq-h" style={{ paddingTop: 0 }}>
          <div className="sec-head">
            <div>
              <p className="eyebrow">Good to know</p>
              <h2 id="faq-h">Car rental FAQs</h2>
            </div>
          </div>
          <div className="faq">
            <details>
              <summary>What do I need to hire a car?</summary>
              <p>A current driver licence and photo ID. We confirm any other requirements when you enquire.</p>
            </details>
            <details>
              <summary>Does an enquiry book the car?</summary>
              <p>No. An enquiry tells us which car and dates you want. The booking is only confirmed once we reply and you agree.</p>
            </details>
            <details>
              <summary>How is the price worked out?</summary>
              <p>Each car shows a daily rate. The estimate on the page is the daily rate times the number of days you choose. The final price is confirmed with you before you pay.</p>
            </details>
            <details>
              <summary>Where do I collect the car?</summary>
              <p>Pickup and return arrangements are agreed with you when we confirm your booking.</p>
            </details>
          </div>
        </section>

        <section className="block" id="contact" aria-labelledby="contact-h" style={{ paddingTop: 0 }}>
          <div className="contact">
            <div>
              <p className="eyebrow" style={{ color: 'var(--band-orange)' }}>
                Get in touch
              </p>
              <h2 id="contact-h" style={{ margin: '10px 0 12px' }}>
                Ready when you are
              </h2>
              <p>Open any car, add your dates and prepare your enquiry. You can send it to us using the details here.</p>
            </div>
            <dl>
              {contactRows.length ? (
                contactRows.map((r) => (
                  <div key={r[0]}>
                    <dt>{r[0]}</dt>
                    <dd>{r[1]}</dd>
                  </div>
                ))
              ) : (
                <p>{session.admin ? 'No contact details yet. Use Manage fleet, then Contact details.' : 'Contact details are coming soon.'}</p>
              )}
            </dl>
          </div>
        </section>

        <footer>
          <span>&copy; {new Date().getFullYear()} SMS Car Rentals</span>
          <span>Driven by Service. Powered by Trust.</span>
        </footer>
      </div>

      <DetailDialog car={detail} from={from} to={to} contact={contact} admin={session.admin} onClose={() => setDetail(null)} />
      <EditorDialog open={editing.open} car={editing.car} onClose={() => setEditing((e) => ({ ...e, open: false }))} onSaved={() => load(session)} />
      <ImportDialog open={importing} onClose={() => setImporting(false)} onSaved={() => load(session)} />
      <ContactDialog open={editContact} contact={contact} onClose={() => setEditContact(false)} onSaved={() => load(session)} />
      <StaffDialog open={staff} onClose={() => setStaff(false)} onDone={refreshSession} />
    </>
  );
}
