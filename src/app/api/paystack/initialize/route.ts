// src/app/api/paystack/initialize/route.ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { initializeTransaction } from "@/lib/paystack"
import { z } from "zod"
import { randomBytes } from "crypto"

const schema = z.object({
  customer: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(10),
    address: z.string().min(5),
    city: z.string().min(2),
    state: z.string().min(2),
  }),
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().min(1),
    unitPrice: z.number().min(0),
  })),
  subtotal: z.number(),
  shipping: z.number(),
  total: z.number(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)

    // Verify products still exist and have stock
    const productIds = data.items.map((i) => i.productId)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    })

    if (products.length !== data.items.length) {
      return NextResponse.json({ success: false, error: "One or more products are unavailable" }, { status: 400 })
    }

    // Check stock
    for (const item of data.items) {
      const product = products.find((p) => p.id === item.productId)
      if (!product || product.stock < item.quantity) {
        return NextResponse.json({
          success: false,
          error: `Insufficient stock for ${product?.name || "a product"}`,
        }, { status: 400 })
      }
    }

    // Generate unique reference
    const reference = `RPHC-${randomBytes(6).toString("hex").toUpperCase()}`

    // Create order in DB (PENDING until webhook confirms)
    const order = await prisma.order.create({
      data: {
        reference,
        customerName: data.customer.name,
        customerEmail: data.customer.email,
        customerPhone: data.customer.phone,
        address: data.customer.address,
        city: data.customer.city,
        state: data.customer.state,
        subtotal: data.subtotal,
        shipping: data.shipping,
        total: data.total,
        status: "PENDING",
        items: {
          create: data.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.unitPrice * item.quantity,
          })),
        },
      },
    })

    // Initialize Paystack transaction
    const paystack = await initializeTransaction({
      email: data.customer.email,
      amount: data.total,
      reference,
      metadata: {
        orderId: order.id,
        customerName: data.customer.name,
        orderReference: reference,
      },
      callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL}/order-confirmed?ref=${reference}`,
    })

    return NextResponse.json({
      success: true,
      authorizationUrl: paystack.authorization_url,
      reference,
      orderId: order.id,
    })

  } catch (err: any) {
    console.error("[PAYSTACK INIT]", err)
    if (err.name === "ZodError") {
      return NextResponse.json({ success: false, error: "Invalid request data" }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: "Failed to initialize payment" }, { status: 500 })
  }
}
