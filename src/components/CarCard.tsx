import { CarArt, default as Photo } from './Photo';
import { dayWord, money, title, type CarView } from '../lib/types';

interface Props {
  car: CarView;
  days: number;
  admin: boolean;
  onOpen: (c: CarView) => void;
  onEdit: (c: CarView) => void;
}

export default function CarCard({ car: c, days, admin, onOpen, onEdit }: Props) {
  const off = !c.available;
  const specs = [
    c.seats ? `${c.seats} seats` : '',
    c.bags != null ? `${c.bags} bags` : '',
    c.trans ?? '',
    c.fuel ?? '',
  ].filter(Boolean);

  return (
    <article className="card">
      <button className="media" type="button" aria-label={`View ${title(c)}`} onClick={() => onOpen(c)}>
        {c.images[0] ? <Photo path={c.images[0]} alt={title(c)} /> : <CarArt />}
        <span className="tag">{c.category || 'Car'}</span>
        {c.sample && <span className="tag sample">Sample listing</span>}
        {off && <span className="tag off">Unavailable</span>}
      </button>
      <div className="card-b">
        <h3>{title(c)}</h3>
        <div className="specs">
          {specs.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        <div className="price-row">
          <div className="price">
            {money.format(c.price)}
            <small> / day</small>
          </div>
          {days > 0 && <div className="est">About {money.format(c.price * days)} for {dayWord(days)}</div>}
        </div>
        <div className="card-actions">
          <button className="btn btn-blue" type="button" onClick={() => onOpen(c)}>
            {off ? 'View details' : 'Details and enquiry'}
          </button>
          {admin && !c.sample && (
            <button className="btn btn-ghost" type="button" onClick={() => onEdit(c)}>
              Edit
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
