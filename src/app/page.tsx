// src/app/page.tsx
import { prisma } from "@/lib/prisma"
import { formatNaira } from "@/lib/paystack"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Star, Shield, Truck, RotateCcw } from "lucide-react"

async function getData() {
  const [featured, categories, settings] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.product.groupBy({
      by: ["category"],
      where: { isActive: true },
      _count: { id: true },
    }),
    prisma.businessSettings.findUnique({ where: { id: "singleton" } }),
  ])
  return { featured, categories, settings }
}

const CATEGORY_LABELS: Record<string, string> = {
  WAX_AND_POLISH: "Wax & Polish",
  INTERIOR_CARE: "Interior Care",
  EXTERIOR_CARE: "Exterior Care",
  PAINT_PROTECTION: "Paint Protection",
  MICROFIBRE_AND_TOOLS: "Tools & Cloths",
  TYRE_CARE: "Tyre Care",
  GLASS_CARE: "Glass Care",
  FRAGRANCE: "Fragrance",
  KITS_AND_BUNDLES: "Kits & Bundles",
  OTHER: "Other",
}

const CATEGORY_ICONS: Record<string, string> = {
  WAX_AND_POLISH: "✨", INTERIOR_CARE: "🪑", EXTERIOR_CARE: "🚗",
  PAINT_PROTECTION: "🛡️", MICROFIBRE_AND_TOOLS: "🧤", TYRE_CARE: "⚫",
  GLASS_CARE: "🪟", FRAGRANCE: "🌿", KITS_AND_BUNDLES: "📦", OTHER: "🔧",
}

