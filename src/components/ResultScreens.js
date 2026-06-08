import React, { useState } from 'react';
import { Button, Confetti } from './UI';

export function StepSuccess({ orderData, onReset }) {
  // useState so the order number stays stable across re-renders
  const [orderNumber] = useState(
    () => `ORD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  );

  return (
    <div className="result-screen result-screen--success" aria-labelledby="success-title">
      {/* confetti! because the user just bought something — let's make it feel good */}
      <Confetti />

      <div className="result-icon result-icon--success" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="30" fill="#3ecf8e" fillOpacity="0.12"/>
          <circle cx="32" cy="32" r="22" fill="#3ecf8e" fillOpacity="0.18"/>
          <path d="M20 32l8 8 16-16" stroke="#3ecf8e" strokeWidth="3.5"
            strokeLinecap="round" strokeLinejoin="round" className="checkmark-path"/>
        </svg>
      </div>

      <h1 id="success-title" className="result-screen__title">Order Confirmed!</h1>
      <p className="result-screen__subtitle">
        Thanks, <strong>{orderData?.personal?.firstName}</strong>! Your order is on its way.
      </p>

      <div className="result-screen__details">
        <div className="order-confirm-row">
          <span>Order number</span>
          <strong>{orderNumber}</strong>
        </div>
        <div className="order-confirm-row">
          <span>Confirmation sent to</span>
          <strong>{orderData?.personal?.email}</strong>
        </div>
        <div className="order-confirm-row">
          <span>Estimated delivery</span>
          <strong>3-5 business days</strong>
        </div>
      </div>

      <p className="result-screen__note">
        We sent a confirmation email with tracking details.
        Check your spam folder if you don't see it within a few minutes.
      </p>

      <Button variant="primary" onClick={onReset} fullWidth>
        Continue Shopping
      </Button>
    </div>
  );
}


export function StepFailure({ onRetry, onReset }) {
  return (
    <div className="result-screen result-screen--failure" aria-labelledby="failure-title">
      <div className="result-icon result-icon--failure" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="30" fill="#e25c4b" fillOpacity="0.1"/>
          <circle cx="32" cy="32" r="22" fill="#e25c4b" fillOpacity="0.14"/>
          <path d="M22 22l20 20M42 22L22 42" stroke="#e25c4b" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      </div>

      <h1 id="failure-title" className="result-screen__title">Payment Didn't Go Through</h1>
      <p className="result-screen__subtitle">
        Don't worry — we didn't charge your card. Here's what might have happened:
      </p>

      <div className="failure-reasons" role="list" aria-label="Possible reasons">
        {[
          'Card details might have a typo',
          'Not enough funds on the card',
          'Your bank blocked the transaction',
          'The card might be expired',
        ].map((reason, i) => (
          <div key={i} role="listitem" className="failure-reason">
            <span className="failure-reason__bullet" aria-hidden="true" />
            {reason}
          </div>
        ))}
      </div>

      <div className="result-screen__actions">
        <Button variant="primary" onClick={onRetry} fullWidth>
          Try Again
        </Button>
        <Button variant="ghost" onClick={onReset} fullWidth>
          Start Over
        </Button>
      </div>
    </div>
  );
}
