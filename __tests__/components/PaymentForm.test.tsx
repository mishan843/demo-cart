import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PaymentForm } from '@/app/checkout/components/PaymentForm';
import '@testing-library/jest-dom';

// Mock fetch
global.fetch = jest.fn();

describe('PaymentForm Component', () => {
  const mockOnSuccess = jest.fn();
  const mockOnError = jest.fn();
  const mockCartItems = [
    { id: '1', name: 'Item 1', price: 10, quantity: 1 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  it('should render payment form fields', () => {
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    expect(screen.getByLabelText(/cardholder name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/card number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/expiry date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/cvv/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit payment/i })).toBeInTheDocument();
  });

  it('should have submit button disabled initially', () => {
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    const submitButton = screen.getByRole('button', { name: /submit payment/i });
    expect(submitButton).toBeDisabled();
  });

  it('should validate cardholder name', async () => {
    const user = userEvent.setup();
    
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    const nameInput = screen.getByLabelText(/cardholder name/i);
    
    // Type short name
    await user.type(nameInput, 'Jo');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/name must be at least 3 characters/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  }, 10000);

  it('should validate card number with Luhn algorithm', async () => {
    const user = userEvent.setup();
    
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    const cardInput = screen.getByLabelText(/card number/i);
    
    // Type invalid card number
    await user.type(cardInput, '1234567890123456');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/invalid card number/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  }, 10000);

  it('should format card number automatically', async () => {
    const user = userEvent.setup();
    
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    const cardInput = screen.getByLabelText(/card number/i) as HTMLInputElement;
    
    await user.type(cardInput, '4111111111111111');

    await waitFor(() => {
      expect(cardInput.value).toBe('4111 1111 1111 1111');
    }, { timeout: 3000 });
  }, 10000);

  it('should validate expiry date format', async () => {
    const user = userEvent.setup();
    
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    const expiryInput = screen.getByLabelText(/expiry date/i);
    
    // Type invalid date (past date)
    await user.type(expiryInput, '1220');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/card has expired or invalid date/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  }, 10000);

  it('should validate CVV', async () => {
    const user = userEvent.setup();
    
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    const cvvInput = screen.getByLabelText(/cvv/i);
    
    // Type invalid CVV
    await user.type(cvvInput, '12');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/cvv must be 3-4 digits/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  }, 10000);

  it('should enable submit button when form is valid', async () => {
    const user = userEvent.setup();
    
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    // Fill in valid data
    await user.type(screen.getByLabelText(/cardholder name/i), 'John Doe');
    await user.type(screen.getByLabelText(/card number/i), '4111111111111111');
    await user.type(screen.getByLabelText(/expiry date/i), '1230');
    await user.type(screen.getByLabelText(/cvv/i), '123');

    await waitFor(() => {
      const submitButton = screen.getByRole('button', { name: /submit payment/i });
      expect(submitButton).not.toBeDisabled();
    }, { timeout: 10000 });
  }, 20000);

  it('should submit form and call onSuccess on successful payment', async () => {
    const user = userEvent.setup();
    
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        transactionId: 'TXN-12345',
      }),
    });

    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    // Fill in valid data
    await user.type(screen.getByLabelText(/cardholder name/i), 'John Doe');
    await user.type(screen.getByLabelText(/card number/i), '4111111111111111');
    await user.type(screen.getByLabelText(/expiry date/i), '1230');
    await user.type(screen.getByLabelText(/cvv/i), '123');

    // Wait for form to be valid
    await waitFor(() => {
      const submitButton = screen.getByRole('button', { name: /submit payment/i });
      expect(submitButton).not.toBeDisabled();
    }, { timeout: 10000 });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /submit payment/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled();
      expect(mockOnSuccess).toHaveBeenCalledWith(
        expect.stringContaining('TXN'),
        expect.stringContaining('4111')
      );
    }, { timeout: 10000 });
  }, 15000);

  it('should call onError on failed payment', async () => {
    const user = userEvent.setup();
    
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        success: false,
        message: 'Payment declined',
      }),
    });

    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    // Fill in valid data
    await user.type(screen.getByLabelText(/cardholder name/i), 'John Doe');
    await user.type(screen.getByLabelText(/card number/i), '4111111111111111');
    await user.type(screen.getByLabelText(/expiry date/i), '1230');
    await user.type(screen.getByLabelText(/cvv/i), '123');

    // Wait for form to be valid
    await waitFor(() => {
      const submitButton = screen.getByRole('button', { name: /submit payment/i });
      expect(submitButton).not.toBeDisabled();
    }, { timeout: 10000 });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /submit payment/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Payment declined');
    }, { timeout: 10000 });
  }, 15000);

  it('should show loading state during submission', async () => {
    const user = userEvent.setup();
    
    // Mock a delayed response
    (global.fetch as jest.Mock).mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: async () => ({ success: true, transactionId: 'TXN-12345' }),
      }), 1000))
    );

    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    // Fill in valid data
    await user.type(screen.getByLabelText(/cardholder name/i), 'John Doe');
    await user.type(screen.getByLabelText(/card number/i), '4111111111111111');
    await user.type(screen.getByLabelText(/expiry date/i), '1230');
    await user.type(screen.getByLabelText(/cvv/i), '123');

    // Wait for form to be valid
    await waitFor(() => {
      const submitButton = screen.getByRole('button', { name: /submit payment/i });
      expect(submitButton).not.toBeDisabled();
    }, { timeout: 10000 });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /submit payment/i });
    await user.click(submitButton);

    // Check for loading state
    await waitFor(() => {
      expect(screen.getByText(/processing payment/i)).toBeInTheDocument();
    }, { timeout: 2000 });
  }, 15000);

  it('should have proper ARIA attributes', () => {
    render(
      <PaymentForm
        onSuccess={mockOnSuccess}
        onError={mockOnError}
        cartTotal={100}
        cartItems={mockCartItems}
      />
    );

    const nameInput = screen.getByLabelText(/cardholder name/i);
    const cardInput = screen.getByLabelText(/card number/i);
    const expiryInput = screen.getByLabelText(/expiry date/i);
    const cvvInput = screen.getByLabelText(/cvv/i);

    expect(nameInput).toHaveAttribute('aria-invalid', 'false');
    expect(cardInput).toHaveAttribute('aria-invalid', 'false');
    expect(expiryInput).toHaveAttribute('aria-invalid', 'false');
    expect(cvvInput).toHaveAttribute('aria-invalid', 'false');
  });
});

