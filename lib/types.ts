
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export interface PaymentFormData {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
}

export interface PaymentRequest {
  payment: PaymentFormData;
  cartSummary: {
    items: CartItem[];
    total: number;
    itemCount: number;
  };
}

export interface PaymentResponse {
  success: boolean;
  message?: string;
  transactionId?: string;
}

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'error';

