import { useState } from 'react';
import { Link } from 'react-router-dom';
import GameShell from '../components/GameShell';
import ProductImage from '../components/ProductImage';
import { CATEGORIES, PRODUCTS, formatKES } from '../data/products';
import { addToBox, currentChildId, setBoxQty, useFamily } from '../utils/family';
import './JungleFinds.css';

export default function JungleFinds() {
  const state = useFamily();
  const [category, setCategory] = useState('all');

  const childId = currentChildId(state);
  const box = state.wishes.filter((wish) => wish.childId === childId && wish.status === 'box');
  const boxCount = box.reduce((total, wish) => total + wish.qty, 0);
  const shown = category === 'all' ? PRODUCTS : PRODUCTS.filter((product) => product.category === category);

  const wishLink = (
    <Link to="/wish-box" className="jf-wishlink" aria-label={`My Wish Box, ${boxCount} items`}>
      <span aria-hidden="true">🎁</span>
      <span>My Wish Box</span>
      {boxCount > 0 && <b className="jf-badge">{boxCount}</b>}
    </Link>
  );

  return (
    <GameShell title="Jungle Finds" wide extra={wishLink}>
      <section className="jf-hero">
        <h1 className="jjg-heading">Jungle Finds</h1>
        <p className="jjg-sub">Discover something you love</p>
      </section>

      <div className="jf-chips" role="group" aria-label="Choose a group of things">
        <button
          type="button"
          className="jf-chip"
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
        >
          <span aria-hidden="true">✨</span> Everything
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className="jf-chip"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
          >
            <span aria-hidden="true">{c.emoji}</span> {c.short}
          </button>
        ))}
      </div>

      <div className="jf-grid">
        {shown.map((product) => {
          const entry = box.find((wish) => wish.productId === product.id);
          return (
            <article key={product.id} className="jf-card">
              <ProductImage product={product} />
              <h2 className="jf-name">{product.name}</h2>
              <p className="jf-blurb">{product.blurb}</p>
              <p className="jf-price">{formatKES(product.price)}</p>

              {entry ? (
                <div className="jf-stepper" role="group" aria-label={`${product.name} in my box`}>
                  <button type="button" aria-label={`One less ${product.name}`} onClick={() => setBoxQty(entry.id, entry.qty - 1)}>
                    −
                  </button>
                  <span>In my box: {entry.qty}</span>
                  <button type="button" aria-label={`One more ${product.name}`} onClick={() => setBoxQty(entry.id, entry.qty + 1)}>
                    +
                  </button>
                </div>
              ) : (
                <button type="button" className="jjg-btn jf-add" onClick={() => addToBox(product.id)}>
                  <span aria-hidden="true">❤️</span> Add to My Wish Box
                </button>
              )}
            </article>
          );
        })}
      </div>

      {boxCount > 0 && (
        <div className="jf-bar">
          <span>
            🎁 {boxCount} {boxCount === 1 ? 'wish' : 'wishes'} in your box
          </span>
          <Link to="/wish-box" className="jjg-btn">
            Look in my box
          </Link>
        </div>
      )}
    </GameShell>
  );
}
