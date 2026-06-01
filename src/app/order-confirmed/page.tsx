// src/app/order-confirmed/page.tsx
import { prisma } from "@/lib/prisma"
import { formatNaira } from "@/lib/paystack"
import Link from "next/link"
import { CheckCircle, Package, ArrowRight } from "lucide-react"

type Props = {
  searchParams: Promise<{ ref?: string }>
}

export default async function OrderConfirmedPage({ searchParams }: Props) {
  const { ref } = await searchParams

  // Fetch the order — it may take a second for webhook to confirm
  const order = ref
    ? await prisma.order.findUnique({
        where: { reference: ref },
        include: { items: { include: { product: { select: { name: true } } } } },
      })
    : null

  return (
    <div style={{
      maxWidth: 600, margin: "60px auto", padding: "0 24px",
      textAlign: "center",
    }}>
      {/* Success icon */}
      <div style={{
        width: 80, height: 80,
        background: "#00c89622", border: "2px solid #00c89644",
        borderRadius: "50%", margin: "0 auto 24px",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <CheckCircle size={40} color="#00c896" />
      </div>

      <h1 style={{ margin: "0 0 12px", fontSize: 28, fontWeight: 800, color: "#fff" }}>
        Order Confirmed!
      </h1>
      <p style={{ margin: "0 0 32px", fontSize: 15, color: "#666", lineHeight: 1.7 }}>
        {order?.status === "PAID"
          ? `Thank you ${order.customerName}. Your payment was successful and a confirmation has been sent to ${order.customerEmail}.`
          : ref
          ? "Your payment is being verified. You'll receive a confirmation email shortly."
          : "Thank you for your order. A confirmation email is on its way."
        }
      </p>

      {/* Order details */}
      {order && (
        <div style={{
          background: "#0f0f0f", border: "1px solid #1c1c1c",
          borderRadius: 14, padding: "24px", marginBottom: 32,
          textAlign: "left",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <p style={{ margin: "0 0 4px", fontSize: 11, color: "#555", letterSpacing: 2, textTransform: "uppercase" }}>
                Order Reference
              </p>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#e63c1e" }}>
                #{order.reference.slice(-8).toUpperCase()}
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: "0 0 4px", fontSize: 11, color: "#555", letterSpacing: 2, textTransform: "uppercase" }}>
                Status
              </p>
              <span style={{
                fontSize: 12, padding: "4px 10px", borderRadius: 6,
                background: order.status === "PAID" ? "#00c89622" : "#f5a62322",
                color: order.status === "PAID" ? "#00c896" : "#f5a623",
                border: `1px solid ${order.status === "PAID" ? "#00c89644" : "#f5a62344"}`,
              }}>
                {order.status === "PAID" ? "Payment Confirmed" : "Confirming..."}
              </span>
            </div>
          </div>

          {/* Items */}
          <div style={{ borderTop: "1px solid #1a1a1a", paddingTop: 16 }}>
            {order.items.map((item) => (
              <div key={item.id} style={{
                display: "flex", justifyContent: "space-between",
                fontSize: 13, color: "#888", padding: "6px 0",
              }}>
                <span>{item.product.name} × {item.quantity}</span>
                <span style={{ color: "#ccc" }}>{formatNaira(item.total)}</span>
              </div>
            ))}
            <div style={{
              display: "flex", justifyContent: "space-between",
              fontSize: 15, fontWeight: 700, color: "#fff",
              borderTop: "1px solid #1a1a1a", paddingTop: 12, marginTop: 8,
            }}>
              <span>Total Paid</span>
              <span style={{ color: "#e63c1e" }}>{formatNaira(order.total)}</span>
            </div>
          </div>
        </div>
      )}

      {/* What's next */}
      <div style={{
        background: "#0f0808", border: "1px solid #e63c1e22",
        borderRadius: 12, padding: "20px", marginBottom: 32, textAlign: "left",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <Package size={16} color="#e63c1e" />
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#fff" }}>What happens next?</p>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "#666", lineHeight: 1.7 }}>
          We'll process your order and arrange delivery within Rivers State.
          You'll receive an email update when your order ships.
          For questions, contact us at{" "}
          <a href="mailto:shop@refinishphc.com" style={{ color: "#e63c1e" }}>
            shop@refinishphc.com
          </a>
        </p>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link href="/shop" style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "#e63c1e", color: "#fff",
          padding: "12px 24px", borderRadius: 10,
          textDecoration: "none", fontSize: 14, fontWeight: 700,
        }}>
          Continue Shopping <ArrowRight size={16} />
        </Link>
        <a href="https://refinishphc.com" style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "#1a1a1a", color: "#888",
          padding: "12px 24px", borderRadius: 10,
          textDecoration: "none", fontSize: 14,
          border: "1px solid #222",
        }}>
          Main Website
        </a>
      </div>
    </div>
  )
}
