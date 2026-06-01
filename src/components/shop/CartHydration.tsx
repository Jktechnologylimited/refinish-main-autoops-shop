"use client"
// src/components/shop/CartHydration.tsx
// Fixes Zustand persist hydration mismatch in Next.js

import { useEffect } from "react"
import { useCart } from "@/lib/cart"

export default function CartHydration() {
  useEffect(() => {
    useCart.persist.rehydrate()
  }, [])
  return null
}
