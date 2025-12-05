'use client';

import React, { memo } from 'react';
import Link from 'next/link';
import { formatCurrency, maskCardNumber } from '@/lib/utils';

interface SuccessScreenProps {
  transactionId: string;
  amount: number;
  cardNumber: string;
  onReset: () => void;
}

const SuccessScreenComponent: React.FC<SuccessScreenProps> = ({
  transactionId,
  amount,
  cardNumber,
  onReset,
}) => {
  React.useEffect(() => {
    console.log('📊 Analytics: Payment Success', {
      transactionId,
      amount,
      timestamp: new Date().toISOString(),
    });
  }, [transactionId, amount]);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center contain-paint">
        <div className="mb-6 flex justify-center">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center animate-pulse-slow gpu-accelerated">
            <svg
              className="w-12 h-12 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
              role="img"
              aria-label="Success checkmark"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Payment Successful!
        </h1>
        
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Your payment has been processed successfully.
        </p>

        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 mb-8 text-left">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Transaction Details
          </h2>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Transaction ID:</span>
              <span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
                {transactionId}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Amount Paid:</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatCurrency(amount)}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Payment Method:</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {maskCardNumber(cardNumber)}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Date:</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {new Date().toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onReset}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 transition-base"
            aria-label="Make another payment"
            type="button"
          >
            Make Another Payment
          </button>
          
          <Link
            href="/"
            className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 focus:ring-4 focus:ring-gray-300 transition-base inline-block text-center"
            prefetch={true}
          >
            Back to Home
          </Link>
        </div>

        <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">
          A confirmation email has been sent to your registered email address.
        </p>
      </div>
    </div>
  );
};

export const SuccessScreen = memo(SuccessScreenComponent);
