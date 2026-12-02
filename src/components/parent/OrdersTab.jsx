import { useState } from 'react';
import { formatKES } from '../../data/products';
import { checkout, useFamily, wishTotal } from '../../utils/family';

/**
 * Checkout approved wishes and show past orders.
 */
export default function OrdersTab() {
  const state = useFamily();
  const approved = state.wishes.filter((wish) => wish.status === 'approved');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [payment, setPayment] = useState('mpesa');
  const [message, setMessage] = useState('');

  const handleCheckout = (event) => {
    event.preventDefault();
    if (approved.length === 0) {
      setMessage('Approve some wishes first in the Wishes tab.');
      return;
    }
    const order = checkout({ name, phone, area, payment });
    if (order) {
      setMessage(`Order ${order.number} placed! Total ${formatKES(order.total)}.`);
      setName('');
      setPhone('');
      setArea('');
    } else {
      setMessage('Could not place the order.');
    }
  };

  return (
    <section className="pz-stack">
      <div className="pz-card">
        <h2>Checkout</h2>
        <p>
          {approved.length === 0
            ? 'No approved wishes waiting to be ordered.'
            : `${approved.length} approved wish${approved.length === 1 ? '' : 'es'} · ${formatKES(wishTotal(approved))}`}
        </p>

        <form className="pz-form" onSubmit={handleCheckout}>
          <label>
            Delivery name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Phone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </label>
          <label>
            Area / estate
            <input value={area} onChange={(e) => setArea(e.target.value)} required />
          </label>
          <label>
            Payment
            <select value={payment} onChange={(e) => setPayment(e.target.value)}>
              <option value="mpesa">M-Pesa</option>
              <option value="card">Card</option>
              <option value="cash">Cash on delivery</option>
            </select>
          </label>
          {message && <p className="pz-note" role="status">{message}</p>}
          <button type="submit" className="pz-btn" disabled={approved.length === 0}>
            Place order
          </button>
        </form>
      </div>

      <div className="pz-card">
        <h2>Past orders</h2>
        {state.orders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <ul className="pz-plain-list">
            {state.orders.map((order) => (
              <li key={order.id}>
                <strong>{order.number}</strong> · {formatKES(order.total)} · {order.status}
                <div className="pz-muted">
                  {order.items.map((item) => `${item.name} × ${item.qty}`).join(', ')}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
