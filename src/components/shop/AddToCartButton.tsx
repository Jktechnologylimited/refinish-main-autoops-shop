"use client"
// src/components/shop/AddToCartButton.tsx

import { useCart } from "@/lib/cart"
import { ShoppingCart, Plus, Check } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"

type Props = {
  product: {
    productId: string; name: string; price: number
    image?: string; slug: string; stock: number
  }
  disabled?: boolean
  compact?: boolean
}

export default function AddToCartButton({ product, disabled, compact }: Props) {
  const addItem = useCart((s) => s.addItem)
  const items = useCart((s) => s.items)
  const [added, setAdded] = useState(false)

  const inCart = items.find((i) => i.productId === product.productId)

  function handleAdd() {
    if (disabled) return
    addItem(product)
    setAdded(true)
    toast.success(`${product.name} added to cart`)
    setTimeout(() => setAdded(false), 2000)
  }

  if (compact) {
    return (
      <button
        onClick={(e) => { e.preventDefault(); handleAdd() }}
        disabled={disabled}
        style={{
          width: 36, height: 36, borderRadius: 8,
          background: disabled ? "#1a1a1a" : added ? "#00c896" : "#e63c1e",
          border: "none", cursor: disabled ? "not-allowed" : "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: disabled ? "#444" : "#fff", flexShrink: 0,
          transition: "background 0.2s",
        }}
      >
        {added ? <Check size={16} /> : <Plus size={16} />}
      </button>
    )
  }

  return (
    <div style={{ display: "flex", gap: 10 }}>
      <button
        onClick={handleAdd}
        disabled={disabled}
        style={{
          flex: 1, display: "flex", alignItems: "center",
          justifyContent: "center", gap: 10,
          background: disabled ? "#1a1a1a" : added ? "#00c896" : "#e63c1e",
          color: disabled ? "#555" : "#fff",
          border: "none", borderRadius: 10,
          padding: "14px 24px", fontSize: 14, fontWeight: 700,
          cursor: disabled ? "not-allowed" : "pointer",
          transition: "background 0.2s", letterSpacing: 0.3,
        }}
      >
        {added ? (
          <><Check size={18} /> Added to Cart</>
        ) : disabled ? (
          "Out of Stock"
        ) : (
          <><ShoppingCart size={18} /> {inCart ? "Add Another" : "Add to Cart"}</>
        )}
      </button>
    </div>
  )
}
