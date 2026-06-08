//
// App.js — Main checkout flow orchestrator
//
// This component manages the entire multi-step checkout process.
// I chose to centralize all step navigation and form state here (rather than
// using a routing library or context) because:
//   1. A checkout flow is inherently linear — there's no deep nesting or
//      parallel routes, so React Router would add complexity without benefit.
//   2. Lifting state to the top means every step component is a pure "form renderer"
//      that receives data and calls back with results. This makes each step
//      independently testable and keeps the data flow easy to trace.
//   3. A single `step` number drives both the visible panel and the slide animation
//      direction, avoiding sync issues between separate pieces of state.

import React, { useState } from 'react';
import { StepIndicator } from './components/UI';
import { OrderSummary, ORDER_ITEMS, SHIPPING, TAX_RATE } from './components/OrderSummary';
import { StepPersonal } from './components/StepPersonal';
import { StepAddress } from './components/StepAddress';
import { StepReview } from './components/StepReview';
import { StepPayment } from './components/StepPayment';
import { StepSuccess, StepFailure } from './components/ResultScreens';
import './styles/global.css';
import './styles/components.css';

// The 4 checkout steps displayed in the progress indicator.
// A "Review" step was added between Address and Payment so users can verify
// their info before committing — this reduces payment errors and support tickets
// from users who mistyped their address or email.
const STEPS = ['Information', 'Address', 'Review', 'Payment'];

// Simulates a payment gateway API call.
// ~85% success rate and a 2-second delay mimic real-world latency and occasional
// declines, letting us test both the success and failure UI paths during development.
// In production, this would be replaced with a real payment processor (e.g., Stripe).
function mockProcessPayment() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      Math.random() > 0.15 ? resolve({ success: true }) : reject(new Error('Declined'));
    }, 2000);
  });
}

