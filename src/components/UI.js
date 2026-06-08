import React from 'react';

// Field - wraps every form field with its label, validation state, and messages.
// three visual states: neutral (default), error (red), valid (green).
// errors only appear after the user has interacted with the field,
// and valid fields get a reassuring checkmark next to the label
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


// Input - standard text input with suffix support, error/valid styling,
// and all the aria attributes for screen readers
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


// Button - primary = solid accent, ghost = outlined.
// swaps text for a spinner during loading so the size stays stable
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


// Step Indicator - shows checkout progress, done steps get a checkmark, active pulses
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


// Card Type Icons - tiny SVGs for each card brand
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


// Credit Card Preview - live-updating visual card that flips for CVV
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


// Confetti - celebration particles on successful order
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
