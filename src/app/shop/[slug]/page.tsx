// src/app/shop/[slug]/page.tsx
import { prisma } from "@/lib/prisma"
import { formatNaira } from "@/lib/paystack"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import AddToCartButton from "@/components/shop/AddToCartButton"
import { Shield, Truck, RotateCcw, ChevronLeft } from "lucide-react"
import type { Metadata } from "next"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await prisma.product.findUnique({ where: { slug } })
  if (!product) return { title: "Product Not Found" }
  return {
    title: product.name,
    description: product.description || `Buy ${product.name} at Refinish PHC Shop`,
    openGraph: {
      images: product.images?.[0] ? [{ url: product.images[0] }] : [],
    },
  }
}

const CATEGORY_LABELS: Record<string, string> = {
  WAX_AND_POLISH: "Wax & Polish", INTERIOR_CARE: "Interior Care",
  EXTERIOR_CARE: "Exterior Care", PAINT_PROTECTION: "Paint Protection",
  MICROFIBRE_AND_TOOLS: "Tools & Cloths", TYRE_CARE: "Tyre Care",
  GLASS_CARE: "Glass Care", FRAGRANCE: "Fragrance",
  KITS_AND_BUNDLES: "Kits & Bundles", OTHER: "Other",
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params

  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
  })

  if (!product) notFound()

  const related = await prisma.product.findMany({
    where: { category: product.category, isActive: true, id: { not: product.id } },
    take: 4,
  })

  const hasDiscount = product.comparePrice && product.comparePrice > product.price
  const discount = hasDiscount
    ? Math.round((1 - product.price / product.comparePrice!) * 100)
    : 0

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 32, fontSize: 13, color: "#555" }}>
        <Link href="/shop" style={{ color: "#555", textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
          <ChevronLeft size={14} /> Shop
        </Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category}`} style={{ color: "#555", textDecoration: "none" }}>
          {CATEGORY_LABELS[product.category]}
        </Link>
        <span>/</span>
        <span style={{ color: "#888" }}>{product.name}</span>
      </div>

      {/* Product main */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 60, marginBottom: 80,
      }}>
        {/* Images */}
        <div>
          <div style={{
            background: "#0f0f0f", border: "1px solid #1c1c1c",
            borderRadius: 14, overflow: "hidden",
            height: 420, position: "relative",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {product.images?.[0] ? (
              <Image src={product.images[0]} alt={product.name}
                fill style={{ objectFit: "contain", padding: 24 }} />
            ) : (
              <span style={{ fontSize: 80, opacity: 0.1 }}>🚗</span>
            )}
            {hasDiscount && (
              <div style={{
                position: "absolute", top: 16, left: 16,
                background: "#e63c1e", color: "#fff",
                padding: "4px 12px", borderRadius: 6, fontSize: 13, fontWeight: 700,
              }}>
                -{discount}% OFF
              </div>
            )}
          </div>

          {/* Thumbnail strip */}
          {product.images && product.images.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              {product.images.slice(0, 4).map((img, i) => (
                <div key={i} style={{
                  width: 72, height: 72, background: "#0f0f0f",
                  border: i === 0 ? "2px solid #e63c1e" : "1px solid #1c1c1c",
                  borderRadius: 8, overflow: "hidden", position: "relative", flexShrink: 0,
                }}>
                  <Image src={img} alt="" fill style={{ objectFit: "cover" }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div>
          <p style={{ margin: "0 0 8px", fontSize: 11, color: "#e63c1e", letterSpacing: 2, textTransform: "uppercase" }}>
            {CATEGORY_LABELS[product.category]}
          </p>
          <h1 style={{
            margin: "0 0 16px", fontSize: 28, fontWeight: 700,
            color: "#fff", lineHeight: 1.2,
          }}>
            {product.name}
          </h1>

          {/* Price */}
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 24 }}>
            <span style={{ fontSize: 32, fontWeight: 800, color: "#fff" }}>
              {formatNaira(product.price)}
            </span>
            {hasDiscount && (
              <span style={{ fontSize: 18, color: "#444", textDecoration: "line-through" }}>
                {formatNaira(product.comparePrice!)}
              </span>
            )}
          </div>

          {/* Stock status */}
          <div style={{ marginBottom: 24 }}>
            {product.stock === 0 ? (
              <span style={{
                display: "inline-block", background: "#1a1a1a",
                color: "#555", padding: "5px 12px", borderRadius: 6, fontSize: 12,
              }}>
                Out of Stock
              </span>
            ) : product.stock <= 5 ? (
              <span style={{
                display: "inline-block", background: "#f5a62322",
                border: "1px solid #f5a62344",
                color: "#f5a623", padding: "5px 12px", borderRadius: 6, fontSize: 12,
              }}>
                Only {product.stock} left in stock
              </span>
            ) : (
              <span style={{
                display: "inline-block", background: "#00c89622",
                border: "1px solid #00c89644",
                color: "#00c896", padding: "5px 12px", borderRadius: 6, fontSize: 12,
              }}>
                In Stock
              </span>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <p style={{
              fontSize: 14, color: "#777", lineHeight: 1.8,
              marginBottom: 32,
            }}>
              {product.description}
            </p>
          )}

          {/* Add to cart */}
          <AddToCartButton
            product={{
              productId: product.id,
              name: product.name,
              price: product.price,
              image: product.images?.[0],
              slug: product.slug,
              stock: product.stock,
            }}
            disabled={product.stock === 0}
          />

          {/* Trust */}
          <div style={{
            marginTop: 32, display: "flex", flexDirection: "column", gap: 12,
            borderTop: "1px solid #1a1a1a", paddingTop: 24,
          }}>
            {[
              { icon: <Shield size={14} />, text: "Genuine professional-grade product" },
              { icon: <Truck size={14} />, text: "Delivery across Rivers State" },
              { icon: <RotateCcw size={14} />, text: "Easy returns within 7 days" },
            ].map((item) => (
              <div key={item.text} style={{
                display: "flex", alignItems: "center", gap: 10,
                fontSize: 13, color: "#555",
              }}>
                <span style={{ color: "#e63c1e" }}>{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div>
          <h2 style={{
            margin: "0 0 24px",
            fontFamily: "var(--font-display)",
            fontSize: 28, fontWeight: 800, color: "#fff",
            textTransform: "uppercase",
          }}>
            You Might Also Like
          </h2>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: 16,
          }}>
            {related.map((p) => (
              <Link key={p.id} href={`/shop/${p.slug}`} style={{ textDecoration: "none" }}>
                <div className="product-card" style={{
                  background: "#0f0f0f", border: "1px solid #1c1c1c",
                  borderRadius: 10, overflow: "hidden",
                }}>
                  <div style={{
                    height: 150, background: "#141414",
                    position: "relative",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {p.images?.[0] ? (
                      <Image src={p.images[0]} alt={p.name} fill style={{ objectFit: "cover" }} />
                    ) : (
                      <span style={{ fontSize: 32, opacity: 0.15 }}>🚗</span>
                    )}
                  </div>
                  <div style={{ padding: "12px 14px" }}>
                    <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, color: "#ccc" }}>{p.name}</p>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#fff" }}>{formatNaira(p.price)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
