//
// StepReview.js — Step 3: Review Before Payment
//
// A read-only summary of everything the user has entered so far.
// I chose to add this step between Address and Payment because:
//   1. Users often mistype their email or address and don't realize until after paying,
//      which leads to failed deliveries and support overhead.
//   2. Showing a summary with "Edit" buttons gives users confidence that they can fix
//      mistakes before committing — this reduces checkout anxiety and abandonment.
//   3. It clearly separates "entering info" from "committing to pay", which is a
//      psychological best practice in checkout UX.
// Each section has an "Edit" button that uses the returnTo mechanism in App.js to
// jump back to the relevant step and return here after saving.

import React from 'react';
import { Button } from './UI';
import { PHONE_CODES } from './StepPersonal';
import { COUNTRIES } from './StepAddress';
import { ORDER_ITEMS, SHIPPING, TAX_RATE } from './OrderSummary';

// Props:
//   - formData: { personal, address } — the data collected in steps 1 and 2
//   - onNext: advances to the Payment step
//   - onBack: goes back to the Address step
//   - onEditStep: called with a step number (0 or 1) to jump back for editing
export function StepReview({ formData, onNext, onBack, onEditStep }) {
  const { personal, address } = formData;

  // Look up the full dial code (e.g., "+961") from the stored country code ("LB")
  // so we can display the complete phone number with its international prefix.
  const phoneCountry = PHONE_CODES.find(c => c.code === personal.phoneCode);
  const phoneDisplay = phoneCountry
    ? `${phoneCountry.dial} ${personal.phone}`
    : personal.phone;

  // Determine which address fields to show for shipping. If the user checked
  // "same as billing" (the default), we display the billing_ fields in the
  // shipping section. Otherwise, we show the separate shipping_ fields.
  const shipPrefix = address.sameAsBilling !== false ? 'billing_' : 'shipping_';

  // Helper to convert a country code ("US") to its display name ("United States")
  // by looking it up in the COUNTRIES array from StepAddress.
  const countryName = (code) => {
    const found = COUNTRIES.find(c => c.code === code);
    return found ? found.name : code;
  };

  // Recompute the order total for display in the review summary.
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
