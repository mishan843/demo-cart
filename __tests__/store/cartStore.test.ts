import { useCartStore } from '@/store/cartStore';
import { act } from '@testing-library/react';

describe('Cart Store', () => {
  beforeEach(() => {
    // Reset store before each test
    const store = useCartStore.getState();
    act(() => {
      store.clearCart();
      // Re-add default items
      store.addItem({
        id: '1',
        name: 'Wireless Bluetooth Headphones',
        price: 79.99,
        quantity: 1,
        image: '🎧',
      });
      store.addItem({
        id: '2',
        name: 'USB-C Fast Charger',
        price: 24.99,
        quantity: 2,
        image: '⚡',
      });
    });
  });

  describe('Initial State', () => {
    it('should have default items', () => {
      const { items } = useCartStore.getState();
      expect(items).toHaveLength(2);
    });
  });

  describe('addItem', () => {
    it('should add new item to cart', () => {
      const { addItem, items } = useCartStore.getState();
      
      act(() => {
        addItem({
          id: '3',
          name: 'Phone Case',
          price: 19.99,
          quantity: 1,
        });
      });

      const newItems = useCartStore.getState().items;
      expect(newItems).toHaveLength(3);
      expect(newItems[2].name).toBe('Phone Case');
    });

    it('should increment quantity if item already exists', () => {
      const { addItem } = useCartStore.getState();
      
      act(() => {
        addItem({
          id: '1',
          name: 'Wireless Bluetooth Headphones',
          price: 79.99,
          quantity: 1,
        });
      });

      const items = useCartStore.getState().items;
      const item = items.find(i => i.id === '1');
      expect(item?.quantity).toBe(2);
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart', () => {
      const { removeItem } = useCartStore.getState();
      
      act(() => {
        removeItem('1');
      });

      const items = useCartStore.getState().items;
      expect(items).toHaveLength(1);
      expect(items.find(i => i.id === '1')).toBeUndefined();
    });
  });

  describe('updateQuantity', () => {
    it('should update item quantity', () => {
      const { updateQuantity } = useCartStore.getState();
      
      act(() => {
        updateQuantity('1', 5);
      });

      const items = useCartStore.getState().items;
      const item = items.find(i => i.id === '1');
      expect(item?.quantity).toBe(5);
    });

    it('should remove item if quantity is 0 or less', () => {
      const { updateQuantity } = useCartStore.getState();
      
      act(() => {
        updateQuantity('1', 0);
      });

      const items = useCartStore.getState().items;
      expect(items.find(i => i.id === '1')).toBeUndefined();
    });
  });

  describe('clearCart', () => {
    it('should remove all items', () => {
      const { clearCart } = useCartStore.getState();
      
      act(() => {
        clearCart();
      });

      const items = useCartStore.getState().items;
      expect(items).toHaveLength(0);
    });
  });

  describe('getTotal', () => {
    it('should calculate correct total', () => {
      const { getTotal } = useCartStore.getState();
      
      const total = getTotal();
      // 79.99 * 1 + 24.99 * 2 = 129.97
      expect(total).toBeCloseTo(129.97, 2);
    });

    it('should return 0 for empty cart', () => {
      const { clearCart, getTotal } = useCartStore.getState();
      
      act(() => {
        clearCart();
      });

      const total = getTotal();
      expect(total).toBe(0);
    });
  });

  describe('getItemCount', () => {
    it('should return total number of items', () => {
      const { getItemCount } = useCartStore.getState();
      
      const count = getItemCount();
      // 1 + 2 = 3
      expect(count).toBe(3);
    });

    it('should return 0 for empty cart', () => {
      const { clearCart, getItemCount } = useCartStore.getState();
      
      act(() => {
        clearCart();
      });

      const count = getItemCount();
      expect(count).toBe(0);
    });
  });
});

