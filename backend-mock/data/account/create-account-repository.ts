import type { CreateAccountRequest, CreateAccountResult } from '~/types/account';

// Incrementing order ID counter — starts at 2000
let orderIdCounter = 2000;

function generateOrderId(): number {
  orderIdCounter += 1;
  return orderIdCounter;
}

export function createAccount(_request: CreateAccountRequest): {
  success: boolean;
  data?: CreateAccountResult;
  error?: { message: string };
} {
  const orderId = generateOrderId();

  return {
    success: true,
    data: { orderId },
  };
}
