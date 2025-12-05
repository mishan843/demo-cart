import { z } from 'zod';

export const luhnCheck = (cardNumber: string): boolean => {
  const digits = cardNumber.replace(/\D/g, '');
  
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }

  let sum = 0;  
  let isEven = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
};

export const isValidExpiry = (expiry: string): boolean => {
  const [month, year] = expiry.split('/').map((val) => val.trim());
  
  if (!month || !year || month.length !== 2 || year.length !== 2) {
    return false;
  }

  const monthNum = parseInt(month, 10);
  const yearNum = parseInt(year, 10);

  if (monthNum < 1 || monthNum > 12) {
    return false;
  }

  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;

  if (yearNum < currentYear) {
    return false;
  }

  if (yearNum === currentYear && monthNum < currentMonth) {
    return false;
  }

  return true;
};

export const formatCardNumber = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  const groups = digits.match(/.{1,4}/g);
  return groups ? groups.join(' ') : digits;
};

export const formatExpiry = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  if (digits.length >= 2) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
  }
  return digits;
};

export const sanitizeInput = (input: string): string => {
  return input
    .replace(/[<>]/g, '')
    .trim();
};

export const paymentFormSchema = z.object({
  cardholderName: z
    .string()
    .min(3, 'Name must be at least 3 characters')
    .max(100, 'Name is too long')
    .transform(sanitizeInput)
    .refine((val) => val.length >= 3, {
      message: 'Name must be at least 3 characters after sanitization',
    }),
  
  cardNumber: z
    .string()
    .min(1, 'Card number is required')
    .transform((val) => val.replace(/\s/g, ''))
    .refine((val) => /^\d{13,19}$/.test(val), {
      message: 'Card number must be 13-19 digits',
    })
    .refine(luhnCheck, {
      message: 'Invalid card number',
    }),
  
  expiry: z
    .string()
    .regex(/^\d{2}\/\d{2}$/, 'Expiry must be in MM/YY format')
    .refine(isValidExpiry, {
      message: 'Card has expired or invalid date',
    }),
  
  cvv: z
    .string()
    .regex(/^\d{3,4}$/, 'CVV must be 3-4 digits'),
});

export const cartSummarySchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      price: z.number().positive(),
      quantity: z.number().int().positive(),
    })
  ).min(1, 'Cart must have at least one item'),
  total: z.number().positive(),
  itemCount: z.number().int().positive(),
});

export const paymentRequestSchema = z.object({
  payment: paymentFormSchema,
  cartSummary: cartSummarySchema,
});

export type PaymentFormSchema = z.infer<typeof paymentFormSchema>;
export type CartSummarySchema = z.infer<typeof cartSummarySchema>;
export type PaymentRequestSchema = z.infer<typeof paymentRequestSchema>;

