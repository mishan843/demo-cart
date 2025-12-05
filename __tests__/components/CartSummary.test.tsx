import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartSummary } from '@/app/checkout/components/CartSummary';
import { useCartStore } from '@/store/cartStore';

// Mock the cart store
jest.mock('@/store/cartStore');

describe('CartSummary Component', () => {
  const mockUpdateQuantity = jest.fn();
  const mockRemoveItem = jest.fn();
  const mockGetTotal = jest.fn();

  const mockItems = [
    {
      id: '1',
      name: 'Wireless Headphones',
      price: 79.99,
      quantity: 1,
      image: '🎧',
    },
    {
      id: '2',
      name: 'USB-C Charger',
      price: 24.99,
      quantity: 2,
      image: '⚡',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    (useCartStore as unknown as jest.Mock).mockReturnValue({
      items: mockItems,
      updateQuantity: mockUpdateQuantity,
      removeItem: mockRemoveItem,
      getTotal: mockGetTotal.mockReturnValue(129.97),
    });
  });

  it('should render cart items', () => {
    render(<CartSummary />);

    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
    expect(screen.getByText('USB-C Charger')).toBeInTheDocument();
  });

  it('should display item prices', () => {
    render(<CartSummary />);

    expect(screen.getByText('$79.99 each')).toBeInTheDocument();
    expect(screen.getByText('$24.99 each')).toBeInTheDocument();
  });

  it('should display item quantities', () => {
    render(<CartSummary />);

    const quantities = screen.getAllByLabelText(/quantity:/i);
    expect(quantities[0]).toHaveTextContent('1');
    expect(quantities[1]).toHaveTextContent('2');
  });

  it('should calculate and display subtotal, tax, and total', () => {
    render(<CartSummary />);

    // Subtotal: 129.97
    expect(screen.getByText('$129.97')).toBeInTheDocument();
    
    // Tax: 10% of 129.97 = 13.00
    expect(screen.getByText('$13.00')).toBeInTheDocument();
    
    // Total: 129.97 + 13.00 = 142.97
    expect(screen.getByText('$142.97')).toBeInTheDocument();
  });

  it('should call updateQuantity when increasing quantity', async () => {
    const user = userEvent.setup();
    render(<CartSummary />);

    const increaseButtons = screen.getAllByLabelText(/increase quantity/i);
    await user.click(increaseButtons[0]);

    expect(mockUpdateQuantity).toHaveBeenCalledWith('1', 2);
  });

  it('should call updateQuantity when decreasing quantity', async () => {
    const user = userEvent.setup();
    render(<CartSummary />);

    const decreaseButtons = screen.getAllByLabelText(/decrease quantity/i);
    await user.click(decreaseButtons[1]);

    expect(mockUpdateQuantity).toHaveBeenCalledWith('2', 1);
  });

  it('should call removeItem when remove button is clicked', async () => {
    const user = userEvent.setup();
    render(<CartSummary />);

    const removeButtons = screen.getAllByLabelText(/remove .* from cart/i);
    await user.click(removeButtons[0]);

    expect(mockRemoveItem).toHaveBeenCalledWith('1');
  });

  it('should display item count', () => {
    render(<CartSummary />);

    expect(screen.getByText('3 items in cart')).toBeInTheDocument();
  });

  it('should show empty cart message when no items', () => {
    (useCartStore as unknown as jest.Mock).mockReturnValue({
      items: [],
      updateQuantity: mockUpdateQuantity,
      removeItem: mockRemoveItem,
      getTotal: mockGetTotal.mockReturnValue(0),
    });

    render(<CartSummary />);

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('should have accessible labels for quantity controls', () => {
    render(<CartSummary />);

    expect(screen.getByLabelText('Decrease quantity of Wireless Headphones')).toBeInTheDocument();
    expect(screen.getByLabelText('Increase quantity of Wireless Headphones')).toBeInTheDocument();
    expect(screen.getByLabelText('Remove Wireless Headphones from cart')).toBeInTheDocument();
  });
});

