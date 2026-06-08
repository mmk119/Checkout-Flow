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

// 4 steps now — added a Review step before Payment
const STEPS = ['Information', 'Address', 'Review', 'Payment'];

// mock payment API — ~85% success, ~15% failure, 2s delay
function mockProcessPayment() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      Math.random() > 0.15 ? resolve({ success: true }) : reject(new Error('Declined'));
    }, 2000);
  });
}

export default function App() {
  // 0=personal, 1=address, 2=review, 3=payment, 4=success, 5=failure
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState('forward');
  const [formData, setFormData] = useState({ personal: null, address: null, payment: null });
  const [loading, setLoading] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // when editing from the review step, we track where to return after saving.
  // without this, editing contact info would force you through address again
  const [returnTo, setReturnTo] = useState(null);

  // central navigation — sets direction for slide animation
  const goToStep = (newStep) => {
    setDirection(newStep > step ? 'forward' : 'back');
    setStep(newStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  const handleReviewNext = () => {
    goToStep(3);
  };

  // called from the review step's "Edit" buttons
  const handleEditFromReview = (targetStep) => {
    setReturnTo(2); // come back to review after editing
    goToStep(targetStep);
  };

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

  const handleReset = () => {
    setFormData({ personal: null, address: null, payment: null });
    setDirection('forward');
    setReturnTo(null);
    setStep(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isResult = step === 4 || step === 5;

  // for the sticky mobile bar
  const subtotal = ORDER_ITEMS.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + SHIPPING + tax;

  return (
    <div className="app">
      <header className="checkout-header" role="banner">
        <div className="checkout-header__inner">
          <a href="/" className="checkout-header__logo" aria-label="Velora - go to homepage">
            <svg className="logo-svg" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <path d="M14 2L26 10L14 26L2 10L14 2Z" fill="var(--accent)" />
              <path d="M6 10H22L14 26L6 10Z" fill="var(--accent-hover)" />
              <path d="M14 2L6 10H22L14 2Z" fillOpacity="0.3" fill="white" />
            </svg>
            <span>Velora</span>
          </a>
          {!isResult && (
            <button
              className="summary-toggle"
              onClick={() => setSummaryOpen(prev => !prev)}
              aria-expanded={summaryOpen}
              aria-controls="mobile-summary"
            >
              {summaryOpen ? 'Hide summary' : 'Order summary'}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d={summaryOpen ? 'M4 9l3-3 3 3' : 'M4 5l3 3 3-3'}
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
        </div>
      </header>

      <main className="checkout-main" id="main-content">
        {isResult ? (
          <div className="checkout-result">
            {step === 4 && <StepSuccess orderData={formData} onReset={handleReset} />}
            {step === 5 && <StepFailure onRetry={() => goToStep(3)} onReset={handleReset} />}
          </div>
        ) : (
          <div className="checkout-layout">
            <div className="checkout-form-col">
              <StepIndicator steps={STEPS} current={step} />

              {/* direction class drives slide-from-left vs slide-from-right animation */}
              <div className={`checkout-panel checkout-panel--${direction}`} key={step}>
                {step === 0 && (
                  <StepPersonal data={formData.personal} onNext={handlePersonalNext} />
                )}
                {step === 1 && (
                  <StepAddress
                    data={formData.address}
                    onNext={handleAddressNext}
                    onBack={() => goToStep(0)}
                  />
                )}
                {step === 2 && (
                  <StepReview
                    formData={formData}
                    onNext={handleReviewNext}
                    onBack={() => goToStep(1)}
                    onEditStep={handleEditFromReview}
                  />
                )}
                {step === 3 && (
                  <StepPayment
                    data={formData.payment}
                    onSubmit={handlePaymentSubmit}
                    onBack={() => goToStep(2)}
                    loading={loading}
                  />
                )}
              </div>
            </div>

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

      {/* sticky bar on mobile — always shows the total and current step */}
      {!isResult && (
        <div className="mobile-total-bar" aria-hidden="true">
          <div className="mobile-total-bar__left">
            <span className="mobile-total-bar__label">Total</span>
            <strong className="mobile-total-bar__amount">${total.toFixed(2)}</strong>
          </div>
          <span className="mobile-total-bar__step">Step {step + 1} of {STEPS.length}</span>
        </div>
      )}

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
