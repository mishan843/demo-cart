# Payment Checkout

A professional payment checkout system built with Next.js 14, TypeScript, and TailwindCSS.

## ⚡ Performance

This application is optimized for **~90 Lighthouse score** on both mobile and desktop:
- ✅ Advanced code splitting and lazy loading
- ✅ Optimized font loading with `next/font`
- ✅ CSS containment and content-visibility
- ✅ Service Worker for offline caching (PWA)
- ✅ Comprehensive resource hints and preloading
- ✅ GPU-accelerated animations
- ✅ Optimized Webpack bundling
- ✅ Production-ready compression and caching

See [PERFORMANCE_OPTIMIZATIONS.md](./PERFORMANCE_OPTIMIZATIONS.md) for detailed information.

## 📋 Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Utility-first CSS
- **React Hook Form + Zod** - Form validation
- **Zustand** - State management
- **PWA** - Progressive Web App support

## 📁 Project Structure

```
demo-cart/
├── app/
│   ├── checkout/
│   │   ├── components/         # Checkout components
│   │   │   ├── CartSummary.tsx
│   │   │   ├── PaymentForm.tsx
│   │   │   ├── SuccessScreen.tsx
│   │   │   └── LoadingSpinner.tsx
│   │   └── page.tsx           # Main checkout page
│   ├── api/payment/route.ts   # Payment API endpoint
│   ├── page.tsx               # Home page
│   └── layout.tsx             # Root layout
├── lib/
│   ├── validation.ts          # Validation schemas
│   ├── types.ts               # TypeScript types
│   └── utils.ts               # Utility functions
├── store/
│   └── cartStore.ts           # Cart state management
└── __tests__/                 # Test files
```

## 🚀 How to Run

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
```
http://localhost:3000
```

### Production Build (for testing performance)
```bash
npm run build
npm run start
```

### Run Tests
```bash
npm test
```

## 💳 How to Use Payment Form

### Step 1: Navigate to Checkout
- Click "Go to Checkout" from home page
- Or go directly to: `http://localhost:3000/checkout`

### Step 2: Review Cart
- Cart shows 3 demo items
- You can adjust quantities or remove items

### Step 3: Fill Payment Form
Use these test card details:

| Field | Value |
|-------|-------|
| **Cardholder Name** | John Doe |
| **Card Number** | `4532 1488 0343 6467` |
| **Expiry Date** | `12/30` |
| **CVV** | `123` |

### Step 4: Submit Payment
- Click "Pay Now" button
- Wait for processing
- See success confirmation

## 🧪 Test Cards

| Card Number | Result |
|-------------|--------|
| `5425 2334 3010 9903` | ✅ Success |
| `4000 0000 0000 0002` | ❌ Declined |
| `1234 5678 9012 3456` | ❌ Invalid |

## ✅ Validation Rules

- **Name**: Minimum 3 characters
- **Card**: Valid card number (Luhn algorithm)
- **Expiry**: MM/YY format, future date
- **CVV**: 3-4 digits

## ⚡ Features

- ✅ Real-time form validation
- ✅ Luhn algorithm for card verification
- ✅ Responsive design (mobile-first)
- ✅ Loading and error states
- ✅ Success confirmation screen
- ✅ Cart management (add, remove, update)
- ✅ Optimized performance (90+ Lighthouse score)

## 📝 Notes

- This is a **demo project** with mock payment processing
- No real payments are processed
- Cart data resets on page refresh (no database)
- All prices in USD

---
