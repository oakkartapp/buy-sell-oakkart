'use client'

export interface RazorpaySuccessData {
  paymentId: string
  orderId: string
  signature: string
}

interface CheckoutOptions {
  orderId: string
  amount: number    // in paise
  keyId: string
  userName: string
  userPhone: string
  description: string
  onSuccess: (data: RazorpaySuccessData) => void
  onFailure: (error: string) => void
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-sdk')) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.id = 'razorpay-sdk'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function useRazorpayCheckout() {
  const openCheckout = async (opts: CheckoutOptions) => {
    const loaded = await loadRazorpayScript()
    if (!loaded) {
      opts.onFailure('Failed to load payment gateway. Check your connection and try again.')
      return
    }

    // Razorpay fires ondismiss even after a successful payment — guard against it
    let paymentSucceeded = false

    const options = {
      key: opts.keyId,
      amount: opts.amount,
      currency: 'INR',
      name: 'Oakkart',
      description: opts.description,
      image: '/logo.png',
      order_id: opts.orderId,
      prefill: {
        name: opts.userName,
        contact: opts.userPhone,
      },
      theme: { color: '#1A6B3C' },
      handler: (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
        paymentSucceeded = true
        opts.onSuccess({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          signature: response.razorpay_signature,
        })
      },
      modal: {
        ondismiss: () => { if (!paymentSucceeded) opts.onFailure('Payment cancelled') },
      },
    }

    // Razorpay is loaded dynamically from their CDN
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rzp = new (window as any).Razorpay(options)
    rzp.open()
  }

  return { openCheckout }
}
