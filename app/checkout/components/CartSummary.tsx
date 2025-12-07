'use client';

import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { useCartStore } from '@/store/cartStore';
import { formatCurrency } from '@/lib/utils';

export const CartSummary: React.FC = () => {
  const store = useCartStore();
  const { items, updateQuantity, removeItem } = store;
  
  const [, forceUpdate] = useState({});
  
  useEffect(() => {
    const unsubscribe = useCartStore.subscribe(() => {
      forceUpdate({});
    });
    return unsubscribe;
  }, []);

  const subtotal = useMemo(() => 
    items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items]
  );
  
  const tax = useMemo(() => subtotal * 0.1, [subtotal]);
  
  const finalTotal = useMemo(() => subtotal + tax, [subtotal, tax]);

  const handleUpdateQuantity = useCallback((id: string, quantity: number) => {
    updateQuantity(id, quantity);
  }, [updateQuantity]);

  const handleRemoveItem = useCallback((id: string) => {
    removeItem(id);
  }, [removeItem]);

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 contain-paint">
        <h2 className="text-2xl font-bold mb-4">Cart Summary</h2>
        <p className="text-gray-600 dark:text-gray-400">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 contain-paint">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        Cart Summary
      </h2>

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 pb-4 border-b border-gray-200 dark:border-gray-700 contain-layout"
          >
            <div className="text-4xl flex-shrink-0" role="img" aria-label={`${item.name} icon`}>
              {item.image || '📦'}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                {item.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formatCurrency(item.price)} each
              </p>

              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                  className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center font-semibold transition-base"
                  aria-label={`Decrease quantity of ${item.name}`}
                  type="button"
                >
                  -
                </button>
                
                <span
                  className="w-12 text-center font-semibold"
                  aria-label={`Quantity: ${item.quantity}`}
                >
                  {item.quantity}
                </span>
                
                <button
                  onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center font-semibold transition-base"
                  aria-label={`Increase quantity of ${item.name}`}
                  type="button"
                >
                  +
                </button>

                <button
                  onClick={() => handleRemoveItem(item.id)}
                  className="ml-2 text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-base"
                  aria-label={`Remove ${item.name} from cart`}
                  type="button"
                >
                  Remove
                </button>
              </div>
            </div>

            <div className="text-right">
              <p className="font-semibold text-gray-900 dark:text-white">
                {formatCurrency(item.price * item.quantity)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-2 border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex justify-between text-gray-600 dark:text-gray-400">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        
        <div className="flex justify-between text-gray-600 dark:text-gray-400">
          <span>Tax (10%)</span>
          <span>{formatCurrency(tax)}</span>
        </div>
        
        <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
          <span>Total</span>
          <span>{formatCurrency(finalTotal)}</span>
        </div>
      </div>

      <p className="mt-4 text-sm text-gray-600 dark:text-gray-400 text-center">
        {items.reduce((sum, item) => sum + item.quantity, 0)} items in cart
      </p>
    </div>
  );
};
