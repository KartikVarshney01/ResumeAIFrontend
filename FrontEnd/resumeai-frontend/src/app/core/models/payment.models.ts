export interface CreateOrderRequest {
  userId: number;
  amount: number;
  planName: string;
}

export interface CreateOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  razorpayKeyId: string;
}

export interface VerifyPaymentRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface PaymentTransaction {
  id: number;
  userId: number;
  amount: number;
  planName: string;
  status: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  createdAt: string;
  updatedAt?: string;
}
