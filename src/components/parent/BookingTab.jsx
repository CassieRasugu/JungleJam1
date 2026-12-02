import { useState } from 'react';
import { SERVICES, getService } from '../../data/services';
import { formatKES } from '../../data/products';
import { bookService, useFamily } from '../../utils/family';

/**
 * Book a Jungle Jam event or activity.
 */
export default function BookingTab() {
  const state = useFamily();
  const [serviceId, setServiceId] = useState(SERVICES[0]?.id || '');
  const [date, setDate] = useState('');
  const [kids, setKids] = useState(1);
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');

  const service = getService(serviceId);
  const previewTotal = service
    ? service.perChild
      ? service.price * Math.max(1, Number(kids) || 1)
      : service.price
    : 0;

  const handleSubmit = (event) => {
    event.preventDefault();
    const booking = bookService({ serviceId, date, kids, phone, notes });
    if (booking) {
      setMessage(`Booked ${booking.number} · ${formatKES(booking.total)}`);
      setNotes('');
    } else {
      setMessage('Could not book that service. Check the details and try again.');
    }
  };

  return (
    <section className="pz-stack">
      <div className="pz-card">
        <h2>Book an event</h2>
        <form className="pz-form" onSubmit={handleSubmit}>
          <label>
            Service
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} required>
              {SERVICES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {formatKES(item.price)}
                  {item.perChild ? ' / child' : ''}
                </option>
              ))}
            </select>
          </label>
          {service && <p className="pz-muted">{service.blurb}</p>}

          <label>
            Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label>
            Number of kids
            <input
              type="number"
              min="1"
              max="30"
              value={kids}
              onChange={(e) => setKids(e.target.value)}
              required
            />
          </label>
          <label>
            Phone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </label>
          <label>
            Notes
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </label>

          <p>
            Estimated total: <strong>{formatKES(previewTotal)}</strong>
          </p>
          {message && <p className="pz-note" role="status">{message}</p>}
          <button type="submit" className="pz-btn">
            Book now
          </button>
        </form>
      </div>

      <div className="pz-card">
        <h2>Your bookings</h2>
        {state.bookings.length === 0 ? (
          <p>No bookings yet.</p>
        ) : (
          <ul className="pz-plain-list">
            {state.bookings.map((booking) => (
              <li key={booking.id}>
                <strong>{booking.number}</strong> · {booking.serviceName} · {booking.date}
                <div className="pz-muted">
                  {booking.kids} kid{booking.kids === 1 ? '' : 's'} · {formatKES(booking.total)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
