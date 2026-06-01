"use client"
// src/app/cart/page.tsx

import { useCart, getShipping, FREE_SHIPPING_THRESHOLD } from "@/lib/cart"
import { formatNaira } from "@/lib/paystack"
import Link from "next/link"
import Image from "next/image"
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react"

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal, total } = useCart()
  const sub = subtotal()
  const shipping = getShipping(sub)
  const tot = total()
  const remaining = FREE_SHIPPING_THRESHOLD - sub

  if (items.length === 0) {
    return (
      <div style={{
        maxWidth: 600, margin: "80px auto", padding: "0 24px",
        textAlign: "center",
      }}>
        <ShoppingBag size={64} style={{ opacity: 0.1, marginBottom: 24 }} />
        <h1 style={{ margin: "0 0 12px", fontSize: 24, fontWeight: 700, color: "#fff" }}>
          Your cart is empty
        </h1>
        <p style={{ margin: "0 0 32px", fontSize: 14, color: "#555" }}>
          Add some products to get started
        </p>
        <Link href="/shop" style={{
          background: "#e63c1e", color: "#fff",
          padding: "13px 28px", borderRadius: 10,
          textDecoration: "none", fontSize: 14, fontWeight: 700,
        }}>
          Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      <h1 style={{
        margin: "0 0 32px",
        fontFamily: "var(--font-display)",
        fontSize: 36, fontWeight: 900, color: "#fff",
        textTransform: "uppercase",
      }}>
        Your Cart ({items.reduce((s, i) => s + i.quantity, 0)} items)
      </h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 32, alignItems: "flex-start" }}>
        {/* Items */}
        <div>
          {/* Free shipping progress */}
          {remaining > 0 && (
            <div style={{
              background: "#0f0f0f", border: "1px solid #1c1c1c",
              borderRadius: 10, padding: "14px 18px", marginBottom: 20,
            }}>
              <p style={{ margin: "0 0 8px", fontSize: 12, color: "#888" }}>
                Add <strong style={{ color: "#f5a623" }}>{formatNaira(remaining)}</strong> more for free shipping
              </p>
              <div style={{ background: "#1a1a1a", borderRadius: 999, height: 4 }}>
                <div style={{
                  height: 4, borderRadius: 999,
                  background: "#f5a623",
                  width: `${Math.min((sub / FREE_SHIPPING_THRESHOLD) * 100, 100)}%`,
                  transition: "width 0.3s",
                }} />
              </div>
            </div>
          )}
          {remaining <= 0 && (
            <div style={{
              background: "#0a1a0f", border: "1px solid #00c89644",
              borderRadius: 10, padding: "12px 18px", marginBottom: 20,
              fontSize: 13, color: "#00c896",
            }}>
              🎉 You qualify for free shipping!
            </div>
          )}

          {/* Cart items */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {items.map((item) => (
              <div key={item.productId} style={{
                background: "#0f0f0f", border: "1px solid #1c1c1c",
                borderRadius: 12, padding: "16px",
                display: "flex", gap: 16, alignItems: "center",
              }}>
                {/* Image */}
                <div style={{
                  width: 80, height: 80, background: "#141414",
                  borderRadius: 8, overflow: "hidden", position: "relative",
                  flexShrink: 0,
                }}>
                  {item.image ? (
                    <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} />
                  ) : (
                    <div style={{
                      width: "100%", height: "100%",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 24, opacity: 0.2,
                    }}>🚗</div>
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1 }}>
                  <Link href={`/shop/${item.slug}`} style={{ textDecoration: "none" }}>
                    <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600, color: "#ddd" }}>
                      {item.name}
                    </p>
                  </Link>
                  <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#fff" }}>
                    {formatNaira(item.price * item.quantity)}
                  </p>
                  {item.quantity > 1 && (
                    <p style={{ margin: "2px 0 0", fontSize: 11, color: "#555" }}>
                      {formatNaira(item.price)} each
                    </p>
                  )}
                </div>

                {/* Quantity controls */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    style={{
                      width: 30, height: 30, borderRadius: 6,
                      background: "#1a1a1a", border: "1px solid #222",
                      color: "#888", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Minus size={14} />
                  </button>
                  <span style={{ fontSize: 14, fontWeight: 600, color: "#fff", minWidth: 24, textAlign: "center" }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    style={{
                      width: 30, height: 30, borderRadius: 6,
                      background: "#1a1a1a", border: "1px solid #222",
                      color: item.quantity >= item.stock ? "#333" : "#888",
                      cursor: item.quantity >= item.stock ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Plus size={14} />
                  </button>
                  <button
                    onClick={() => removeItem(item.productId)}
                    style={{
                      width: 30, height: 30, borderRadius: 6,
                      background: "transparent", border: "none",
                      color: "#444", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      marginLeft: 4,
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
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

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#888" }}>
              <span>Subtotal</span>
              <span style={{ color: "#ccc" }}>{formatNaira(sub)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#888" }}>
              <span>Shipping</span>
              <span style={{ color: shipping === 0 ? "#00c896" : "#ccc" }}>
                {shipping === 0 ? "Free" : formatNaira(shipping)}
              </span>
            </div>
            <div style={{
              display: "flex", justifyContent: "space-between",
              fontSize: 17, fontWeight: 700, color: "#fff",
              borderTop: "1px solid #1a1a1a", paddingTop: 14, marginTop: 4,
            }}>
              <span>Total</span>
              <span style={{ color: "#e63c1e" }}>{formatNaira(tot)}</span>
            </div>
          </div>

          <Link href="/checkout" style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            background: "#e63c1e", color: "#fff",
            padding: "14px", borderRadius: 10,
            textDecoration: "none", fontSize: 14, fontWeight: 700,
            letterSpacing: 0.3,
          }}>
            Checkout <ArrowRight size={16} />
          </Link>

          <Link href="/shop" style={{
            display: "block", textAlign: "center", marginTop: 12,
            fontSize: 13, color: "#555", textDecoration: "none",
          }}>
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
