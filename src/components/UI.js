//
// UI.js — Shared, reusable UI components
//
// All form-level and layout primitives live here. I centralized them in one file
// (instead of one file per component) because they're small, tightly related, and
// always used together — splitting them would just add import overhead without
// improving organization. They're designed to be "dumb" components: they receive
// all state via props and delegate all logic to the parent, making them reusable
// across every step of the checkout flow.

import React from 'react';

// Field — wraps every form input with its label, validation state, and messages.
// Three visual states: neutral (default), error (red border + message), valid (green check).
// Errors only appear after `touched` is true (the user has interacted with the field),
// preventing a wall of red errors when the page first loads.
// The valid checkmark next to the label gives positive reinforcement as the user
// fills out the form correctly — a small UX detail that builds confidence.
export function Field({ label, error, touched, hint, children, required, name }) {
  const hasError = error && touched;
  const isValid = touched && !error;

  return (
    <div className={`field${hasError ? ' field--error' : ''}${isValid ? ' field--valid' : ''}`}>
      <label className="field__label">
        {label}
        {required && <span className="field__required" aria-hidden="true"> *</span>}
        {isValid && (
          <svg className="field__valid-check" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-label="Valid">
            <circle cx="8" cy="8" r="7" fill="var(--success)" fillOpacity="0.15"/>
            <path d="M5 8.2l2.2 2.2L11.5 6" stroke="var(--success)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </label>
      {children}
      {hint && !error && <span className="field__hint">{hint}</span>}
      {hasError && (
        <div className="field__error" role="alert" id={name ? `${name}-error` : undefined}>
          <svg className="field__error-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="7" fill="var(--error)" fillOpacity="0.1"/>
            <circle cx="8" cy="8" r="7" stroke="var(--error)" strokeOpacity="0.25" strokeWidth="0.5"/>
            <path d="M8 5v4" stroke="var(--error)" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="8" cy="11.5" r="0.75" fill="var(--error)"/>
          </svg>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}


// Input — standard text input with optional suffix icon (e.g., card brand logo),
// error/valid visual styling, and full ARIA support for screen readers.
// I used onChange(name, value) instead of onChange(event) because it saves every
// consumer from writing `e => setValue(e.target.name, e.target.value)` — the name
// is already known, so passing it directly simplifies the parent's code.
// aria-invalid and aria-describedby link the input to its error message for
// assistive technology, meeting WCAG 2.1 form error identification requirements.
export function Input({ name, value, onChange, onBlur, placeholder, type = 'text',
  autoComplete, inputMode, maxLength, error, touched, suffix, ...rest }) {
  return (
    <div className={`input-wrap${suffix ? ' input-wrap--has-suffix' : ''}`}>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={e => onChange(name, e.target.value)}
        onBlur={() => onBlur && onBlur(name)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        aria-invalid={!!(error && touched)}
        aria-describedby={error && touched ? `${name}-error` : undefined}
        className={`input${error && touched ? ' input--error' : ''}${touched && !error ? ' input--valid' : ''}`}
        {...rest}
      />
      {suffix && <span className="input-suffix">{suffix}</span>}
    </div>
  );
}


// Button — two variants: "primary" (solid accent color, main CTA) and "ghost" (outlined,
// for secondary actions like "Back"). Supports a loading state that replaces the label
// with an animated spinner while keeping the button the same size — this avoids layout
// shifts during payment processing. aria-busy communicates the loading state to screen readers.
// I defaulted type to 'button' (not 'submit') so buttons inside forms don't accidentally
// trigger submission unless explicitly set to type="submit".
export function Button({ children, onClick, type = 'button', variant = 'primary',
  loading, disabled, fullWidth, icon }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`btn btn--${variant}${fullWidth ? ' btn--full' : ''}${loading ? ' btn--loading' : ''}`}
      aria-busy={loading}
    >
      {loading ? (
        <span className="btn__spinner" aria-label="Processing your order">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="40 20"/>
          </svg>
        </span>
      ) : (
        <>
          {icon && <span className="btn__icon">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
}


// StepIndicator — horizontal progress bar showing the user where they are in checkout.
// Each step dot has three states: "done" (checkmark, clickable color), "active" (pulsing
// dot, current step), or "pending" (muted, future step). Connecting lines between dots
// fill in as steps complete, giving a clear sense of progress.
// I chose a numbered dot + label design (instead of just labels or just dots) because:
//   1. Numbers communicate sequence — the user knows step 2 comes after step 1.
//   2. The checkmark replacement on completed steps gives satisfying visual feedback.
//   3. aria-current="step" tells screen readers which step is active.
export function StepIndicator({ steps, current }) {
  return (
    <nav className="steps" aria-label="Checkout progress">
      {steps.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'pending';
        return (
          <React.Fragment key={label}>
            <div
              className={`step step--${state}`}
              aria-current={state === 'active' ? 'step' : undefined}
            >
              <div className="step__dot">
                {state === 'done' ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2 6l3 3 5-5.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <span>{i + 1}</span>
                )}
              </div>
              <span className="step__label">{label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`step__line${i < current ? ' step__line--done' : ''}`} aria-hidden="true" />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}


// CardTypeIcon — small SVG logos for Visa, Mastercard, Amex, and Discover.
// Used both in the payment badges row (showing accepted cards) and as the
// suffix icon inside the card number input field (confirming detected brand).
// Inline SVGs instead of images avoid network requests and render crisply at any size.
export function CardTypeIcon({ type }) {
  const icons = {
    visa: (
      <svg viewBox="0 0 38 24" role="img" aria-label="Visa">
        <rect width="38" height="24" rx="4" fill="#1A1F71"/>
        <text x="19" y="16" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="Arial">VISA</text>
      </svg>
    ),
    mastercard: (
      <svg viewBox="0 0 38 24" role="img" aria-label="Mastercard">
        <rect width="38" height="24" rx="4" fill="#252525"/>
        <circle cx="15" cy="12" r="7" fill="#EB001B"/>
        <circle cx="23" cy="12" r="7" fill="#F79E1B"/>
        <path d="M19 6.8a7 7 0 010 10.4A7 7 0 0119 6.8z" fill="#FF5F00"/>
      </svg>
    ),
    amex: (
      <svg viewBox="0 0 38 24" role="img" aria-label="American Express">
        <rect width="38" height="24" rx="4" fill="#2E77BC"/>
        <text x="19" y="16" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold" fontFamily="Arial">AMEX</text>
      </svg>
    ),
    discover: (
      <svg viewBox="0 0 38 24" role="img" aria-label="Discover">
        <rect width="38" height="24" rx="4" fill="#F5F5F5"/>
        <circle cx="24" cy="12" r="7" fill="#F76F20"/>
        <text x="10" y="15" fill="#231F20" fontSize="6" fontWeight="bold" fontFamily="Arial">DISC</text>
      </svg>
    ),
  };
  return type ? <span className="card-icon">{icons[type]}</span> : null;
}


// CreditCardPreview — a 3D-flipping credit card that updates live as the user types.
// The front shows card number, holder name, expiry, and the detected card brand.
// When isFlipped=true (CVV field is focused), a CSS 3D transform flips it to show
// the back with the CVV value — mimicking the physical experience of flipping a card.
// I chose to include this because:
//   1. It gives users instant visual confirmation that their input is being captured correctly.
//   2. The card brand gradient changes based on detectCardType(), reinforcing that
//      the system recognized their card type.
//   3. The flip animation for CVV teaches users where to find the code on their physical card.
// The entire component is aria-hidden since it's a visual enhancement — the actual
// form inputs are the accessible interface.
export function CreditCardPreview({ cardNumber, cardName, expiry, cvv, cardType, isFlipped }) {
  const gradients = {
    visa: 'linear-gradient(135deg, #1a1f71, #3b47b0)',
    mastercard: 'linear-gradient(135deg, #eb001b, #f79e1b)',
    amex: 'linear-gradient(135deg, #2e77bc, #4fa4e0)',
    discover: 'linear-gradient(135deg, #f76f20, #ffa751)',
  };
  const defaultGradient = 'linear-gradient(135deg, #434343, #1a1a2e)';
  const bg = gradients[cardType] || defaultGradient;
  const displayNumber = cardNumber || '•••• •••• •••• ••••';

  return (
    <div className={`cc-preview${isFlipped ? ' cc-preview--flipped' : ''}`} aria-hidden="true">
      <div className="cc-preview__inner">
        <div className="cc-preview__front" style={{ background: bg }}>
          <div className="cc-preview__top-row">
            <div className="cc-preview__chip">
              <svg width="36" height="28" viewBox="0 0 36 28" fill="none">
                <rect x="0.5" y="0.5" width="35" height="27" rx="4.5" fill="#d4a843" stroke="#c9993a"/>
                <line x1="0" y1="10" x2="36" y2="10" stroke="#c9993a" strokeWidth="0.7"/>
                <line x1="0" y1="18" x2="36" y2="18" stroke="#c9993a" strokeWidth="0.7"/>
                <line x1="12" y1="0" x2="12" y2="28" stroke="#c9993a" strokeWidth="0.7"/>
                <line x1="24" y1="0" x2="24" y2="28" stroke="#c9993a" strokeWidth="0.7"/>
              </svg>
            </div>
            {cardType && <CardTypeIcon type={cardType} />}
          </div>
          <div className="cc-preview__number">{displayNumber}</div>
          <div className="cc-preview__bottom-row">
            <div>
              <div className="cc-preview__small-label">Card Holder</div>
              <div className="cc-preview__field-value">{cardName || 'YOUR NAME'}</div>
            </div>
            <div>
              <div className="cc-preview__small-label">Expires</div>
              <div className="cc-preview__field-value">{expiry || 'MM/YY'}</div>
            </div>
          </div>
        </div>

        <div className="cc-preview__back" style={{ background: bg }}>
          <div className="cc-preview__magnetic-strip" />
          <div className="cc-preview__cvv-section">
            <span className="cc-preview__cvv-label">CVV</span>
            <div className="cc-preview__cvv-value">{cvv || '•••'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}


// Confetti — celebration particles that rain down on the success screen.
// 50 randomly-sized, colored, and positioned pieces animate from top to bottom
// using CSS keyframes. Each piece gets a random delay, duration, and rotation
// so the effect looks organic rather than synchronized.
// I added this because completing a purchase is a moment worth celebrating —
// micro-animations like confetti trigger positive emotions and make the experience
// memorable, which encourages repeat purchases. aria-hidden ensures screen readers
// skip the purely decorative elements.
export function Confetti() {
  const palette = ['#635bff', '#3ecf8e', '#f7b731', '#e25c4b', '#45aaf2', '#a55eea'];
  const pieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 2.2 + Math.random() * 2,
    color: palette[Math.floor(Math.random() * palette.length)],
    width: 5 + Math.random() * 7,
    height: 3 + Math.random() * 5,
    rotation: Math.random() * 360,
  }));

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti__piece"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            backgroundColor: p.color,
            width: `${p.width}px`,
            height: `${p.height}px`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </div>
  );
}