export default async function HomePage() {
  const { featured, categories, settings } = await getData()

  return (
    <div>
      {/* Hero */}
      <section style={{
        background: "linear-gradient(135deg, #080808 0%, #0f0808 50%, #080808 100%)",
        padding: "80px 24px 100px",
        position: "relative", overflow: "hidden",
        borderBottom: "1px solid #1a1a1a",
      }}>
        {/* Background accent */}
        <div style={{
          position: "absolute", top: -100, right: -100,
          width: 500, height: 500, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(230,60,30,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative" }}>
          <div style={{
            display: "inline-block", background: "#e63c1e22",
            border: "1px solid #e63c1e44", borderRadius: 999,
            padding: "4px 14px", marginBottom: 20,
          }}>
            <span style={{ fontSize: 11, color: "#e63c1e", letterSpacing: 2, textTransform: "uppercase" }}>
              Port Harcourt's Premier Auto Care
            </span>
          </div>

          <h1 style={{
            margin: "0 0 20px",
            fontFamily: "var(--font-display)",
            fontSize: "clamp(48px, 8vw, 88px)",
            fontWeight: 900, lineHeight: 0.95,
            color: "#fff", letterSpacing: -1,
            textTransform: "uppercase",
          }}>
            DETAIL YOUR CAR<br />
            <span style={{ color: "#e63c1e" }}>LIKE A PRO</span>
          </h1>

          <p style={{
            margin: "0 0 36px", fontSize: 16, color: "#666",
            maxWidth: 520, lineHeight: 1.7,
          }}>
            The same professional-grade products our technicians use every day.
            Now available for you to buy and keep your car looking showroom fresh.
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/shop" style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "#e63c1e", color: "#fff",
              padding: "14px 28px", borderRadius: 10,
              textDecoration: "none", fontSize: 14, fontWeight: 700,
              letterSpacing: 0.5,
            }}>
              Shop Now <ArrowRight size={16} />
            </Link>
            <Link href="https://refinishphc.com/booking" style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "transparent", color: "#ccc",
              padding: "14px 28px", borderRadius: 10,
              textDecoration: "none", fontSize: 14, fontWeight: 500,
              border: "1px solid #222",
            }}>
              Book a Service
            </Link>
          </div>

          {/* Trust badges */}
          <div style={{
            display: "flex", gap: 24, marginTop: 48,
            flexWrap: "wrap",
          }}>
            {[
              { icon: <Shield size={14} />, text: "Genuine Products" },
              { icon: <Truck size={14} />, text: "Rivers State Delivery" },
              { icon: <Star size={14} />, text: "21+ Google Reviews" },
              { icon: <RotateCcw size={14} />, text: "Easy Returns" },
            ].map((b) => (
              <div key={b.text} style={{
                display: "flex", alignItems: "center", gap: 6,
                fontSize: 12, color: "#555",
              }}>
                <span style={{ color: "#e63c1e" }}>{b.icon}</span>
                {b.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={{ padding: "64px 24px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ marginBottom: 32 }}>
          <h2 style={{
            margin: 0, fontFamily: "var(--font-display)",
            fontSize: 32, fontWeight: 800, color: "#fff",
            textTransform: "uppercase", letterSpacing: 1,
          }}>
            Shop by Category
          </h2>
        </div>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: 12,
        }}>
          {categories.map((cat) => (
            <Link key={cat.category} href={`/shop?category=${cat.category}`}
              style={{
                display: "block", background: "#0f0f0f",
                border: "1px solid #1c1c1c", borderRadius: 12,
                padding: "20px 16px", textDecoration: "none",
                textAlign: "center", transition: "border-color 0.15s",
              }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>
                {CATEGORY_ICONS[cat.category] || "📦"}
              </div>
              <div style={{ fontSize: 13, color: "#ccc", fontWeight: 500, marginBottom: 4 }}>
                {CATEGORY_LABELS[cat.category]}
              </div>
              <div style={{ fontSize: 11, color: "#444" }}>
                {cat._count.id} products
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section style={{
          padding: "0 24px 80px",
          maxWidth: 1200, margin: "0 auto",
        }}>
          <div style={{
            display: "flex", justifyContent: "space-between",
            alignItems: "baseline", marginBottom: 32,
          }}>
            <h2 style={{
              margin: 0, fontFamily: "var(--font-display)",
              fontSize: 32, fontWeight: 800, color: "#fff",
              textTransform: "uppercase", letterSpacing: 1,
            }}>
              Featured Products
            </h2>
            <Link href="/shop" style={{ fontSize: 13, color: "#e63c1e", textDecoration: "none" }}>
              View all →
            </Link>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: 20,
          }}>
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section style={{
        background: "#0f0808",
        border: "1px solid #e63c1e22",
        margin: "0 24px 80px",
        borderRadius: 16, padding: "48px 40px",
        maxWidth: 1200, marginLeft: "auto", marginRight: "auto",
        display: "flex", alignItems: "center",
        justifyContent: "space-between", flexWrap: "wrap", gap: 24,
      }}>
        <div>
          <h2 style={{
            margin: "0 0 8px",
            fontFamily: "var(--font-display)",
            fontSize: 28, fontWeight: 800, color: "#fff",
            textTransform: "uppercase",
          }}>
            Want a Professional Detail?
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: "#666" }}>
            Let our technicians do the work. Book a detailing service today.
          </p>
        </div>
        <a href="https://refinishphc.com/booking" style={{
          background: "#e63c1e", color: "#fff",
          padding: "14px 28px", borderRadius: 10,
          textDecoration: "none", fontSize: 14, fontWeight: 700,
          whiteSpace: "nowrap",
        }}>
          Book a Service →
        </a>
      </section>
    </div>
  )
}

function ProductCard({ product }: { product: any }) {
  const hasDiscount = product.comparePrice && product.comparePrice > product.price
  const discount = hasDiscount
    ? Math.round((1 - product.price / product.comparePrice) * 100)
    : 0

  return (
    <Link href={`/shop/${product.slug}`} style={{ textDecoration: "none" }}>
      <div className="product-card" style={{
        background: "#0f0f0f", border: "1px solid #1c1c1c",
        borderRadius: 12, overflow: "hidden",
      }}>
        {/* Image */}
        <div style={{
          height: 200, background: "#141414",
          position: "relative", overflow: "hidden",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {product.images?.[0] ? (
            <Image src={product.images[0]} alt={product.name}
              fill style={{ objectFit: "cover" }} />
          ) : (
            <span style={{ fontSize: 48, opacity: 0.2 }}>🚗</span>
          )}
          {hasDiscount && (
            <div style={{
              position: "absolute", top: 10, left: 10,
              background: "#e63c1e", color: "#fff",
              padding: "3px 8px", borderRadius: 4,
              fontSize: 11, fontWeight: 700,
            }}>
              -{discount}%
            </div>
          )}
          {product.stock === 0 && (
            <div style={{
              position: "absolute", inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ fontSize: 12, color: "#888", fontWeight: 600, letterSpacing: 1 }}>
                OUT OF STOCK
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ padding: "16px" }}>
          <p style={{ margin: "0 0 4px", fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1 }}>
            {CATEGORY_LABELS[product.category] || product.category}
          </p>
          <h3 style={{ margin: "0 0 10px", fontSize: 14, fontWeight: 600, color: "#e0e0e0", lineHeight: 1.4 }}>
            {product.name}
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 17, fontWeight: 700, color: "#fff" }}>
              {formatNaira(product.price)}
            </span>
            {hasDiscount && (
              <span style={{ fontSize: 12, color: "#555", textDecoration: "line-through" }}>
                {formatNaira(product.comparePrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}


