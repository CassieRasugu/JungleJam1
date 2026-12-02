import { getProductImage } from '../data/productImages';
import './ProductImage.css';

/**
 * Shows a product picture when one exists, otherwise a friendly emoji fallback.
 */
export default function ProductImage({ product, small = false }) {
  if (!product) {
    return (
      <div className={`pi ${small ? 'pi--small' : ''}`} aria-hidden="true">
        <span className="pi__emoji">🎁</span>
      </div>
    );
  }

  const src = getProductImage(product.id);

  return (
    <div className={`pi ${small ? 'pi--small' : ''}`} aria-hidden="true">
      {src ? (
        <img className="pi__img" src={src} alt="" />
      ) : (
        <span className="pi__emoji">{product.emoji || '🎁'}</span>
      )}
    </div>
  );
}
