import ProductImage from '../ProductImage';
import { formatKES, getProduct } from '../../data/products';
import { setWishStatus, useFamily, wishTotal } from '../../utils/family';

const ACTIONS = [
  { status: 'approved', label: 'Approve' },
  { status: 'later', label: 'Maybe later' },
  { status: 'removed', label: 'Not this time' },
];

/**
 * Grown-up view of wishes kids have sent.
 */
export default function WishInbox() {
  const state = useFamily();
  const familyChildIds = new Set((state.family?.children || []).map((child) => child.id));
  const open = state.wishes.filter(
    (wish) =>
      familyChildIds.has(wish.childId) &&
      ['sent', 'approved', 'later'].includes(wish.status),
  );
  const approved = open.filter((wish) => wish.status === 'approved');

  if (open.length === 0) {
    return (
      <section className="pz-card">
        <h2>Wish inbox</h2>
        <p>No open wishes yet. When a child sends their Wish Box, they will show up here.</p>
      </section>
    );
  }

  return (
    <section className="pz-stack">
      <div className="pz-card">
        <h2>Wish inbox</h2>
        <p>
          Approved total ready to order:{' '}
          <strong>{formatKES(wishTotal(approved))}</strong>
        </p>
      </div>

      <ul className="pz-list">
        {open.map((wish) => {
          const product = getProduct(wish.productId);
          const child = state.family?.children?.find((c) => c.id === wish.childId);
          if (!product) return null;

          return (
            <li key={wish.id} className="pz-row">
              <ProductImage product={product} small />
              <div className="pz-row__info">
                <strong>
                  {product.name} × {wish.qty}
                  {wish.priority ? ' ⭐' : ''}
                </strong>
                <span>
                  {child ? `${child.avatar} ${child.nickname}` : 'A little explorer'} ·{' '}
                  {formatKES(product.price * wish.qty)} · {wish.status}
                </span>
              </div>
              <div className="pz-row__actions">
                {ACTIONS.map((action) => (
                  <button
                    key={action.status}
                    type="button"
                    className={`pz-btn pz-btn--small ${wish.status === action.status ? 'pz-btn--active' : 'pz-btn--ghost'}`}
                    onClick={() => setWishStatus(wish.id, action.status)}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
