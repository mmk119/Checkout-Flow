//  
// validation.js — Pure validation functions and input formatters
//  
// All validators are pure functions: value in, error string (or null) out.
// I chose this pattern (instead of a schema library like Yup or Zod) because:
//   1. The validation rules are simple — required checks, regex patterns, and one
//      algorithm (Luhn). A library would be overkill and add bundle weight.
//   2. Pure functions are trivially testable — no setup, no mocking.
//   3. Error messages are hand-written to actually help the user fix the problem
//      (e.g., "try something like jane@example.com") rather than generic messages
//      like "Invalid email" that don't tell the user what to do differently.

export const validators = {

    required: (value) => {
        if (!value || !String(value).trim()) return 'Please fill in this field';
        return null;
    },

    // not full RFC 5322 (those regexes are insane), but catches obvious
    // mistakes. real validation always happens server-side with a confirmation email
    email: (value) => {
        if (!value) return 'We need your email to send the receipt';
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!pattern.test(value)) return 'That doesn\'t look right — try something like jane@example.com';
        return null;
    },

    // just the local number part (country code is picked separately)
    phone: (value) => {
        if (!value) return 'We need your phone for delivery updates';
        const digitsOnly = value.replace(/\D/g, '');
        if (digitsOnly.length < 6) return 'Too short — enter your full local number';
        if (digitsOnly.length > 12) return 'Too long — just the local number, without the country code';
        return null;
    },

    // Luhn algorithm — the actual checksum credit cards use.
    // starting from the right, double every second digit; if >9, subtract 9.
    // sum everything up. if divisible by 10, the number is legit
    cardNumber: (value) => {
        if (!value) return 'Enter your card number to continue';
        const digits = value.replace(/\s/g, '');
        if (!/^\d+$/.test(digits)) return 'Card number should only contain digits';
        if (digits.length < 13 || digits.length > 19) return 'Card numbers are between 13 and 19 digits';

        let sum = 0;
        let shouldDouble = false;
        for (let i = digits.length - 1; i >= 0; i--) {
            let digit = parseInt(digits[i], 10);
            if (shouldDouble) {
                digit *= 2;
                if (digit > 9) digit -= 9;
            }
            sum += digit;
            shouldDouble = !shouldDouble;
        }
        if (sum % 10 !== 0) return 'This number doesn\'t pass verification — please double-check it';
        return null;
    },

    expiry: (value) => {
        if (!value) return 'Enter the expiry date from your card';
        const match = value.match(/^(\d{2})\/(\d{2})$/);
        if (!match) return 'Use MM/YY format (e.g. 12/28)';
        const month = parseInt(match[1], 10);
        const year = parseInt(match[2], 10) + 2000;
        if (month < 1 || month > 12) return 'Month must be between 01 and 12';
        const now = new Date();
        const expiryDate = new Date(year, month - 1, 1);
        if (expiryDate < new Date(now.getFullYear(), now.getMonth(), 1)) {
            return 'This card has expired — try a different one';
        }
        return null;
    },

    cvv: (value) => {
        if (!value) return 'Enter the security code from your card';
        if (!/^\d{3,4}$/.test(value)) return '3 digits on the back of your card (4 for Amex)';
        return null;
    },

    zip: (value) => {
        if (!value) return 'Postal code is required for delivery';
        const digits = String(value).replace(/\s/g, '');
        if (!/^\d+$/.test(digits)) return 'Postal code should only contain numbers';
        if (digits.length < 3) return 'Enter at least 3 digits';
        return null;
    },
};


// runs every rule per field, stops at the first error for each
export function validateFields(fields, rules) {
    const errors = {};
    for (const [field, fieldRules] of Object.entries(rules)) {
        for (const rule of fieldRules) {
            const error = rule(fields[field]);
            if (error) {
                errors[field] = error;
                break;
            }
        }
    }
    return errors;
}


// auto-format phone: "71123456" → "71 123 456"
export function formatPhone(value) {
    const digits = value.replace(/\D/g, '').slice(0, 12);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return digits.slice(0, 3) + ' ' + digits.slice(3);
    return digits.slice(0, 3) + ' ' + digits.slice(3, 6) + ' ' + digits.slice(6);
}


// "4111111111111111" → "4111 1111 1111 1111"
export function formatCardNumber(value) {
    const digits = value.replace(/\D/g, '').slice(0, 19);
    return digits.replace(/(.{4})/g, '$1 ').trim();
}


// "1225" → "12/25"
export function formatExpiry(value) {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
}


// detect card brand from the first few digits
export function detectCardType(number) {
    const digits = number.replace(/\s/g, '');
    if (/^4/.test(digits)) return 'visa';
    if (/^5[1-5]|^2[2-7]/.test(digits)) return 'mastercard';
    if (/^3[47]/.test(digits)) return 'amex';
    if (/^6/.test(digits)) return 'discover';
    return null;
}