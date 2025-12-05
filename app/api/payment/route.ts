import { NextRequest, NextResponse } from 'next/server';
import { paymentRequestSchema } from '@/lib/validation';
import { generateTransactionId, simulateNetworkDelay } from '@/lib/utils';
import { z } from 'zod';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validationResult = paymentRequestSchema.safeParse(body);

    if (!validationResult.success) {
      console.error('❌ Validation failed:', validationResult.error.errors);
      
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid payment information. Please check your details and try again.',
        },
        { status: 400 }
      );
    }

    const { payment, cartSummary } = validationResult.data;

    await simulateNetworkDelay(1500);

    const paymentProcessingResult = await processPayment(payment, cartSummary);

    if (!paymentProcessingResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: paymentProcessingResult.message,
        },
        { status: 400 }
      );
    }

    const transactionId = generateTransactionId();
    return NextResponse.json(
      {
        success: true,
        transactionId,
        message: 'Payment processed successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Payment processing error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'An unexpected error occurred. Please try again later.',
      },
      { status: 500 }
    );
  }
}


async function processPayment(
  payment: z.infer<typeof paymentRequestSchema>['payment'],
  cartSummary: z.infer<typeof paymentRequestSchema>['cartSummary']
): Promise<{ success: boolean; message?: string }> {

  if (cartSummary.total < 1) {
    return {
      success: false,
      message: 'Payment amount must be at least $1.00',
    };
  }

  if (cartSummary.total > 10000) {
    return {
      success: false,
      message: 'Payment amount exceeds maximum limit. Please contact support.',
    };
  }

  if (Math.random() < 0.05) {
    return {
      success: false,
      message: 'Payment declined by card issuer. Please try a different card.',
    };
  }

  const cardNumber = payment.cardNumber.replace(/\s/g, '');
  if (cardNumber === '4000000000000002') {
    return {
      success: false,
      message: 'This card has been declined. Please try a different payment method.',
    };
  }

  return {
    success: true,
  };
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

