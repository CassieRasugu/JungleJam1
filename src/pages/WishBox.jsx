import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import GameShell from '../components/GameShell';
import ProductImage from '../components/ProductImage';
import { formatKES, getProduct } from '../data/products';
import {
  addToBox,
  currentChildId,
  markSeen,
  removeFromBox,
  sendBox,
  setActiveChild,
  setBoxQty,
  togglePriority,
  useFamily,
} from '../utils/family';
import './JungleFinds.css';

// Kind words for every step a wish can be in.
const STATUS = {
  sent: { emoji: '⏳', label: 'Waiting for your grown-up', tone: 'wait' },
  approved: { emoji: '🎉', label: 'Approved! Your grown-up said yes', tone: 'yes' },
  ordered: { emoji: '🚚', label: 'Ordered! It’s on its way', tone: 'yes' },
  later: { emoji: '🕒', label: 'Maybe later', tone: 'later' },
  removed: { emoji: '💛', label: 'Not this time', tone: 'no' },
};

export default function WishBox() {
  const state = useFamily();
  const [params, setParams] = useSearchParams();
  const [sentCount, setSentCount] = useState(0);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [lastRemoved, setLastRemoved] = useState(null);

  const tab = params.get('tab') === 'sent' ? 'sent' : 'box';
  const childId = currentChildId(state);
  const children = state.family?.children ?? [];
  const mine = state.wishes.filter((wish) => wish.childId === childId);
  const box = mine.filter((wish) => wish.status === 'box');
  const sent = mine.filter((wish) => wish.status !== 'box');

  // Looking at the "Sent wishes" tab means the news has been seen.
  useEffect(() => {
    if (tab === 'sent') markSeen(childId);
  }, [tab, childId]);

  const showTab = (name) => {
    setSentCount(0);
    setNeedsSetup(false);
    setParams(name === 'sent' ? { tab: 'sent' } : {});
  };

  const handleSend = () => {
    const result = sendBox();
    if (result.ok) {
      setSentCount(result.count);
      setNeedsSetup(false);
    } else if (result.reason === 'no-family') {
      setNeedsSetup(true);
    }
  };

  const handleRemove = (wish) => {
    setLastRemoved({ productId: wish.productId, qty: wish.qty });
    removeFromBox(wish.id);
  };

  const handleUndo = () => {
    if (lastRemoved) addToBox(lastRemoved.productId, lastRemoved.qty);
    setLastRemoved(null);
  };

  return (
    <GameShell title="My Wish Box" wide>
      {children.length > 1 && (
        <div className="jf-who" role="group" aria-label="Who is wishing?">
          <span>Who’s wishing?</span>
          {children.map((child) => (
            <button
              key={child.id}
              type="button"
              className="jf-chip"
              aria-pressed={child.id === childId}
              onClick={() => setActiveChild(child.id)}
            >
              <span aria-hidden="true">{child.avatar}</span> {child.nickname}
            </button>
          ))}
        </div>
      )}

      <div className="jf-tabs" role="tablist" aria-label="Wish Box views">
        <button type="button" role="tab" aria-selected={tab === 'box'} className="jf-tab" onClick={() => showTab('box')}>
          🎁 In my box
        </button>
        <button type="button" role="tab" aria-selected={tab === 'sent'} className="jf-tab" onClick={() => showTab('sent')}>
          📬 My sent wishes
        </button>
      </div>

      {tab === 'box' && sentCount > 0 && (
        <div className="jjg-card jf-party" role="status">
          <div className="jf-party__emoji" aria-hidden="true">🎉 ✨ 🎁 ✨ 🎉</div>
          <h2>Sent!</h2>
          <p>Your grown-up will see your {sentCount === 1 ? 'wish' : 'wishes'}. Fingers crossed!</p>
          <div className="jjg-btn-row">
            <Link to="/jungle-finds" className="jjg-btn">Keep exploring</Link>
            <button type="button" className="jjg-btn jjg-btn--light" onClick={() => showTab('sent')}>
              See my sent wishes
            </button>
          </div>
        </div>
      )}

      {tab === 'box' && sentCount === 0 && needsSetup && (
        <div className="jjg-card" role="status">
          <h2>Hand this to your grown-up 🧑‍🤝‍🧑</h2>
          <p>
            A grown-up needs to set up Jungle Jam first. It only takes a minute, and your wishes are
            saved and waiting.
          </p>
          <Link to="/parent-zone" className="jjg-btn">Grown-up set-up</Link>
        </div>
      )}

      {tab === 'box' && sentCount === 0 && (
        <>
          {box.length === 0 ? (
            <div className="jjg-card">
              <h2>Your box is empty</h2>
              <p>Find something you love and tap the heart button.</p>
              <Link to="/jungle-finds" className="jjg-btn">Go to Jungle Finds</Link>
            </div>
          ) : (
            <ul className="jf-list">
              {box.map((wish) => {
                const product = getProduct(wish.productId);
                return (
                  <li key={wish.id} className="jf-row">
                    <ProductImage product={product} small />
                    <div className="jf-row__info">
                      <strong>{product.name}</strong>
                      <span>{formatKES(product.price)} each</span>
                    </div>
                    <div className="jf-stepper jf-stepper--small" role="group" aria-label={`${product.name} amount`}>
                      <button type="button" aria-label={`One less ${product.name}`} onClick={() => setBoxQty(wish.id, wish.qty - 1)}>−</button>
                      <span>{wish.qty}</span>
                      <button type="button" aria-label={`One more ${product.name}`} onClick={() => setBoxQty(wish.id, wish.qty + 1)}>+</button>
                    </div>
                    <button
                      type="button"
                      className="jf-star"
                      aria-pressed={wish.priority}
                      aria-label={`Make ${product.name} my number one wish`}
                      onClick={() => togglePriority(wish.id)}
                    >
                      ⭐ <span>{wish.priority ? 'My #1 wish!' : 'My #1 wish?'}</span>
                    </button>
                    <button type="button" className="jf-remove" onClick={() => handleRemove(wish)} aria-label={`Remove ${product.name}`}>
                      🗑️
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {lastRemoved && (
            <div className="jf-undo" role="status">
              Removed {getProduct(lastRemoved.productId).name}.
              <button type="button" onClick={handleUndo}>Undo</button>
            </div>
          )}

          {box.length > 0 && (
            <div className="jf-send">
              <p>Ready? Send your wishes to your grown-up!</p>
              <button type="button" className="jjg-btn jf-send__btn" onClick={handleSend}>
                <span aria-hidden="true">🚀</span> Send to my grown-up
              </button>
            </div>
          )}
        </>
      )}

      {tab === 'sent' && (
        <>
          {sent.length === 0 ? (
            <div className="jjg-card">
              <h2>Nothing sent yet</h2>
              <p>Wishes you send to your grown-up will show up here.</p>
            </div>
          ) : (
            <ul className="jf-list">
              {sent.map((wish) => {
                const product = getProduct(wish.productId);
                const status = STATUS[wish.status];
                return (
                  <li key={wish.id} className="jf-row">
                    <ProductImage product={product} small />
                    <div className="jf-row__info">
                      <strong>{product.name} × {wish.qty}</strong>
                      <span className={`jf-status jf-status--${status.tone}`}>
                        <span aria-hidden="true">{status.emoji}</span> {status.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </GameShell>
  );
}
