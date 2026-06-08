//
// OrderSummary.js — Sidebar order breakdown
//
// Displays the items in the cart, a promo code section, and a price breakdown.
// I chose to use hardcoded product data (ORDER_ITEMS, SHIPPING, TAX_RATE) because
// this is a checkout flow demo — in production, these would come from a cart API.
// The component supports a `compact` mode (just the total) for use in tight spaces,
// and a full mode with item list, promo codes, and trust badges.

import React, { useState } from 'react';

// Inline SVG product illustrations instead of image URLs. This avoids external
// asset dependencies and loading states — the icons render instantly and scale
// to any size without pixelation.
const ProductImages = {
  turtleneck: (
    <svg viewBox="0 0 48 48" fill="none">
      <rect x="4" y="18" width="40" height="26" rx="4" fill="#e8e4de" />
      <path d="M14 18V8c0-2 2-4 4-4h12c2 0 4 2 4 4v10" stroke="#c5bfb3" strokeWidth="2" fill="none" />
      <path d="M18 4v6M30 4v6" stroke="#c5bfb3" strokeWidth="1.5" />
      <rect x="14" y="26" width="20" height="2" rx="1" fill="#c5bfb3" opacity="0.5" />
      <rect x="14" y="32" width="20" height="2" rx="1" fill="#c5bfb3" opacity="0.3" />
      <rect x="14" y="38" width="12" height="2" rx="1" fill="#c5bfb3" opacity="0.2" />
    </svg>
  ),
  trousers: (
    <svg viewBox="0 0 48 48" fill="none">
      <path d="M12 4h24v12l-4 28h-6l-2-24-2 24h-6L12 16V4z" fill="#d4cfc4" />
      <rect x="12" y="4" width="24" height="6" rx="1" fill="#c5bfb3" />
      <line x1="24" y1="16" x2="24" y2="44" stroke="#b8b1a3" strokeWidth="1" opacity="0.5" />
      <rect x="16" y="7" width="4" height="1.5" rx="0.75" fill="#a89f90" opacity="0.6" />
    </svg>
  ),
  cardHolder: (
    <svg viewBox="0 0 48 48" fill="none">
      <rect x="6" y="10" width="36" height="28" rx="4" fill="#8B6914" />
      <rect x="6" y="10" width="36" height="8" rx="4" fill="#a07d2e" />
      <rect x="10" y="24" width="16" height="2" rx="1" fill="#a07d2e" opacity="0.7" />
      <rect x="10" y="30" width="10" height="2" rx="1" fill="#a07d2e" opacity="0.5" />
      <path d="M6 14h36" stroke="#725a10" strokeWidth="0.5" opacity="0.3" />
      <rect x="32" y="28" width="6" height="6" rx="3" fill="#a07d2e" opacity="0.4" />
    </svg>
  ),
};

// Mock cart data. Each item has a unique id, display info, quantity, unit price,
// and a key into ProductImages for its illustration.
const ORDER_ITEMS = [
  { id: 1, name: 'Merino Wool Turtleneck', variant: 'Ivory / M', qty: 1, price: 148, image: 'turtleneck' },
  { id: 2, name: 'Tailored Linen Trousers', variant: 'Sand / 32', qty: 1, price: 210, image: 'trousers' },
  { id: 3, name: 'Leather Card Holder', variant: 'Cognac', qty: 2, price: 65, image: 'cardHolder' },
];

// Flat shipping rate and tax percentage. Kept as constants at module level so they
// can be imported by other components (e.g., StepReview, App) that need to compute
// the total independently.
const SHIPPING = 12;
const TAX_RATE = 0.08;

