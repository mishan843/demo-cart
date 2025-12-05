'use client';

import React, { useState, memo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { paymentFormSchema, PaymentFormSchema } from '@/lib/validation';
import { formatCardNumber, formatExpiry } from '@/lib/validation';
import { LoadingSpinner } from './LoadingSpinner';
import { PaymentStatus } from '@/lib/types';

interface PaymentFormProps {
  onSuccess: (transactionId: string, cardNumber: string) => void;
  onError: (message: string) => void;
  cartTotal: number;
  cartItems: any[];
}
  
const PaymentFormComponent: React.FC<PaymentFormProps> = ({
  onSuccess,
  onError,
  cartTotal,
  cartItems,
}) => {
  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [showRetry, setShowRetry] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
  } = useForm<PaymentFormSchema>({
    resolver: zodResolver(paymentFormSchema),
    mode: 'onChange',
  });

  const cardNumber = watch('cardNumber');
  const expiry = watch('expiry');

  const onSubmit = async (data: PaymentFormSchema) => {
    setStatus('processing');
    setShowRetry(false);

    try {
      const paymentRequest = {
        payment: data,
        cartSummary: {
          items: cartItems,
          total: cartTotal,
          itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
        },
      };

      // Make API call to payment endpoint
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentRequest),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Payment failed. Please try again.');
      }

      // Success
      setStatus('success');
      onSuccess(result.transactionId, data.cardNumber);
    } catch (error) {
      setStatus('error');
      setShowRetry(true);
      onError(error instanceof Error ? error.message : 'An unexpected error occurred');
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setValue('cardNumber', formatted, { shouldValidate: true });
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiry(e.target.value);
    setValue('expiry', formatted, { shouldValidate: true });
  };

  const isProcessing = status === 'processing';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 contain-paint">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        Payment Information
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="cardholderName"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            Cardholder Name
          </label>
          <input
            id="cardholderName"
            type="text"
            {...register('cardholderName')}
            disabled={isProcessing}
            className={`w-full px-4 py-3 rounded-lg border ${
              errors.cardholderName
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-primary-500'
            } focus:ring-2 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
            placeholder="John Doe"
            aria-invalid={errors.cardholderName ? 'true' : 'false'}
            aria-describedby={errors.cardholderName ? 'cardholderName-error' : undefined}
            autoComplete="cc-name"
          />
          {errors.cardholderName && (
            <p
              id="cardholderName-error"
              className="mt-2 text-sm text-red-600 dark:text-red-400"
              role="alert"
            >
              {errors.cardholderName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cardNumber"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            Card Number
          </label>
          <input
            id="cardNumber"
            type="text"
            {...register('cardNumber')}
            onChange={handleCardNumberChange}
            value={cardNumber || ''}
            disabled={isProcessing}
            className={`w-full px-4 py-3 rounded-lg border font-mono ${
              errors.cardNumber
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-primary-500'
            } focus:ring-2 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            aria-invalid={errors.cardNumber ? 'true' : 'false'}
            aria-describedby={errors.cardNumber ? 'cardNumber-error' : undefined}
            autoComplete="cc-number"
          />
          {errors.cardNumber && (
            <p
              id="cardNumber-error"
              className="mt-2 text-sm text-red-600 dark:text-red-400"
              role="alert"
            >
              {errors.cardNumber.message}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Test card: 4532 1488 0343 6467
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="expiry"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Expiry Date
            </label>
            <input
              id="expiry"
              type="text"
              {...register('expiry')}
              onChange={handleExpiryChange}
              value={expiry || ''}
              disabled={isProcessing}
              className={`w-full px-4 py-3 rounded-lg border font-mono ${
                errors.expiry
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-primary-500'
              } focus:ring-2 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
              placeholder="MM/YY"
              maxLength={5}
              aria-invalid={errors.expiry ? 'true' : 'false'}
              aria-describedby={errors.expiry ? 'expiry-error' : undefined}
              autoComplete="cc-exp"
            />
            {errors.expiry && (
              <p
                id="expiry-error"
                className="mt-2 text-sm text-red-600 dark:text-red-400"
                role="alert"
              >
                {errors.expiry.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cvv"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              CVV
            </label>
            <input
              id="cvv"
              type="text"
              {...register('cvv')}
              disabled={isProcessing}
              className={`w-full px-4 py-3 rounded-lg border font-mono ${
                errors.cvv
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-primary-500'
              } focus:ring-2 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
              placeholder="123"
              maxLength={4}
              aria-invalid={errors.cvv ? 'true' : 'false'}
              aria-describedby={errors.cvv ? 'cvv-error' : undefined}
              autoComplete="cc-csc"
            />
            {errors.cvv && (
              <p
                id="cvv-error"
                className="mt-2 text-sm text-red-600 dark:text-red-400"
                role="alert"
              >
                {errors.cvv.message}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={!isValid || isProcessing}
          className={`w-full py-4 rounded-lg font-semibold text-white transition-base flex items-center justify-center gap-3 ${
            !isValid || isProcessing
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:ring-primary-300'
          }`}
          aria-label={isProcessing ? 'Processing payment' : 'Submit payment'}
          aria-busy={isProcessing}
        >
          {isProcessing ? (
            <>
              <LoadingSpinner size="sm" className="border-white border-t-transparent" />
              <span>Processing Payment...</span>
            </>
          ) : (
            'Pay Now'
          )}
        </button>

        {showRetry && status === 'error' && (
          <button
            type="submit"
            className="w-full py-3 rounded-lg font-semibold text-primary-600 border-2 border-primary-600 hover:bg-primary-50 dark:hover:bg-gray-700 transition-base"
            aria-label="Retry payment"
          >
            Retry Payment
          </button>
        )}
      </form>

      <div className="mt-6 flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
        <svg
          className="w-5 h-5 flex-shrink-0 text-green-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        <p>
          Your payment information is encrypted and secure. We do not store your card details.
        </p>
      </div>
    </div>
  );
};

export const PaymentForm = memo(PaymentFormComponent);

