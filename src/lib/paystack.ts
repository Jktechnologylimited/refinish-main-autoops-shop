// src/lib/paystack.ts
const SECRET = process.env.PAYSTACK_SECRET_KEY!
const BASE = "https://api.paystack.co"
const headers = () => ({ Authorization: `Bearer ${SECRET}`, "Content-Type": "application/json" })

export async function initializeTransaction(params: {
  email: string; amount: number; reference: string
  metadata?: Record<string, unknown>; callbackUrl?: string
}) {
  const res = await fetch(`${BASE}/transaction/initialize`, {
    method: "POST", headers: headers(),
    body: JSON.stringify({
      email: params.email,
      amount: Math.round(params.amount * 100),
      reference: params.reference,
      metadata: params.metadata,
      callback_url: params.callbackUrl || `${process.env.NEXT_PUBLIC_APP_URL}/order-confirmed`,
    }),
  })
  const data = await res.json()
  if (!data.status) throw new Error(data.message)
  return data.data as { authorization_url: string; access_code: string; reference: string }
}

export async function verifyTransaction(reference: string) {
  const res = await fetch(`${BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: headers(),
  })
  const data = await res.json()
  if (!data.status) throw new Error(data.message)
  return data.data as {
    status: "success" | "failed" | "abandoned"
    amount: number
    reference: string
    channel: string
    paid_at: string
    customer: { email: string; first_name: string; last_name: string }
    metadata: Record<string, unknown>
  }
}

import crypto from "crypto"
export function validateWebhook(body: string, signature: string): boolean {
  const hash = crypto.createHmac("sha512", SECRET).update(body).digest("hex")
  return hash === signature
}

export const formatNaira = (amount: number) =>
  `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 0 })}`

export const fromKobo = (kobo: number) => kobo / 100