// The main order summary component.
// `compact` mode renders just the total line — used when space is tight.
// Full mode shows the item list, promo code input, price breakdown, and trust badges.
// I chose to manage promo code state locally (not in App) because it's purely a
// display concern — the promo doesn't affect other steps or the checkout data model.
export function OrderSummary({ compact = false }) {
  // Promo code has 3 states: collapsed (promoOpen=false), open input, or applied.
  // This tri-state approach avoids showing an empty input by default, keeping the
  // summary clean until the user explicitly asks to enter a code.
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoStatus, setPromoStatus] = useState(null); // null | 'valid' | 'invalid'

  const subtotal = ORDER_ITEMS.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;

  // Hardcoded promo: "SAVE10" gives 10% off. In production this would hit an API.
  // The discount is derived from promoStatus so it automatically resets to 0
  // when the promo is removed.
  const discount = promoStatus === 'valid'
    ? Math.round(subtotal * 0.1 * 100) / 100
    : 0;
  const total = subtotal + SHIPPING + tax - discount;

  // Validates the entered promo code (case-insensitive, trimmed).
  // Sets promoStatus to 'valid' or 'invalid', which drives both the discount
  // calculation above and the UI state (success badge vs. error message).
  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'SAVE10') {
      setPromoStatus('valid');
    } else {
      setPromoStatus('invalid');
    }
  };

  if (compact) {
    return (
      <div className="order-summary order-summary--compact">
        <div className="order-summary__total-line">
          <span>Order Total</span>
          <strong>${total.toFixed(2)}</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="order-summary">
      <h2 className="order-summary__title">Your Order</h2>

      <ul className="order-items" aria-label="Items in your order">
        {ORDER_ITEMS.map(item => (
          <li key={item.id} className="order-item">
            <div className="order-item__img" aria-hidden="true">
              {ProductImages[item.image]}
              {item.qty > 1 && (
                <div className="order-item__qty" aria-label={`Quantity: ${item.qty}`}>
                  {item.qty}
                </div>
              )}
            </div>
            <div className="order-item__info">
              <p className="order-item__name">{item.name}</p>
              <p className="order-item__variant">{item.variant}</p>
            </div>
            <p className="order-item__price">${(item.price * item.qty).toFixed(2)}</p>
          </li>
        ))}
      </ul>

      {/* promo code section */}
      <div className="promo-section">
        {!promoOpen && promoStatus !== 'valid' ? (
          <button className="promo-section__toggle" onClick={() => setPromoOpen(true)}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M1 5.5L5.5 1l1 1L3 5.5h10v1.5H3l3.5 3.5-1 1L1 7V5.5z" fill="currentColor"/>
            </svg>
            Have a promo code?
          </button>
        ) : promoStatus === 'valid' ? (
          <div className="promo-section__applied">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="6" fill="var(--success)" fillOpacity="0.15"/>
              <path d="M4.5 7l2 2 3.5-3.5" stroke="var(--success)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span><strong>SAVE10</strong> applied &mdash; 10% off</span>
            <button className="promo-section__remove" onClick={() => { setPromoStatus(null); setPromoCode(''); setPromoOpen(false); }}>
              Remove
            </button>
          </div>
        ) : (
          <div className="promo-section__form">
            <input
              type="text"
              value={promoCode}
              onChange={e => { setPromoCode(e.target.value); setPromoStatus(null); }}
              placeholder="Enter code"
              className={`promo-section__input${promoStatus === 'invalid' ? ' promo-section__input--error' : ''}`}
              onKeyDown={e => e.key === 'Enter' && handleApplyPromo()}
            />
            <button className="promo-section__apply" onClick={handleApplyPromo}>Apply</button>
          </div>
        )}
        {promoStatus === 'invalid' && (
          <p className="promo-section__error">That code isn't valid. Try SAVE10!</p>
        )}
      </div>

      <div className="order-totals" role="table" aria-label="Price breakdown">
        <div className="order-totals__row" role="row">
          <span role="cell">Subtotal</span>
          <span role="cell">${subtotal.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="order-totals__row order-totals__row--discount" role="row">
            <span role="cell">Discount (10%)</span>
            <span role="cell">-${discount.toFixed(2)}</span>
          </div>
        )}
        <div className="order-totals__row" role="row">
          <span role="cell">Shipping</span>
          <span role="cell">${SHIPPING.toFixed(2)}</span>
        </div>
        <div className="order-totals__row" role="row">
          <span role="cell">Tax (8%)</span>
          <span role="cell">${tax.toFixed(2)}</span>
        </div>
        <div className="order-totals__row order-totals__row--total" role="row">
          <strong role="cell">Total</strong>
          <strong role="cell">${total.toFixed(2)}</strong>
        </div>
      </div>

      <div className="order-summary__trust">
        <TrustBadge icon="lock" label="256-bit SSL encryption" />
        <TrustBadge icon="return" label="Free 30-day returns" />
        <TrustBadge icon="ship" label="Ships in 1-3 business days" />
      </div>
    </div>
  );
}

// Trust badges shown at the bottom of the order summary (SSL, returns, shipping).
// These are purely visual reassurance elements — studies show trust indicators near
// the order total reduce cart abandonment. Each badge is an icon + label pair.
function TrustBadge({ icon, label }) {
  const svgs = {
    lock: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="2" y="6" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M4.5 6V4.5a2.5 2.5 0 015 0V6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
    return: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7h8a2 2 0 100-4H6M2 7l2.5-2.5M2 7l2.5 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    ship: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="4" width="8" height="6" rx="1" stroke="currentColor" strokeWidth="1.1"/><path d="M9 6h2.5l1.5 2v2h-4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/><circle cx="4" cy="11" r="1.2" stroke="currentColor" strokeWidth="1.1"/><circle cx="11" cy="11" r="1.2" stroke="currentColor" strokeWidth="1.1"/></svg>,
  };
  return (
    <div className="trust-badge">
      <span className="trust-badge__icon" aria-hidden="true">{svgs[icon]}</span>
      <span>{label}</span>
    </div>
  );
}

export { ORDER_ITEMS, SHIPPING, TAX_RATE };
