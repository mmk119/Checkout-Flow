//
// StepPayment.js — Step 4: Payment Details
//
// The final data-entry step before order submission.
// Features an interactive credit card preview that updates live as the user types
// and flips to show the back when the CVV field is focused. This gives immediate
// visual feedback that helps users verify they're entering the right info, reducing
// typos and failed payment attempts.
// Card numbers are validated using the Luhn algorithm (see validation.js) and
// auto-formatted with spaces every 4 digits for readability.

import React, { useState } from 'react';
import { Field, Input, Button, CardTypeIcon, CreditCardPreview } from './UI';
import { useForm } from '../hooks/useForm';
import { validators, formatCardNumber, formatExpiry, detectCardType } from '../utils/validation';

// Validation rules for payment fields. cardNumber uses the Luhn checksum validator
// which catches most typos before hitting the payment API.
const RULES = {
  cardName: [validators.required],
  cardNumber: [validators.cardNumber],
  expiry: [validators.expiry],
  cvv: [validators.cvv],
};

// Props:
//   - data: previously entered card details (preserved if user goes back then returns)
//   - onSubmit: callback that triggers the payment API call
//   - onBack: navigates to the Review step
//   - loading: true while the payment API is in-flight (disables form, shows spinner)
export function StepPayment({ data, onSubmit, onBack, loading }) {
  const { values, errors, touched, setValue, setFieldTouched, validate } = useForm(
    data || { cardName: '', cardNumber: '', expiry: '', cvv: '' },
    RULES
  );

  // Tracks whether the CVV input is focused. When true, the credit card preview
  // flips to show the back of the card where the CVV is printed — mimicking
  // the physical action of flipping a card to find the security code.
  const [cvvFocused, setCvvFocused] = useState(false);

  // Detect the card brand (Visa, Mastercard, etc.) from the first few digits.
  // This drives the card preview gradient color and highlights the matching
  // card icon in the payment badges row.
  const cardType = detectCardType(values.cardNumber);

  // Auto-format card number ("4111111111111111" -> "4111 1111 1111 1111")
  // and expiry ("1225" -> "12/25") as the user types for better readability.
  const handleCardNumber = (name, raw) => setValue(name, formatCardNumber(raw));
  const handleExpiry = (name, raw) => setValue(name, formatExpiry(raw));

  // Guards against double-submission: if loading is true (API call in progress),
  // the submit is ignored. This prevents duplicate charges.
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!loading && validate()) onSubmit(values);
  };

  return (
    <form className="step-panel" onSubmit={handleSubmit} noValidate
      role="group" aria-labelledby="step-payment-title">
      <div className="step-panel__header">
        <h2 id="step-payment-title" className="step-panel__title">Payment Details</h2>
        <p className="step-panel__subtitle">Your information is encrypted and secure.</p>
      </div>

      <CreditCardPreview
        cardNumber={values.cardNumber} cardName={values.cardName}
        expiry={values.expiry} cvv={values.cvv}
        cardType={cardType} isFlipped={cvvFocused}
      />

      <div className="payment-badges" aria-label="Accepted payment methods">
        {['visa', 'mastercard', 'amex', 'discover'].map(type => (
          <span key={type} className={`payment-badge${cardType === type ? ' payment-badge--active' : ''}`}>
            <CardTypeIcon type={type} />
          </span>
        ))}
      </div>

      <Field label="Name on Card" name="cardName" error={errors.cardName} touched={touched.cardName} required>
        <Input
          name="cardName" value={values.cardName}
          onChange={setValue} onBlur={setFieldTouched}
          placeholder="Jane Doe" autoComplete="cc-name"
          error={errors.cardName} touched={touched.cardName}
          autoFocus
        />
      </Field>

      <Field label="Card Number" name="cardNumber" error={errors.cardNumber} touched={touched.cardNumber} required>
        <Input
          name="cardNumber" value={values.cardNumber}
          onChange={handleCardNumber} onBlur={setFieldTouched}
          placeholder="1234 5678 9012 3456" autoComplete="cc-number"
          inputMode="numeric" maxLength={23}
          error={errors.cardNumber} touched={touched.cardNumber}
          suffix={cardType ? <CardTypeIcon type={cardType} /> : (
            <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
              <rect x="0.5" y="0.5" width="19" height="15" rx="2.5" stroke="#c5cdd8"/>
              <rect y="4" width="20" height="3" fill="#c5cdd8"/>
            </svg>
          )}
        />
      </Field>

      <div className="form-grid form-grid--2col">
        <Field label="Expiry Date" name="expiry" error={errors.expiry} touched={touched.expiry} required>
          <Input
            name="expiry" value={values.expiry}
            onChange={handleExpiry} onBlur={setFieldTouched}
            placeholder="MM/YY" autoComplete="cc-exp"
            inputMode="numeric" maxLength={5}
            error={errors.expiry} touched={touched.expiry}
          />
        </Field>

        <Field label="CVV" name="cvv" error={errors.cvv} touched={touched.cvv}
          hint="3 digits on back (4 for Amex)" required>
          <Input
            name="cvv" type="password" value={values.cvv}
            onChange={setValue}
            onBlur={(name) => { setFieldTouched(name); setCvvFocused(false); }}
            onFocus={() => setCvvFocused(true)}
            placeholder="&#8226;&#8226;&#8226;"
            autoComplete="cc-csc" inputMode="numeric" maxLength={4}
            error={errors.cvv} touched={touched.cvv}
          />
        </Field>
      </div>

      <div className="security-note" role="note">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M7 1L1.5 3.5v3.75C1.5 10.44 3.92 12.88 7 13.5c3.08-.62 5.5-3.06 5.5-6.25V3.5L7 1z" stroke="currentColor" strokeWidth="1.2" fill="none"/>
          <path d="M4.5 7l1.75 1.75L9.5 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span>Secured with 256-bit TLS encryption</span>
      </div>

      <div className="step-panel__actions step-panel__actions--row">
        <Button type="button" variant="ghost" onClick={onBack} disabled={loading}
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}>
          Back
        </Button>
        <Button type="submit" variant="primary" loading={loading}
          icon={!loading ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13z" stroke="currentColor" strokeWidth="1.3"/><path d="M5.5 8l2 2 3-3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg> : undefined}>
          {loading ? 'Processing...' : 'Place Order'}
        </Button>
      </div>
    </form>
  );
}