export default function App() {
  // Step indices: 0=personal info, 1=address, 2=review, 3=payment, 4=success, 5=failure.
  // Using a single numeric state instead of a string/enum because the step ordering
  // matters for the slide animation direction (forward vs. back).
  const [step, setStep] = useState(0);

  // Tracks whether the user is moving forward or backward through the flow.
  // This drives CSS slide-from-left vs. slide-from-right animations so transitions
  // feel natural — going "Back" slides the panel in from the left, not the right.
  const [direction, setDirection] = useState('forward');

  // Stores each step's form data as a separate object. Using null as the initial
  // value for each section lets us distinguish "never filled" from "filled with
  // empty strings", which is useful for pre-populating fields when the user
  // navigates back to a previously completed step.
  const [formData, setFormData] = useState({ personal: null, address: null, payment: null });

  // True while the mock payment API is in-flight. Disables the submit button and
  // shows a spinner to prevent double-submissions.
  const [loading, setLoading] = useState(false);

  // Controls the collapsible order summary on mobile. On desktop, the summary is
  // always visible in the sidebar; on mobile it collapses behind a toggle button
  // to save vertical space.
  const [summaryOpen, setSummaryOpen] = useState(false);

  // When the user clicks "Edit" from the Review step, we need to jump them back
  // to step 0 or 1, let them make changes, then return them to Review (step 2)
  // instead of advancing them to the next sequential step. Without this,
  // editing contact info would force the user through the address step again.
  const [returnTo, setReturnTo] = useState(null);

  // Central navigation function — all step transitions go through here.
  // It compares the target step with the current step to determine the animation
  // direction, then scrolls to top so the user always sees the form header.
  const goToStep = (newStep) => {
    setDirection(newStep > step ? 'forward' : 'back');
    setStep(newStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Called when the Personal Information step form is submitted.
  // Saves the data, then either returns to the Review step (if we came from
  // an "Edit" action) or advances to the Address step normally.
  const handlePersonalNext = (data) => {
    setFormData(prev => ({ ...prev, personal: data }));
    if (returnTo !== null) {
      const target = returnTo;
      setReturnTo(null);
      goToStep(target);
    } else {
      goToStep(1);
    }
  };

  // Called when the Address step form is submitted.
  // Same return-to-review logic as handlePersonalNext above.
  const handleAddressNext = (data) => {
    setFormData(prev => ({ ...prev, address: data }));
    if (returnTo !== null) {
      const target = returnTo;
      setReturnTo(null);
      goToStep(target);
    } else {
      goToStep(2);
    }
  };

  // Review step simply advances to payment — no data to save since it's read-only.
  const handleReviewNext = () => {
    goToStep(3);
  };

  // Called from the Review step's "Edit" buttons. Sets returnTo=2 (Review) so
  // that after the user saves their edits, they land back on Review rather than
  // continuing sequentially through the flow.
  const handleEditFromReview = (targetStep) => {
    setReturnTo(2);
    goToStep(targetStep);
  };

  // Handles the final payment submission. Saves payment data, calls the mock API,
  // and navigates to either the success (step 4) or failure (step 5) screen.
  // Uses setStep directly instead of goToStep because result screens don't need
  // slide animations — they have their own entrance effects.
  const handlePaymentSubmit = async (data) => {
    setFormData(prev => ({ ...prev, payment: data }));
    setLoading(true);
    try {
      await mockProcessPayment();
      setStep(4);
    } catch {
      setStep(5);
    } finally {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Resets the entire checkout flow back to step 0 with clean state.
  // Called from both the success screen ("Continue Shopping") and the
  // failure screen ("Start Over").
  const handleReset = () => {
    setFormData({ personal: null, address: null, payment: null });
    setDirection('forward');
    setReturnTo(null);
    setStep(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Result screens (success/failure) use a different layout — no sidebar,
  // no step indicator, no mobile total bar. This flag simplifies conditional rendering.
  const isResult = step === 4 || step === 5;

  // Compute the order total for the sticky mobile bar at the bottom of the screen.
  // This duplicates the calculation from OrderSummary, but intentionally — the mobile bar
  // is rendered outside the OrderSummary component and needs its own derived value.
  // Math.round(... * 100) / 100 avoids floating-point precision issues (e.g., 0.1 + 0.2).
  const subtotal = ORDER_ITEMS.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + SHIPPING + tax;

  return (
    <div className="app">
      {/* Header: brand logo and mobile order summary toggle */}
      <header className="checkout-header" role="banner">
        <div className="checkout-header__inner">
          <a href="/" className="checkout-header__logo" aria-label="Velora - go to homepage">
            {/* Inline SVG logo — renders crisply at any size without external assets */}
            <svg className="logo-svg" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <path d="M14 2L26 10L14 26L2 10L14 2Z" fill="var(--accent)" />
              <path d="M6 10H22L14 26L6 10Z" fill="var(--accent-hover)" />
              <path d="M14 2L6 10H22L14 2Z" fillOpacity="0.3" fill="white" />
            </svg>
            <span>Velora</span>
          </a>
          {/* Mobile summary toggle — hidden on result screens */}
          {!isResult && (
            <button
              className="summary-toggle"
              onClick={() => setSummaryOpen(prev => !prev)}
              aria-expanded={summaryOpen}
              aria-controls="mobile-summary"
            >
              {summaryOpen ? 'Hide summary' : 'Order summary'}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d={summaryOpen ? 'M4 9l3-3 3 3' : 'M4 5l3 3 3-3'}
                  stroke="currentColor" strokeWidth="1.5"
                  strokeLinecap="round" strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* Main content area — two layouts depending on whether we're on a result screen */}
      <main className="checkout-main" id="main-content">
        {isResult ? (
          <div className="checkout-result">
            {step === 4 && <StepSuccess orderData={formData} onReset={handleReset} />}
            {step === 5 && <StepFailure onRetry={() => goToStep(3)} onReset={handleReset} />}
          </div>
        ) : (
          <div className="checkout-layout">
            {/* Left column: step indicator + active step form */}
            <div className="checkout-form-col">
              <StepIndicator steps={STEPS} current={step} />
              {/* key={step} forces unmount/remount to trigger CSS entrance animation.
                  direction class drives slide-from-left vs slide-from-right. */}
              <div className={`checkout-panel checkout-panel--${direction}`} key={step}>
                {step === 0 && (
                  <StepPersonal data={formData.personal} onNext={handlePersonalNext} />
                )}
                {step === 1 && (
                  <StepAddress data={formData.address} onNext={handleAddressNext} onBack={() => goToStep(0)} />
                )}
                {step === 2 && (
                  <StepReview formData={formData} onNext={handleReviewNext} onBack={() => goToStep(1)} onEditStep={handleEditFromReview} />
                )}
                {step === 3 && (
                  <StepPayment data={formData.payment} onSubmit={handlePaymentSubmit} onBack={() => goToStep(2)} loading={loading} />
                )}
              </div>
            </div>

            {/* Right column: order summary sidebar (mobile: toggle-controlled, desktop: always visible) */}
            <aside
              id="mobile-summary"
              className={`checkout-summary-col${summaryOpen ? ' checkout-summary-col--open' : ''}`}
              aria-label="Order summary"
            >
              <OrderSummary />
            </aside>
          </div>
        )}
      </main>

      {/* Sticky mobile total bar — shows running total and current step on small screens */}
      {!isResult && (
        <div className="mobile-total-bar" aria-hidden="true">
          <div className="mobile-total-bar__left">
            <span className="mobile-total-bar__label">Total</span>
            <strong className="mobile-total-bar__amount">${total.toFixed(2)}</strong>
          </div>
          <span className="mobile-total-bar__step">Step {step + 1} of {STEPS.length}</span>
        </div>
      )}

      {/* Footer */}
      <footer className="checkout-footer" role="contentinfo">
        <span>&copy; 2026 Velora</span>
        <span aria-hidden="true">&middot;</span>
        <a href="/">Privacy Policy</a>
        <span aria-hidden="true">&middot;</span>
        <a href="/">Terms of Service</a>
      </footer>
    </div>
  );
}
