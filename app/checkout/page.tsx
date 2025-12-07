'use client';

import React, { useState, useMemo, useCallback, lazy, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useCartStore } from '@/store/cartStore';
import { LoadingSpinner } from './components/LoadingSpinner';
import Link from 'next/link';

const CartSummary = dynamic(() => import('./components/CartSummary').then(mod => ({ default: mod.CartSummary })), {
  loading: () => <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 h-96 animate-pulse contain-layout" />,
  ssr: false,
});

const PaymentForm = dynamic(() => import('./components/PaymentForm').then(mod => ({ default: mod.PaymentForm })), {
  loading: () => <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 h-96 animate-pulse contain-layout" />,
  ssr: false,
});

const SuccessScreen = lazy(() =>
  import('./components/SuccessScreen').then((mod) => ({ default: mod.SuccessScreen }))
);

export default function CheckoutPage() {
  const { items } = useCartStore();
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const cartTotal = useMemo(() => {
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const tax = subtotal * 0.1;
    return subtotal + tax;
  }, [items]);

  const handlePaymentSuccess = useCallback((txnId: string, cardNum: string) => {
    setTransactionId(txnId);
    setCardNumber(cardNum);
    setPaymentSuccess(true);
    setErrorMessage('');
  }, []);

  const handlePaymentError = useCallback((message: string) => {
    setErrorMessage(message);
  }, []);

  const handleReset = useCallback(() => {
    setPaymentSuccess(false);
    setTransactionId('');
    setCardNumber('');
    setErrorMessage('');
  }, []);

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="flex justify-center items-center min-h-[400px]">
              <LoadingSpinner size="lg" />
            </div>
          }
        >
          <SuccessScreen
            transactionId={transactionId}
            amount={cartTotal}
            cardNumber={cardNumber}
            onReset={handleReset}
          />
        </Suspense>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-12 contain-paint">
            <div className="text-6xl mb-4" role="img" aria-label="Empty shopping cart">🛒</div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Your cart is empty
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Add some items to your cart to proceed with checkout.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 transition-base"
              prefetch={true}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4 transition-base"
            prefetch={true}
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            Checkout
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Complete your purchase securely
          </p>
        </div>

        {errorMessage && (
          <div
            className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3 contain-paint"
            role="alert"
            aria-live="assertive"
          >
            <svg
              className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h3 className="font-semibold text-red-800 dark:text-red-200">
                Payment Failed
              </h3>
              <p className="text-red-700 dark:text-red-300 text-sm mt-1">
                {errorMessage}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="order-1 lg:order-1">
            <CartSummary />
          </div>

          <div className="order-2 lg:order-2">
            <PaymentForm
              onSuccess={handlePaymentSuccess}
              onError={handlePaymentError}
              cartTotal={cartTotal}
              cartItems={items}
            />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-gray-600 dark:text-gray-400 contain-paint">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span>Secure Checkout</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <span>256-bit Encryption</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path
                fillRule="evenodd"
                d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span>Money-back Guarantee</span>
          </div>
        </div>
      </div>
    </div>
  );
}

