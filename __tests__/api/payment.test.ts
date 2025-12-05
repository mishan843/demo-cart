import { POST, GET } from '@/app/api/payment/route';

// Mock the utility functions
jest.mock('@/lib/utils', () => ({
  ...jest.requireActual('@/lib/utils'),
  simulateNetworkDelay: jest.fn(() => Promise.resolve()),
  generateTransactionId: jest.fn(() => 'TXN-TEST-123'),
}));

// Helper function to create a mock request
function createMockRequest(url: string, options: { method: string; body?: any }) {
  return {
    url,
    method: options.method,
    headers: new Map([['content-type', 'application/json']]),
    json: async () => options.body,
  } as any;
}

describe('Payment API Route', () => {
  const validPaymentData = {
    payment: {
      cardholderName: 'John Doe',
      cardNumber: '4111111111111111', // Valid Luhn test card
      expiry: '12/30',
      cvv: '123',
    },
    cartSummary: {
      items: [
        { id: '1', name: 'Item 1', price: 50, quantity: 2 },
      ],
      total: 100,
      itemCount: 2,
    },
  };

  describe('POST /api/payment', () => {
    it('should process valid payment successfully', async () => {
      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: validPaymentData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.transactionId).toBe('TXN-TEST-123');
    });

    it('should reject invalid cardholder name', async () => {
      const invalidData = {
        ...validPaymentData,
        payment: {
          ...validPaymentData.payment,
          cardholderName: 'Jo', // Too short
        },
      };

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: invalidData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.message).toContain('Invalid payment information');
    });

    it('should reject invalid card number (Luhn check)', async () => {
      const invalidData = {
        ...validPaymentData,
        payment: {
          ...validPaymentData.payment,
          cardNumber: '1234567890123456',
        },
      };

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: invalidData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
    });

    it('should reject expired card', async () => {
      const invalidData = {
        ...validPaymentData,
        payment: {
          ...validPaymentData.payment,
          expiry: '12/20', // Expired
        },
      };

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: invalidData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
    });

    it('should reject invalid CVV', async () => {
      const invalidData = {
        ...validPaymentData,
        payment: {
          ...validPaymentData.payment,
          cvv: '12', // Too short
        },
      };

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: invalidData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
    });

    it('should reject payment below minimum amount', async () => {
      const invalidData = {
        ...validPaymentData,
        cartSummary: {
          ...validPaymentData.cartSummary,
          total: 0.5, // Below minimum
        },
      };

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: invalidData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.message).toContain('$1.00');
    });

    it('should reject payment above maximum amount', async () => {
      const invalidData = {
        ...validPaymentData,
        cartSummary: {
          ...validPaymentData.cartSummary,
          total: 15000, // Above maximum
        },
      };

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: invalidData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.message).toContain('maximum');
    });

    it('should reject test card that always fails', async () => {
      const invalidData = {
        ...validPaymentData,
        payment: {
          ...validPaymentData.payment,
          cardNumber: '4000000000000002', // Test card that always fails
        },
      };

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: invalidData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.message).toContain('declined');
    });

    it('should handle malformed JSON', async () => {
      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: null,
      });

      const response = await POST(request);
      const data = await response.json();

      // API returns 500 for JSON parse errors
      expect(response.status).toBe(500);
      expect(data.success).toBe(false);
    });

    it('should validate empty cart', async () => {
      const invalidData = {
        ...validPaymentData,
        cartSummary: {
          items: [],
          total: 0,
          itemCount: 0,
        },
      };

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: invalidData,
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.message).toContain('Invalid payment information');
    });
  });

  describe('Unsupported HTTP Methods', () => {
    it('should reject GET requests', async () => {
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(405);
      expect(data.error).toContain('Method not allowed');
    });
  });

  describe('Security', () => {
    it('should not log sensitive card information', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      const consoleErrorSpy = jest.spyOn(console, 'error');

      const request = createMockRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: validPaymentData,
      });

      await POST(request);

      // Check that card number and CVV are not logged
      const allLogs = [
        ...consoleSpy.mock.calls.flat(),
        ...consoleErrorSpy.mock.calls.flat(),
      ].join(' ');

      expect(allLogs).not.toContain(validPaymentData.payment.cardNumber);
      expect(allLogs).not.toContain(validPaymentData.payment.cvv);

      consoleSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });
  });
});
