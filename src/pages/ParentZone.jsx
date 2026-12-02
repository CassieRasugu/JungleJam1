import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ParentLogin, ParentSetup } from '../components/parent/ParentAuth';
import WishInbox from '../components/parent/WishInbox';
import OrdersTab from '../components/parent/OrdersTab';
import BookingTab from '../components/parent/BookingTab';
import FamilyTab from '../components/parent/FamilyTab';
import { parentLogout, useFamily, useParentSession } from '../utils/family';
import './ParentZone.css';

const TABS = [
  { id: 'wishes', label: 'Wishes' },
  { id: 'orders', label: 'Orders' },
  { id: 'book', label: 'Book an event' },
  { id: 'family', label: 'Family' },
];

/**
 * Parent Zone: a calmer, more grown-up version of the Jungle Jam look.
 * Set up (first time / new guardian) -> sign in -> wishes, orders, bookings and family settings.
 */
function ParentZone() {
  const state = useFamily();
  const signedIn = useParentSession();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState('wishes');
  const wantsSetup = params.get('setup') === '1';
  const hasFamilies = (state.families?.length || 0) > 0;

  const newWishes = state.wishes.filter((wish) => wish.status === 'sent').length;

  let body;
  if ((!hasFamilies || wantsSetup) && !signedIn) {
    body = (
      <>
        <ParentSetup />
        {hasFamilies && (
          <p className="pz-switch">
            Already have a family?{' '}
            <button
              type="button"
              className="pz-linkish"
              onClick={() => setParams({})}
            >
              Sign in instead
            </button>
          </p>
        )}
      </>
    );
  } else if (!signedIn) {
    body = (
      <>
        <ParentLogin />
        <p className="pz-switch">
          New grown-up on this device?{' '}
          <button
            type="button"
            className="pz-linkish"
            onClick={() => setParams({ setup: '1' })}
          >
            Become a guardian
          </button>
        </p>
      </>
    );
  } else {
    body = (
      <>
        <div className="pz-tabs" role="tablist" aria-label="Parent Zone sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`pz-tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls="pz-panel"
              className="pz-tab"
              onClick={() => setTab(item.id)}
            >
              {item.label}
              {item.id === 'wishes' && newWishes > 0 && <b className="pz-count">{newWishes}</b>}
            </button>
          ))}
        </div>

        <div id="pz-panel" role="tabpanel" aria-labelledby={`pz-tab-${tab}`}>
          {tab === 'wishes' && <WishInbox />}
          {tab === 'orders' && <OrdersTab />}
          {tab === 'book' && <BookingTab />}
          {tab === 'family' && <FamilyTab />}
        </div>
      </>
    );
  }

  return (
    <main className="pz-page">
      <header className="pz-header">
        <div className="pz-brand">
          <span className="pz-logo" aria-hidden="true">JJ</span>
          <span>
            Jungle Jam <small>Parent Zone</small>
          </span>
        </div>
        <nav className="pz-header__links" aria-label="Parent Zone">
          <Link to="/menu" className="pz-link">← Back to the kids’ menu</Link>
          {hasFamilies && signedIn && (
            <button type="button" className="pz-btn pz-btn--ghost" onClick={parentLogout}>
              Sign out
            </button>
          )}
        </nav>
      </header>

      <div className="pz-body">{body}</div>
    </main>
  );
}

export default ParentZone;
