# Checkout Flow

A frontend checkout experience built with React. It walks the user through filling in their personal info, address, and payment details, then shows them a confirmation (or error) screen. I tried to make it feel like a real e-commerce checkout — something you'd actually want to use, not just a form slapped on a page.

---

## How to Run It

You'll need Node.js (v16+) and npm.

```bash
npm install
npm start
```

That's it — opens at [http://localhost:3000](http://localhost:3000).

For a production build:
```bash
npm run build
```

---

## The Flow

```
Personal Info → Address → Review → Payment → Success / Failure
```

It's a 4-step wizard with an order summary sidebar:

1. **Personal Info** — name, email, phone (with country code picker + auto-formatting)
2. **Address** — billing + optional separate shipping
3. **Review** — summary of everything with "Edit" buttons that jump back to the right step and return
4. **Payment** — card details with a live card preview that flips for CVV
5. **Result** — success screen (with confetti!) or failure with recovery options

There's also a promo code field in the sidebar (try "SAVE10" for 10% off) and a sticky total bar on mobile.

The payment is mocked — it succeeds about 85% of the time and fails 15%, so you can see both outcomes. There's a ~2 second delay so the loading spinner is actually visible.

---

## Design Decisions

### Why a multi-step wizard?

Nobody likes staring at 15+ fields at once. Breaking it into 4 focused steps makes the whole thing feel manageable — you can see the finish line from every step. Each step is short enough that you barely need to scroll, even on mobile.

### Why validate on blur and not on every keystroke?

Showing errors while someone is still typing feels punishing — you haven't even finished yet and it's already telling you you're wrong. Validating when the user leaves the field (on blur) hits the sweet spot: feedback comes, but only after you've had a chance to type. On submit, everything validates at once so nothing slips through.

### The interactive credit card

This is probably my favorite part. As you type card details, a visual card updates in real-time on screen. When you focus the CVV field, the card flips over to show the back. It's purely cosmetic but it adds a lot of polish and helps you verify your info at a glance. The card gradient even changes based on the detected brand (Visa = dark blue, Mastercard = red-orange, Amex = teal, etc). The 3D flip is just CSS `perspective` + `transform-style: preserve-3d` — looks harder than it is.

### Review step before payment

There's a dedicated review step that shows the user's contact info, address, and order total before they enter payment details. Each section has an "Edit" button that takes you back to the right step and then automatically returns you to the review after saving. This prevents accidental orders with wrong details.

### Direction-aware step transitions

When going forward, the form slides in from the right. When going back, it slides from the left. It's a small detail but it makes navigation feel spatial and intuitive — your brain maps "forward = right" and "back = left."

### Promo code + sticky mobile bar

The order summary has a collapsible promo code field (try "SAVE10" for 10% off). On mobile, a sticky bar at the bottom always shows the total and which step you're on.

### "Same as billing" defaults to on

Most people ship to the same address they bill to. Keeping this checked by default saves the majority of users from filling out an entire second address form. The ones who need a different shipping address can uncheck it easily.

### Confetti on success

Small touch, but it makes completing a purchase feel rewarding instead of anticlimactic. It's all CSS-driven — random positions, colors, and timing generated in JS, then animated with a simple `@keyframes` fall. No animation library needed.

### Accessibility

I put real effort into making this accessible, not just "technically has aria attributes":
- Errors use `role="alert"` so screen readers announce them immediately
- Inputs have `aria-invalid` and `aria-describedby` linking to their error message
- The step indicator uses `aria-current="step"` and `aria-label`
- Focus states are clearly visible and keyboard navigation works throughout
- Color contrast meets WCAG AA standards

### No external UI library

Everything is hand-built — no Bootstrap, no Material UI, no Tailwind. This keeps the bundle lean and gives me full control over how everything looks and behaves. The tradeoff is more CSS to write, but for a project this size it's absolutely worth it.

---

## Validation

| Field | How it's validated |
| ---|    ---|
| Email | Regex pattern check (real validation happens server-side) |
| Phone | 6–12 digits (local number only, country code is separate) |
| Card number | Luhn algorithm checksum + 13–19 digit length |
| Expiry | MM/YY format + not expired |
| CVV | 3–4 digits |
| Postal code | Numeric only, at least 3 digits |

Card type (Visa, Mastercard, Amex, Discover) is auto-detected from the first few digits and the matching badge highlights.

---

## Project Structure

```
src/
├── components/
│   ├── UI.js             — reusable building blocks (Field, Input, Button, CreditCardPreview, Confetti, etc)
│   ├── OrderSummary.js   — sidebar with items and price breakdown
│   ├── StepPersonal.js   — step 1: name, email, phone
│   ├── StepAddress.js    — step 2: billing + optional shipping address
│   ├── StepReview.js     — step 3: order review with edit-and-return flow
│   ├── StepPayment.js    — step 4: card details with live card preview
│   └── ResultScreens.js  — success (with confetti) and failure screens
├── hooks/
│   └── useForm.js        — custom hook for form state, validation, and touched tracking
├── utils/
│   └── validation.js     — pure validator functions + input formatters
├── styles/
│   ├── global.css        — CSS custom properties, reset, base typography
│   └── components.css    — all component styles in one file
└── App.js                — top-level state management and step routing
```

`useForm` is the backbone — each step just declares its fields and rules, and the hook handles values, errors, touched state, blur validation, and full-form validation. The validator functions are pure (value in → error string or null out), which makes them easy to test and combine.

---

## Testing It

- Use card number **4111 1111 1111 1111** (standard Visa test number, passes Luhn)
- Any future MM/YY for expiry (e.g. 12/28)
- Any 3-digit CVV (e.g. 123)
- Submit a few times — you'll eventually hit the failure screen (~15% chance per attempt)

---

## Tech Stack

- React 18 (create-react-app)
- Plain CSS with custom properties (no preprocessor)
- No component libraries or animation dependencies
- Google Fonts (Inter)
