//
// StepPersonal.js — Step 1: Contact Information
//
// Collects the user's name, email, and phone number.
// I chose to separate the phone country code from the phone number input because:
//   1. Users in different countries have different dial codes — combining them in one
//      field leads to ambiguous input (is "1" a country code or the start of the number?).
//   2. A dropdown for the country code lets us display flags for quick visual recognition,
//      which is especially helpful for international users.
// The form uses the useForm hook for validation, and only shows errors after the user
// has interacted with each field (blur-based validation) to avoid overwhelming them.

import React from 'react';
import { Field, Input, Button } from './UI';
import { useForm } from '../hooks/useForm';
import { validators, formatPhone } from '../utils/validation';

// Country dial codes for the phone dropdown. Exported so StepReview can look up
// the dial code when displaying the user's phone number with its country prefix.
export const PHONE_CODES = [
  { code: 'US', dial: '+1', flag: '\u{1F1FA}\u{1F1F8}', name: 'United States' },
  { code: 'GB', dial: '+44', flag: '\u{1F1EC}\u{1F1E7}', name: 'United Kingdom' },
  { code: 'LB', dial: '+961', flag: '\u{1F1F1}\u{1F1E7}', name: 'Lebanon' },
  { code: 'CA', dial: '+1', flag: '\u{1F1E8}\u{1F1E6}', name: 'Canada' },
  { code: 'AU', dial: '+61', flag: '\u{1F1E6}\u{1F1FA}', name: 'Australia' },
  { code: 'DE', dial: '+49', flag: '\u{1F1E9}\u{1F1EA}', name: 'Germany' },
  { code: 'FR', dial: '+33', flag: '\u{1F1EB}\u{1F1F7}', name: 'France' },
  { code: 'AE', dial: '+971', flag: '\u{1F1E6}\u{1F1EA}', name: 'UAE' },
  { code: 'SA', dial: '+966', flag: '\u{1F1F8}\u{1F1E6}', name: 'Saudi Arabia' },
  { code: 'IN', dial: '+91', flag: '\u{1F1EE}\u{1F1F3}', name: 'India' },
  { code: 'EG', dial: '+20', flag: '\u{1F1EA}\u{1F1EC}', name: 'Egypt' },
  { code: 'JO', dial: '+962', flag: '\u{1F1EF}\u{1F1F4}', name: 'Jordan' },
  { code: 'BR', dial: '+55', flag: '\u{1F1E7}\u{1F1F7}', name: 'Brazil' },
  { code: 'MX', dial: '+52', flag: '\u{1F1F2}\u{1F1FD}', name: 'Mexico' },
  { code: 'JP', dial: '+81', flag: '\u{1F1EF}\u{1F1F5}', name: 'Japan' },
  { code: 'KR', dial: '+82', flag: '\u{1F1F0}\u{1F1F7}', name: 'South Korea' },
  { code: 'IT', dial: '+39', flag: '\u{1F1EE}\u{1F1F9}', name: 'Italy' },
  { code: 'ES', dial: '+34', flag: '\u{1F1EA}\u{1F1F8}', name: 'Spain' },
  { code: 'TR', dial: '+90', flag: '\u{1F1F9}\u{1F1F7}', name: 'Turkey' },
  { code: 'NG', dial: '+234', flag: '\u{1F1F3}\u{1F1EC}', name: 'Nigeria' },
];

// Validation rules for each field. Each field maps to an array of validator
// functions that run in order — the first error wins. This lets us chain
// validators (e.g., required + format check) without duplicating logic.
const RULES = {
  firstName: [validators.required],
  lastName: [validators.required],
  email: [validators.email],      // email validator already checks for empty
  phone: [validators.phone],      // phone validator already checks for empty
};

// Props:
//   - data: previously entered values (null on first visit, populated when navigating back)
//   - onNext: callback with form values when the user clicks "Continue"
export function StepPersonal({ data, onNext }) {
  // If `data` exists (user came back to this step), pre-populate the form with
  // their previous answers. Otherwise start with empty fields.
  // Default phoneCode is 'LB' (Lebanon) — the app was built for an AUB project context.
  const { values, errors, touched, setValue, setFieldTouched, validate } = useForm(
    data || { firstName: '', lastName: '', email: '', phoneCode: 'LB', phone: '' },
    RULES
  );

  // Prevents the default HTML form submission (which would reload the page),
  // runs full validation on all fields, and only calls onNext if everything passes.
  // Using a <form> with onSubmit (instead of just a button onClick) means the
  // Enter key also submits — better keyboard accessibility.
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onNext(values);
  };

  // Wraps setValue to auto-format the phone number as the user types.
  // "71123456" becomes "71 123 456" — makes long numbers easier to read and verify.
  const handlePhone = (name, raw) => {
    setValue(name, formatPhone(raw));
  };

  // Look up the selected country object to display its flag and dial code
  // in the custom dropdown display. Falls back to the first country if not found.
  const selectedCountry = PHONE_CODES.find(c => c.code === values.phoneCode) || PHONE_CODES[0];

  return (
    <form className="step-panel" onSubmit={handleSubmit} noValidate
      role="group" aria-labelledby="step-personal-title">

      <div className="step-panel__header">
        <h2 id="step-personal-title" className="step-panel__title">Who's ordering?</h2>
        <p className="step-panel__subtitle">We just need a few details to get started.</p>
      </div>

      <div className="form-grid form-grid--2col">
        <Field label="First Name" name="firstName" error={errors.firstName} touched={touched.firstName} required>
          <Input
            name="firstName" value={values.firstName}
            onChange={setValue} onBlur={setFieldTouched}
            placeholder="Jane" autoComplete="given-name"
            error={errors.firstName} touched={touched.firstName}
            autoFocus
          />
        </Field>

        <Field label="Last Name" name="lastName" error={errors.lastName} touched={touched.lastName} required>
          <Input
            name="lastName" value={values.lastName}
            onChange={setValue} onBlur={setFieldTouched}
            placeholder="Doe" autoComplete="family-name"
            error={errors.lastName} touched={touched.lastName}
          />
        </Field>
      </div>

      <Field label="Email Address" name="email" error={errors.email} touched={touched.email} required>
        <Input
          name="email" type="email" value={values.email}
          onChange={setValue} onBlur={setFieldTouched}
          placeholder="jane@example.com" autoComplete="email" inputMode="email"
          error={errors.email} touched={touched.email}
        />
      </Field>

      <Field label="Phone Number" name="phone" error={errors.phone} touched={touched.phone}
        hint="We'll only use this for delivery updates" required>
        <div className="phone-group">
          <div className="phone-group__code">
            <select
              name="phoneCode"
              value={values.phoneCode}
              onChange={e => setValue('phoneCode', e.target.value)}
              className="phone-group__select"
              aria-label="Country dial code"
            >
              {PHONE_CODES.map(c => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name} ({c.dial})
                </option>
              ))}
            </select>
            <span className="phone-group__display" aria-hidden="true">
              <span className="phone-group__flag">{selectedCountry.flag}</span>
              <span className="phone-group__dial">{selectedCountry.dial}</span>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="phone-group__chevron">
                <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </div>
          <Input
            name="phone" type="tel" value={values.phone}
            onChange={handlePhone} onBlur={setFieldTouched}
            placeholder="71 123 456" autoComplete="tel-national" inputMode="tel"
            error={errors.phone} touched={touched.phone}
          />
        </div>
      </Field>

      <div className="step-panel__actions">
        <Button type="submit" variant="primary" fullWidth
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}>
          Continue to Address
        </Button>
      </div>
    </form>
  );
}
