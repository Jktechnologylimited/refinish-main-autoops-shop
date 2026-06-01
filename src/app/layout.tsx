// src/app/layout.tsx
import type { Metadata, Viewport } from "next"
import "./globals.css"
import ShopHeader from "@/components/shop/ShopHeader"
import ShopFooter from "@/components/shop/ShopFooter"
import { Toaster } from "react-hot-toast"
import CartHydration from "@/components/shop/CartHydration"

export const metadata: Metadata = {
  title: { default: "Refinish PHC Shop — Premium Detailing Products", template: "%s | Refinish PHC Shop" },
  description: "Buy professional auto detailing products in Port Harcourt. Wax, polish, ceramic coatings, microfibre cloths and more. Fast delivery across Rivers State.",
  keywords: ["detailing products", "car wax", "ceramic coating", "Port Harcourt", "auto detailing"],
  openGraph: {
    type: "website", locale: "en_NG",
    siteName: "Refinish PHC Shop",
    url: "https://shop.refinishphc.com",
  },
}

export const viewport: Viewport = {
  themeColor: "#e63c1e",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartHydration />
        <ShopHeader />
        <main style={{ minHeight: "calc(100vh - 64px - 200px)" }}>
          {children}
        </main>
        <ShopFooter />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#111",
              color: "#f0f0f0",
              border: "1px solid #222",
              borderRadius: 8,
              fontSize: 13,
            },
            success: { iconTheme: { primary: "#00c896", secondary: "#111" } },
            error: { iconTheme: { primary: "#e63c1e", secondary: "#111" } },
          }}
        />
      </body>
    </html>
  )
}
