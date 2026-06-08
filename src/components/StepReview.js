import React from 'react';
import { Button } from './UI';
import { PHONE_CODES } from './StepPersonal';
import { COUNTRIES } from './StepAddress';
import { ORDER_ITEMS, SHIPPING, TAX_RATE } from './OrderSummary';

// this step lets the user double-check everything before entering
// payment info. each section has an "Edit" button that jumps back
// to the relevant step, then returns here after saving

export function StepReview({ formData, onNext, onBack, onEditStep }) {
  const { personal, address } = formData;

  // look up the full dial code for display
  const phoneCountry = PHONE_CODES.find(c => c.code === personal.phoneCode);
  const phoneDisplay = phoneCountry
    ? `${phoneCountry.dial} ${personal.phone}`
    : personal.phone;

  // if sameAsBilling, the shipping address IS the billing address
  const shipPrefix = address.sameAsBilling !== false ? 'billing_' : 'shipping_';

  // look up country name from code
  const countryName = (code) => {
    const found = COUNTRIES.find(c => c.code === code);
    return found ? found.name : code;
  };

  // compute order total
  const subtotal = ORDER_ITEMS.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + SHIPPING + tax;

  return (
    <form className="step-panel" onSubmit={(e) => { e.preventDefault(); onNext(); }} noValidate
      role="group" aria-labelledby="step-review-title">
      <div className="step-panel__header">
        <h2 id="step-review-title" className="step-panel__title">Review Your Order</h2>
        <p className="step-panel__subtitle">Make sure everything looks good before payment.</p>
      </div>

      {/* contact info */}
      <div className="review-card">
        <div className="review-card__header">
          <h3 className="review-card__title">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M2.5 14c0-3 2.5-5 5.5-5s5.5 2 5.5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            Contact Information
          </h3>
          <button type="button" className="review-card__edit" onClick={() => onEditStep(0)}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
              <path d="M9.5 1.5l2 2-7 7H2.5v-2l7-7z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Edit
          </button>
        </div>
        <div className="review-card__body">
          <p className="review-card__line"><strong>{personal.firstName} {personal.lastName}</strong></p>
          <p className="review-card__line">{personal.email}</p>
          <p className="review-card__line">{phoneDisplay}</p>
        </div>
      </div>

      {/* shipping address — shows shipping fields if different, otherwise billing */}
      <div className="review-card">
        <div className="review-card__header">
          <h3 className="review-card__title">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="1" y="4" width="9" height="7" rx="1" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M10 6h3l2 2.5V11h-5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="4.5" cy="12.5" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
              <circle cx="12.5" cy="12.5" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
            Shipping Address
          </h3>
          <button type="button" className="review-card__edit" onClick={() => onEditStep(1)}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
              <path d="M9.5 1.5l2 2-7 7H2.5v-2l7-7z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Edit
          </button>
        </div>
        <div className="review-card__body">
          {/* if user unchecked "same as billing", show the separate shipping address */}
          <p className="review-card__line">{address[shipPrefix + 'address1']}</p>
          {address[shipPrefix + 'address2'] && <p className="review-card__line">{address[shipPrefix + 'address2']}</p>}
          <p className="review-card__line">
            {address[shipPrefix + 'city']}, {address[shipPrefix + 'state']} {address[shipPrefix + 'zip']}
          </p>
          <p className="review-card__line">{countryName(address[shipPrefix + 'country'])}</p>
          {!address.sameAsBilling && (
            <p className="review-card__line review-card__line--note">Different from billing address</p>
          )}
        </div>
      </div>

      {/* order total */}
      <div className="review-card review-card--highlight">
        <div className="review-card__header">
          <h3 className="review-card__title">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="1.5" y="3" width="13" height="10" rx="2" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M1.5 6.5h13" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
            Order Total
          </h3>
        </div>
        <div className="review-card__body">
          <div className="review-card__total-row">
            <span>{ORDER_ITEMS.length} items</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="review-card__total-row">
            <span>Shipping</span>
            <span>${SHIPPING.toFixed(2)}</span>
          </div>
          <div className="review-card__total-row">
            <span>Tax</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="review-card__total-row review-card__total-row--final">
            <strong>Total</strong>
            <strong>${total.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      <div className="step-panel__actions step-panel__actions--row">
        <Button type="button" variant="ghost" onClick={onBack}
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}>
          Back
        </Button>
        <Button type="submit" variant="primary"
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}>
          Continue to Payment
        </Button>
      </div>
    </form>
  );
}
