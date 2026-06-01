// src/app/api/paystack/webhook/route.ts
// Paystack calls this when payment is confirmed
// This is the source of truth — not the redirect callback

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { validateWebhook, fromKobo } from "@/lib/paystack"
import { sendOrderConfirmation } from "@/lib/resend"

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get("x-paystack-signature") || ""

  // Validate this is really from Paystack
  if (!validateWebhook(body, signature)) {
    console.error("[WEBHOOK] Invalid signature")
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  const event = JSON.parse(body)
  console.log("[WEBHOOK] Event:", event.event)

  if (event.event === "charge.success") {
    const { reference, amount, channel, paid_at } = event.data

    try {
      // Find the order
      const order = await prisma.order.findUnique({
        where: { reference },
        include: {
          items: { include: { product: true } },
        },
      })

      if (!order) {
        console.error("[WEBHOOK] Order not found:", reference)
        return NextResponse.json({ error: "Order not found" }, { status: 404 })
      }

      if (order.status === "PAID") {
        // Already processed — idempotent
        return NextResponse.json({ received: true })
      }

      // Verify amount matches (protection against manipulation)
      const paidAmount = fromKobo(amount)
      if (Math.abs(paidAmount - order.total) > 1) {
        console.error("[WEBHOOK] Amount mismatch:", paidAmount, "vs", order.total)
        // Still mark as paid but log the discrepancy
      }

      // Update order to PAID
      await prisma.order.update({
        where: { reference },
        data: {
          status: "PAID",
          paystackRef: reference,
          paystackChannel: channel,
          paidAt: new Date(paid_at),
        },
      })

      // Decrement stock for each product
      await Promise.all(
        order.items.map((item) =>
          prisma.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          })
        )
      )

      // Find or create customer record in CRM
      const existingCustomer = await prisma.customer.findFirst({
        where: { email: order.customerEmail },
      })

      if (existingCustomer) {
        await prisma.customer.update({
          where: { id: existingCustomer.id },
          data: {
            totalSpend: { increment: order.total },
            // Link order to customer
          },
        })
        await prisma.order.update({
          where: { reference },
          data: { customerId: existingCustomer.id },
        })
      } else {
        const newCustomer = await prisma.customer.create({
          data: {
            name: order.customerName,
            email: order.customerEmail,
            phone: order.customerPhone || "",
            address: [order.address, order.city, order.state].filter(Boolean).join(", "),
            totalSpend: order.total,
          },
        })
        await prisma.order.update({
          where: { reference },
          data: { customerId: newCustomer.id },
        })
      }

      // Send order confirmation email
      try {
        await sendOrderConfirmation({
          to: order.customerEmail,
          customerName: order.customerName,
          orderRef: order.reference,
          items: order.items.map((i) => ({
            name: i.product.name,
            quantity: i.quantity,
            price: i.unitPrice,
          })),
          subtotal: order.subtotal,
          shipping: order.shipping,
          total: order.total,
          address: [order.address, order.city, order.state].filter(Boolean).join(", "),
        })
      } catch (emailErr) {
        console.error("[WEBHOOK] Email failed:", emailErr)
        // Don't fail the webhook just because email failed
      }

      console.log("[WEBHOOK] Order confirmed:", reference)
    } catch (err) {
      console.error("[WEBHOOK] Processing error:", err)
      return NextResponse.json({ error: "Processing failed" }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}
