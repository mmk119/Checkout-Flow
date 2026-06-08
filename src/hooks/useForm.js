//  
// useForm.js — Custom form state management hook
//  
// Every step in the checkout (Personal, Address, Payment) needs the same form
// behavior: track values, validate on blur, show errors, validate-all on submit.
// Instead of duplicating this logic in each component, this hook encapsulates it.
//
// I chose a custom hook over a form library (Formik, React Hook Form) because:
//   1. The checkout has simple, flat forms — no nested fields, arrays, or dynamic schemas.
//   2. A ~60-line hook gives us full control with zero dependencies and no bundle bloat.
//   3. The validation strategy (blur-based, not keystroke-based) is baked in,
//      avoiding configuration overhead that libraries require.
//
// Key design decision: "touched" state per field.
// Errors only appear after the user has interacted with that field (via blur).
// This prevents showing a wall of red errors the second the page loads, which
// research shows increases form abandonment.

import { useState, useCallback } from 'react';
import { validateFields } from '../utils/validation';

// Parameters:
//   - initialValues: object of field names → default values (e.g., { email: '' })
//   - validationRules: object of field names → arrays of validator functions
// Returns: { values, errors, touched, setValue, setFieldTouched, validate, reset, setValues }
export function useForm(initialValues, validationRules) {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    // update a field and clear its error if it had one.
    // clearing on change gives the user instant feedback that
    // we noticed their correction
    const setValue = useCallback((name, value) => {
        setValues(prev => ({...prev, [name]: value }));
        if (touched[name]) {
            setErrors(prev => {
                const next = {...prev };
                delete next[name];
                return next;
            });
        }
    }, [touched]);

    // fires when the user leaves a field (blur).
    // this is where we validate — not while they're typing,
    // because mid-keystroke errors feel aggressive
    const setFieldTouched = useCallback((name) => {
        setTouched(prev => ({...prev, [name]: true }));
        if (validationRules && validationRules[name]) {
            const fieldErrors = validateFields({
                [name]: values[name] }, {
                [name]: validationRules[name] });
            setErrors(prev => ({...prev, ...fieldErrors }));
        }
    }, [values, validationRules]);

    // validate everything at once — called when user clicks "Continue" or "Place Order".
    // marks ALL fields as touched so every error becomes visible at once
    const validate = useCallback(() => {
        if (!validationRules) return true;
        const allErrors = validateFields(values, validationRules);
        setErrors(allErrors);
        const allTouched = Object.keys(validationRules).reduce(
            (acc, key) => ({...acc, [key]: true }), {}
        );
        setTouched(allTouched);
        return Object.keys(allErrors).length === 0;
    }, [values, validationRules]);

    // Resets the form to its initial state. Used when the checkout flow restarts.
    const reset = useCallback(() => {
        setValues(initialValues);
        setErrors({});
        setTouched({});
    }, [initialValues]);

    return { values, errors, touched, setValue, setFieldTouched, validate, reset, setValues };
}