import React, { useState } from 'react';
import { Field, Input, Button } from './UI';
import { useForm } from '../hooks/useForm';
import { validators } from '../utils/validation';

const RULES = {
  address1: [validators.required],
  city: [validators.required],
  state: [validators.required],
  zip: [validators.zip],
  country: [validators.required],
};

export const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'LB', name: 'Lebanon' },
  { code: 'OTHER', name: 'Other' },
];

function AddressForm({ prefix, values, errors, touched, setValue, setFieldTouched, title, autoFocusFirst }) {
  return (
    <fieldset className="address-form" aria-label={title}>
      <legend className="address-form__legend">{title}</legend>

      <Field label="Street Address" name={`${prefix}address1`} error={errors[`${prefix}address1`]} touched={touched[`${prefix}address1`]} required>
        <Input name={`${prefix}address1`} value={values[`${prefix}address1`]}
          onChange={setValue} onBlur={setFieldTouched}
          placeholder="123 Main Street" autoComplete="address-line1"
          error={errors[`${prefix}address1`]} touched={touched[`${prefix}address1`]}
          autoFocus={autoFocusFirst} />
      </Field>

      <Field label="Apartment, suite, etc." name={`${prefix}address2`} error={errors[`${prefix}address2`]} touched={touched[`${prefix}address2`]}>
        <Input name={`${prefix}address2`} value={values[`${prefix}address2`]}
          onChange={setValue} onBlur={setFieldTouched}
          placeholder="Apt 4B (optional)" autoComplete="address-line2"
          error={errors[`${prefix}address2`]} touched={touched[`${prefix}address2`]} />
      </Field>

      <div className="form-grid form-grid--2col">
        <Field label="City" name={`${prefix}city`} error={errors[`${prefix}city`]} touched={touched[`${prefix}city`]} required>
          <Input name={`${prefix}city`} value={values[`${prefix}city`]}
            onChange={setValue} onBlur={setFieldTouched}
            placeholder="New York" autoComplete="address-level2"
            error={errors[`${prefix}city`]} touched={touched[`${prefix}city`]} />
        </Field>

        <Field label="State / Province" name={`${prefix}state`} error={errors[`${prefix}state`]} touched={touched[`${prefix}state`]} required>
          <Input name={`${prefix}state`} value={values[`${prefix}state`]}
            onChange={setValue} onBlur={setFieldTouched}
            placeholder="NY" autoComplete="address-level1"
            error={errors[`${prefix}state`]} touched={touched[`${prefix}state`]} />
        </Field>
      </div>

      <div className="form-grid form-grid--2col">
        <Field label="ZIP / Postal Code" name={`${prefix}zip`} error={errors[`${prefix}zip`]} touched={touched[`${prefix}zip`]} required>
          <Input name={`${prefix}zip`} value={values[`${prefix}zip`]}
            onChange={setValue} onBlur={setFieldTouched}
            placeholder="10001" autoComplete="postal-code" inputMode="numeric" type="number"
            error={errors[`${prefix}zip`]} touched={touched[`${prefix}zip`]} />
        </Field>

        <Field label="Country" name={`${prefix}country`} error={errors[`${prefix}country`]} touched={touched[`${prefix}country`]} required>
          <div className="select-wrap">
            <select
              name={`${prefix}country`}
              value={values[`${prefix}country`]}
              onChange={e => setValue(`${prefix}country`, e.target.value)}
              onBlur={() => setFieldTouched(`${prefix}country`)}
              autoComplete="country"
              className={`input${errors[`${prefix}country`] && touched[`${prefix}country`] ? ' input--error' : ''}`}
            >
              <option value="">Select country</option>
              {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
            <span className="select-chevron" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 4.5l3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </div>
        </Field>
      </div>
    </fieldset>
  );
}

function emptyAddress(prefix) {
  return {
    [`${prefix}address1`]: '', [`${prefix}address2`]: '',
    [`${prefix}city`]: '', [`${prefix}state`]: '',
    [`${prefix}zip`]: '', [`${prefix}country`]: '',
  };
}

function prefixRules(prefix, rules) {
  return Object.fromEntries(
    Object.entries(rules).map(([key, val]) => [`${prefix}${key}`, val])
  );
}

export function StepAddress({ data, onNext, onBack }) {
  const [sameAsBilling, setSameAsBilling] = useState(true);

  const billingRules = prefixRules('billing_', RULES);
  const shippingRules = prefixRules('shipping_', RULES);
  const allRules = sameAsBilling ? billingRules : { ...billingRules, ...shippingRules };

  const initial = data || { ...emptyAddress('billing_'), ...emptyAddress('shipping_') };
  const { values, errors, touched, setValue, setFieldTouched, validate } = useForm(initial, allRules);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onNext({ ...values, sameAsBilling });
  };

  return (
    <form className="step-panel" onSubmit={handleSubmit} noValidate
      role="group" aria-labelledby="step-address-title">
      <div className="step-panel__header">
        <h2 id="step-address-title" className="step-panel__title">Where should we ship it?</h2>
        <p className="step-panel__subtitle">Enter your billing address below.</p>
      </div>

      <AddressForm prefix="billing_" title="Billing Address"
        values={values} errors={errors} touched={touched}
        setValue={setValue} setFieldTouched={setFieldTouched}
        autoFocusFirst />

      <label className="checkbox-label">
        <input type="checkbox" checked={sameAsBilling}
          onChange={e => setSameAsBilling(e.target.checked)} className="checkbox" />
        <span className="checkbox-custom" aria-hidden="true" />
        <span>Shipping address is the same as billing</span>
      </label>

      {!sameAsBilling && (
        <AddressForm prefix="shipping_" title="Shipping Address"
          values={values} errors={errors} touched={touched}
          setValue={setValue} setFieldTouched={setFieldTouched} />
      )}

      <div className="step-panel__actions step-panel__actions--row">
        <Button type="button" variant="ghost" onClick={onBack}
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}>
          Back
        </Button>
        <Button type="submit" variant="primary"
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}>
          Continue to Review
        </Button>
      </div>
    </form>
  );
}
