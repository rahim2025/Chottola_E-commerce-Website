import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaShoppingCart } from 'react-icons/fa';

const ProductCard = memo(({ product, onAddToCart }) => {
  const price = product.discountPrice || product.price;
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const ratingAverage = Number(product.ratings?.average ?? product.averageRating ?? 0);
  const ratingCount = Number(product.ratings?.count ?? product.totalReviews ?? 0);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-lg">
      {hasDiscount && (
        <span className="absolute left-2 top-2 z-10 rounded-full bg-danger-500 px-2 py-0.5 text-xs font-bold text-white">
          {Math.round((1 - product.discountPrice / product.price) * 100)}% off
        </span>
      )}

      {/* Whole product on white: bottles and packets are not cropped */}
      <Link to={`/products/${product._id}`} className="block aspect-square bg-white p-3">
        <img
          src={product.images?.[0]?.url || '/placeholder.jpg'}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
        />
      </Link>

      <div className="flex flex-1 flex-col border-t border-gray-100 p-3">
        <Link to={`/products/${product._id}`}>
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-brand-ink hover:text-primary-500">
            {product.name}
          </h3>
        </Link>

        {ratingCount > 0 && (
          <p className="mt-1 flex items-center gap-1 text-xs text-text-muted">
            <FaStar aria-hidden="true" className="text-brand-gold" />
            {ratingAverage.toFixed(1)} ({ratingCount})
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
          <span className="text-lg font-bold text-brand-navy">৳{price}</span>
          {hasDiscount && (
            <span className="text-xs text-text-muted line-through">৳{product.price}</span>
          )}
        </div>

        <button
          onClick={() => onAddToCart(product)}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-primary-500 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
        >
          <FaShoppingCart aria-hidden="true" className="text-xs" />
          Add to cart
        </button>
      </div>
    </article>
  );
}, (prevProps, nextProps) => {
  // Return true if props are equal (skip re-render), false otherwise
  return prevProps.product._id === nextProps.product._id &&
         prevProps.product.price === nextProps.product.price &&
         prevProps.product.discountPrice === nextProps.product.discountPrice;
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
