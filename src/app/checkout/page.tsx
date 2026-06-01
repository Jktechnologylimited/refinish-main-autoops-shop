"use client"
// src/app/checkout/page.tsx

import { useCart, getShipping } from "@/lib/cart"
import { formatNaira } from "@/lib/paystack"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import toast from "react-hot-toast"
import { ArrowLeft, Lock } from "lucide-react"

const NIGERIA_STATES = [
  "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno",
  "Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT – Abuja","Gombe",
  "Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos",
  "Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto",
  "Taraba","Yobe","Zamfara",
]

type Field = {
  name: string; email: string; phone: string
  address: string; city: string; state: string
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const sub = subtotal()
  const shipping = getShipping(sub)
  const total = sub + shipping

  const [fields, setFields] = useState<Field>({
    name: "", email: "", phone: "",
    address: "", city: "", state: "Rivers",
  })
  const [loading, setLoading] = useState(false)

  function update(key: keyof Field, value: string) {
    setFields((f) => ({ ...f, [key]: value }))
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault()
    if (items.length === 0) return

    // Basic validation
    if (!fields.name || !fields.email || !fields.phone || !fields.address) {
      toast.error("Please fill in all required fields")
      return
    }

    setLoading(true)

    try {
      // Create order + get Paystack URL
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: fields,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitPrice: i.price,
          })),
          subtotal: sub,
          shipping,
          total,
        }),
      })

      const data = await res.json()

      if (!data.success) {
        toast.error(data.error || "Failed to initialize payment")
        setLoading(false)
        return
      }

      // Clear cart and redirect to Paystack
      clearCart()
      window.location.href = data.authorizationUrl

    } catch (err) {
      toast.error("Something went wrong. Please try again.")
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: 500, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
        <h1 style={{ margin: "0 0 12px", fontSize: 22, fontWeight: 700, color: "#fff" }}>
          Your cart is empty
        </h1>
        <Link href="/shop" style={{
          background: "#e63c1e", color: "#fff", padding: "12px 24px",
          borderRadius: 10, textDecoration: "none", fontSize: 14, fontWeight: 700,
        }}>
          Shop Now
        </Link>
      </div>
    )
  }

  const inputStyle = {
    width: "100%", background: "#141414",
    border: "1px solid #222", borderRadius: 8,
    padding: "11px 14px", color: "#fff", fontSize: 14,
    outline: "none", boxSizing: "border-box" as const,
  }

  const labelStyle = {
    display: "block" as const, fontSize: 12,
    color: "#666", marginBottom: 6, letterSpacing: 0.3,
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 24px" }}>
      <Link href="/cart" style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        fontSize: 13, color: "#555", textDecoration: "none", marginBottom: 28,
      }}>
        <ArrowLeft size={14} /> Back to cart
      </Link>

      <h1 style={{
        margin: "0 0 32px",
        fontFamily: "var(--font-display)",
        fontSize: 36, fontWeight: 900, color: "#fff", textTransform: "uppercase",
      }}>
        Checkout
      </h1>

      <form onSubmit={handleCheckout}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 32, alignItems: "flex-start" }}>
          {/* Customer details */}
          <div>
            <div style={{
              background: "#0f0f0f", border: "1px solid #1c1c1c",
              borderRadius: 14, padding: "28px",
            }}>
              <h2 style={{ margin: "0 0 24px", fontSize: 16, fontWeight: 700, color: "#fff" }}>
                Your Details
              </h2>

              {/* Name */}
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Full Name *</label>
                <input required value={fields.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="John Doe" style={inputStyle} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Email Address *</label>
                  <input required type="email" value={fields.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="you@email.com" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Phone Number *</label>
                  <input required type="tel" value={fields.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    placeholder="08012345678" style={inputStyle} />
                </div>
              </div>

              <h2 style={{ margin: "24px 0 16px", fontSize: 16, fontWeight: 700, color: "#fff" }}>
                Delivery Address
              </h2>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Street Address *</label>
                <input required value={fields.address}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="123 Aba Road" style={inputStyle} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label style={labelStyle}>City *</label>
                  <input required value={fields.city}
                    onChange={(e) => update("city", e.target.value)}
                    placeholder="Port Harcourt" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>State *</label>
                  <select value={fields.state}
                    onChange={(e) => update("state", e.target.value)}
                    style={{ ...inputStyle, appearance: "none" as any }}>
                    {NIGERIA_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div style={{
            background: "#0f0f0f", border: "1px solid #1c1c1c",
            borderRadius: 14, padding: "24px",
            position: "sticky", top: 84,
          }}>
            <h2 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: "#fff" }}>
              Order Summary
            </h2>

            {/* Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {items.map((item) => (
                <div key={item.productId} style={{
                  display: "flex", gap: 10, alignItems: "center",
                }}>
                  <div style={{
                    width: 44, height: 44, background: "#141414",
                    borderRadius: 6, overflow: "hidden", position: "relative", flexShrink: 0,
                  }}>
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, opacity: 0.2 }}>🚗</div>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 12, color: "#ccc", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {item.name}
                    </p>
                    <p style={{ margin: 0, fontSize: 11, color: "#555" }}>x{item.quantity}</p>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#fff", flexShrink: 0 }}>
                    {formatNaira(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{ borderTop: "1px solid #1a1a1a", paddingTop: 16, display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#666" }}>
                <span>Subtotal</span><span>{formatNaira(sub)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#666" }}>
                <span>Shipping</span>
                <span style={{ color: shipping === 0 ? "#00c896" : "#ccc" }}>
                  {shipping === 0 ? "Free" : formatNaira(shipping)}
                </span>
              </div>
              <div style={{
                display: "flex", justifyContent: "space-between",
                fontSize: 17, fontWeight: 700,
                borderTop: "1px solid #1a1a1a", paddingTop: 12, marginTop: 4,
              }}>
                <span style={{ color: "#fff" }}>Total</span>
                <span style={{ color: "#e63c1e" }}>{formatNaira(total)}</span>
              </div>
            </div>

            {/* Pay button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", display: "flex", alignItems: "center",
                justifyContent: "center", gap: 10,
                background: loading ? "#8a2410" : "#e63c1e",
                color: "#fff", border: "none", borderRadius: 10,
                padding: "14px", fontSize: 14, fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                letterSpacing: 0.3, transition: "background 0.15s",
              }}
            >
              <Lock size={16} />
              {loading ? "Redirecting to Paystack..." : `Pay ${formatNaira(total)}`}
            </button>

            <p style={{ margin: "12px 0 0", textAlign: "center", fontSize: 11, color: "#444" }}>
              Secured by Paystack · Your card details are never stored
            </p>
          </div>
        </div>
      </form>
    </div>
  )
}
