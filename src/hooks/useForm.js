import { useState, useCallback } from 'react';
import { validateFields } from '../utils/validation';

// custom hook that handles all the repetitive form state stuff.
// each step component just passes its initial values + validation rules,
// and gets back everything it needs to render the form.
//
// the key idea: we track "touched" state per field so we only show errors
// after the user has interacted with that field. nobody wants to see
// a wall of red errors the second the page loads

export function useForm(initialValues, validationRules) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // update a field and clear its error if it had one.
  // clearing on change gives the user instant feedback that
  // we noticed their correction
  const setValue = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }, [touched]);

  // fires when the user leaves a field (blur).
  // this is where we validate — not while they're typing,
  // because mid-keystroke errors feel aggressive
  const setFieldTouched = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    if (validationRules && validationRules[name]) {
      const fieldErrors = validateFields(
        { [name]: values[name] },
        { [name]: validationRules[name] }
      );
      setErrors(prev => ({ ...prev, ...fieldErrors }));
    }
  }, [values, validationRules]);

  // validate everything at once — called when user clicks "Continue" or "Place Order".
  // marks ALL fields as touched so every error becomes visible at once
  const validate = useCallback(() => {
    if (!validationRules) return true;
    const allErrors = validateFields(values, validationRules);
    setErrors(allErrors);
    const allTouched = Object.keys(validationRules).reduce(
      (acc, key) => ({ ...acc, [key]: true }), {}
    );
    setTouched(allTouched);
    return Object.keys(allErrors).length === 0;
  }, [values, validationRules]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return { values, errors, touched, setValue, setFieldTouched, validate, reset, setValues };
}
