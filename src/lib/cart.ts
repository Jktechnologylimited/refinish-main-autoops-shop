"use client"
// src/lib/cart.ts
// Zustand cart store — persisted to localStorage

import { create } from "zustand"
import { persist } from "zustand/middleware"

export type CartItem = {
  productId: string
  name: string
  price: number
  image?: string
  slug: string
  quantity: number
  stock: number
}

type CartStore = {
  items: CartItem[]
  addItem: (item: Omit<CartItem, "quantity">) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  total: () => number
  subtotal: () => number
  itemCount: () => number
}

const SHIPPING_FEE = Number(process.env.NEXT_PUBLIC_SHIPPING_FEE || 2500)
const FREE_SHIPPING_ABOVE = Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_ABOVE || 50000)

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId)
          if (existing) {
            // Increment quantity, cap at stock
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? { ...i, quantity: Math.min(i.quantity + 1, item.stock) }
                  : i
              ),
            }
          }
          return { items: [...state.items, { ...item, quantity: 1 }] }
        })
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }))
      },

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) {
          get().removeItem(productId)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId
              ? { ...i, quantity: Math.min(quantity, i.stock) }
              : i
          ),
        }))
      },

      clearCart: () => set({ items: [] }),

      subtotal: () => {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0)
      },

      total: () => {
        const sub = get().subtotal()
        const shipping = sub >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE
        return sub + shipping
      },

      itemCount: () => {
        return get().items.reduce((sum, i) => sum + i.quantity, 0)
      },
    }),
    {
      name: "refinish-shop-cart",
      skipHydration: true,
    }
  )
)

export const getShipping = (subtotal: number) =>
  subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE

export const FREE_SHIPPING_THRESHOLD = FREE_SHIPPING_ABOVE
