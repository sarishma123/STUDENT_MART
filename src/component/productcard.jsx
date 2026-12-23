import { Heart } from 'lucide-react';

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onViewDetails,
  isPreview = false,
}) {
  return (
    <article
      className={`product-card ${product.isSold ? 'product-card--sold' : ''} ${isPreview ? 'product-card--preview' : ''}`}
      onClick={isPreview ? undefined : onViewDetails}
      onKeyDown={(event) => {
        if (!isPreview && event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          onViewDetails?.();
        }
      }}
      role={isPreview ? undefined : 'button'}
      tabIndex={isPreview ? undefined : 0}
    >
      <div className="product-card__media">
        {product.image ? (
          <img src={product.image} alt={product.title} className="product-card__image" />
        ) : (
          <span className="product-card__placeholder" aria-hidden="true">Item photo</span>
        )}

        {product.isSold && <span className="product-card__sold-tag">Sold</span>}
        {isPreview && <span className="product-card__preview-tag">Sample</span>}

        {!isPreview && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist();
            }}
            className="product-card__wishlist"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="product-card__body">
        <h3 className="product-card__title">
          {product.title}
        </h3>

        <p className="product-card__meta">
          {product.seller} • {product.posted}
        </p>

        <div className="product-card__footer">
          <span className="product-card__price">
            Rs. {product.price}
          </span>
          <span className="product-card__badge">
            {product.condition}
          </span>
        </div>
      </div>
    </article>
  );
}
