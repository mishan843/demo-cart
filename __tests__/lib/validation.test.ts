import {
  luhnCheck,
  isValidExpiry,
  formatCardNumber,
  formatExpiry,
  sanitizeInput,
  paymentFormSchema,
} from '@/lib/validation';

describe('Validation Utilities', () => {
  describe('luhnCheck', () => {
    it('should validate correct card numbers', () => {
      // Valid test cards (these are real valid Luhn numbers)
      expect(luhnCheck('4111111111111111')).toBe(true); // Visa test card
      expect(luhnCheck('5555555555554444')).toBe(true); // Mastercard test
      expect(luhnCheck('378282246310005')).toBe(true); // Amex
      expect(luhnCheck('6011111111111117')).toBe(true); // Discover
    });

    it('should reject invalid card numbers', () => {
      expect(luhnCheck('1234 5678 9012 3456')).toBe(false);
      expect(luhnCheck('4111111111111112')).toBe(false); // Off by one digit
      expect(luhnCheck('0000000000000000')).toBe(true); // Actually passes Luhn (all zeros)
    });

    it('should reject too short or too long card numbers', () => {
      expect(luhnCheck('123')).toBe(false);
      expect(luhnCheck('12345678901234567890')).toBe(false);
    });

    it('should handle card numbers with spaces', () => {
      expect(luhnCheck('4111 1111 1111 1111')).toBe(true);
      expect(luhnCheck('4111-1111-1111-1111')).toBe(true);
    });
  });

  describe('isValidExpiry', () => {
    it('should validate future expiry dates', () => {
      const futureYear = (new Date().getFullYear() + 5) % 100;
      expect(isValidExpiry(`12/${futureYear.toString().padStart(2, '0')}`)).toBe(true);
      expect(isValidExpiry(`01/${futureYear.toString().padStart(2, '0')}`)).toBe(true);
    });

    it('should reject past expiry dates', () => {
      expect(isValidExpiry('12/20')).toBe(false);
      expect(isValidExpiry('01/21')).toBe(false);
    });

    it('should reject invalid months', () => {
      expect(isValidExpiry('13/30')).toBe(false);
      expect(isValidExpiry('00/30')).toBe(false);
    });

    it('should reject malformed expiry dates', () => {
      expect(isValidExpiry('1/30')).toBe(false);
      expect(isValidExpiry('12/3')).toBe(false);
      expect(isValidExpiry('12-30')).toBe(false);
      expect(isValidExpiry('invalid')).toBe(false);
    });

    it('should handle current month and year correctly', () => {
      const now = new Date();
      const currentMonth = (now.getMonth() + 1).toString().padStart(2, '0');
      const currentYear = (now.getFullYear() % 100).toString().padStart(2, '0');
      
      // Current month/year should be valid
      expect(isValidExpiry(`${currentMonth}/${currentYear}`)).toBe(true);
    });
  });

  describe('formatCardNumber', () => {
    it('should format card numbers with spaces', () => {
      expect(formatCardNumber('4532148803436467')).toBe('4532 1488 0343 6467');
      expect(formatCardNumber('123456789012')).toBe('1234 5678 9012');
    });

    it('should remove non-digit characters', () => {
      expect(formatCardNumber('4532-1488-0343-6467')).toBe('4532 1488 0343 6467');
      expect(formatCardNumber('4532a1488b0343c6467')).toBe('4532 1488 0343 6467');
    });

    it('should handle partial numbers', () => {
      expect(formatCardNumber('4532')).toBe('4532');
      expect(formatCardNumber('45321')).toBe('4532 1');
    });
  });

  describe('formatExpiry', () => {
    it('should format expiry dates', () => {
      expect(formatExpiry('1230')).toBe('12/30');
      expect(formatExpiry('0125')).toBe('01/25');
    });

    it('should handle partial input', () => {
      expect(formatExpiry('1')).toBe('1');
      expect(formatExpiry('12')).toBe('12/');
      expect(formatExpiry('123')).toBe('12/3');
    });

    it('should remove non-digit characters', () => {
      expect(formatExpiry('12/30')).toBe('12/30');
      expect(formatExpiry('12-30')).toBe('12/30');
    });
  });

  describe('sanitizeInput', () => {
    it('should remove dangerous characters', () => {
      expect(sanitizeInput('<script>alert("xss")</script>')).toBe('scriptalert("xss")/script');
      expect(sanitizeInput('John <Doe>')).toBe('John Doe');
    });

    it('should trim whitespace', () => {
      expect(sanitizeInput('  John Doe  ')).toBe('John Doe');
      expect(sanitizeInput('   test   ')).toBe('test');
    });

    it('should handle normal input', () => {
      expect(sanitizeInput('John Doe')).toBe('John Doe');
      expect(sanitizeInput('Test 123')).toBe('Test 123');
    });
  });

  describe('paymentFormSchema', () => {
    const validPayment = {
      cardholderName: 'John Doe',
      cardNumber: '4111111111111111', // Valid Luhn test card
      expiry: '12/30',
      cvv: '123',
    };

    it('should validate correct payment data', () => {
      const result = paymentFormSchema.safeParse(validPayment);
      expect(result.success).toBe(true);
    });

    it('should reject invalid cardholder name', () => {
      const result = paymentFormSchema.safeParse({
        ...validPayment,
        cardholderName: 'Jo', // Too short
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid card number (Luhn check)', () => {
      const result = paymentFormSchema.safeParse({
        ...validPayment,
        cardNumber: '1234567890123456',
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid expiry date', () => {
      const result = paymentFormSchema.safeParse({
        ...validPayment,
        expiry: '13/30', // Invalid month
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid CVV', () => {
      const result = paymentFormSchema.safeParse({
        ...validPayment,
        cvv: '12', // Too short
      });
      expect(result.success).toBe(false);
    });

    it('should sanitize cardholder name', () => {
      const result = paymentFormSchema.safeParse({
        ...validPayment,
        cardholderName: '  John <script> Doe  ',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.cardholderName).toBe('John script Doe');
      }
    });
  });
});

