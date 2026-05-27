import Razorpay from 'razorpay'
import crypto from 'crypto'

// Server-side only — never import in client components
export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export async function createRazorpayOrder(
  amount: number, // in paise
  receipt: string,
  notes: Record<string, string> = {}
) {
  return razorpay.orders.create({
    amount,
    currency: 'INR',
    receipt,
    notes,
  })
}

// Call BEFORE updating DB — verify client-sent payment data
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = `${orderId}|${paymentId}`
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest('hex')
  return expected === signature
}

// For Razorpay webhook POST requests
export function verifyWebhookSignature(body: string, signature: string): boolean {
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest('hex')
  return expected === signature
}
