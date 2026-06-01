// src/app/shop/page.tsx
import { prisma } from "@/lib/prisma"
import { formatNaira } from "@/lib/paystack"
import Link from "next/link"
import Image from "next/image"
import AddToCartButton from "@/components/shop/AddToCartButton"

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

const ALL_CATEGORIES = Object.entries(CATEGORY_LABELS)

const SORT_OPTIONS = [
  { value: "", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price ↑" },
  { value: "price_desc", label: "Price ↓" },
]

type Props = {
  searchParams: Promise<{ category?: string; search?: string; sort?: string }>
}

async function getProducts(params: { category?: string; search?: string; sort?: string }) {
  const where: any = { isActive: true }
  if (params.category) where.category = params.category
  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { description: { contains: params.search, mode: "insensitive" } },
    ]
  }
  const orderBy: any =
    params.sort === "price_asc" ? { price: "asc" }
    : params.sort === "price_desc" ? { price: "desc" }
    : params.sort === "newest" ? { createdAt: "desc" }
    : { isFeatured: "desc" }

  return prisma.product.findMany({ where, orderBy })
}

export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams
  const products = await getProducts(params)

  const activeCategory = params.category || ""
  const activeSort = params.sort || ""

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px 60px" }}>

      {/* Page title */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{
          margin: "0 0 4px",
          fontFamily: "var(--font-display)",
          fontSize: "clamp(28px, 6vw, 40px)",
          fontWeight: 900, color: "#fff",
          textTransform: "uppercase", letterSpacing: 1,
        }}>
          {activeCategory ? CATEGORY_LABELS[activeCategory] || "Products" : "All Products"}
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: "#555" }}>
          {products.length} product{products.length !== 1 ? "s" : ""}
          {params.search ? ` for "${params.search}"` : ""}
        </p>
      </div>

      {/* ── Mobile filter bar (horizontal scroll) ───────────────────── */}
      <div style={{
        display: "flex", gap: 8, overflowX: "auto",
        paddingBottom: 12, marginBottom: 16,
        scrollbarWidth: "none",
        WebkitOverflowScrolling: "touch",
      } as any}>
        {/* Search */}
        <form method="GET" style={{ flexShrink: 0 }}>
          {activeCategory && (
            <input type="hidden" name="category" value={activeCategory} />
          )}
          <input
            name="search"
            defaultValue={params.search}
            placeholder="Search..."
            style={{
              background: "#0f0f0f", border: "1px solid #1c1c1c",
              borderRadius: 20, padding: "7px 14px",
              color: "#fff", fontSize: 13, outline: "none",
              width: 130,
            }}
          />
        </form>

        {/* All */}
        <Link href="/shop" style={{
          flexShrink: 0, padding: "7px 14px",
          borderRadius: 20, fontSize: 13, textDecoration: "none",
          whiteSpace: "nowrap",
          background: !activeCategory ? "#e63c1e" : "#0f0f0f",
          color: !activeCategory ? "#fff" : "#666",
          border: `1px solid ${!activeCategory ? "#e63c1e" : "#1c1c1c"}`,
          fontWeight: !activeCategory ? 600 : 400,
        }}>
          All
        </Link>

        {/* Category pills */}
        {ALL_CATEGORIES.map(([key, label]) => (
          <Link key={key} href={`/shop?category=${key}${activeSort ? `&sort=${activeSort}` : ""}`} style={{
            flexShrink: 0, padding: "7px 14px",
            borderRadius: 20, fontSize: 13, textDecoration: "none",
            whiteSpace: "nowrap",
            background: activeCategory === key ? "#e63c1e" : "#0f0f0f",
            color: activeCategory === key ? "#fff" : "#666",
            border: `1px solid ${activeCategory === key ? "#e63c1e" : "#1c1c1c"}`,
            fontWeight: activeCategory === key ? 600 : 400,
          }}>
            {label}
          </Link>
        ))}
      </div>

      {/* ── Sort bar ─────────────────────────────────────────────────── */}
      <div style={{
        display: "flex", gap: 6, marginBottom: 20,
        overflowX: "auto", scrollbarWidth: "none",
      } as any}>
        <span style={{ fontSize: 11, color: "#444", alignSelf: "center", flexShrink: 0, paddingRight: 4 }}>
          Sort:
        </span>
        {SORT_OPTIONS.map((opt) => (
          <Link key={opt.value}
            href={`/shop?${activeCategory ? `category=${activeCategory}&` : ""}sort=${opt.value}`}
            style={{
              flexShrink: 0, padding: "5px 12px",
              borderRadius: 16, fontSize: 12, textDecoration: "none",
              whiteSpace: "nowrap",
              background: activeSort === opt.value ? "#1a1a1a" : "transparent",
              color: activeSort === opt.value ? "#e63c1e" : "#555",
              border: `1px solid ${activeSort === opt.value ? "#2a2a2a" : "transparent"}`,
              fontWeight: activeSort === opt.value ? 600 : 400,
            }}>
            {opt.label}
          </Link>
        ))}
      </div>

      {/* ── Product grid ─────────────────────────────────────────────── */}
      {products.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#444" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          <p style={{ fontSize: 15, marginBottom: 8, color: "#666" }}>No products found</p>
          <Link href="/shop" style={{ fontSize: 13, color: "#e63c1e", textDecoration: "none" }}>
            Clear filters →
          </Link>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: 12,
        }}>
          {products.map((product) => {
            const hasDiscount = product.comparePrice && product.comparePrice > product.price
            const discount = hasDiscount
              ? Math.round((1 - product.price / product.comparePrice!) * 100)
              : 0

            return (
              <div key={product.id} className="product-card" style={{
                background: "#0f0f0f",
                border: "1px solid #1c1c1c",
                borderRadius: 10, overflow: "hidden",
              }}>
                {/* Image */}
                <Link href={`/shop/${product.slug}`} style={{ display: "block" }}>
                  <div style={{
                    aspectRatio: "1 / 1",
                    background: "#141414",
                    position: "relative",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    overflow: "hidden",
                  }}>
                    {product.images?.[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        style={{ objectFit: "cover" }}
                        sizes="(max-width: 480px) 50vw, (max-width: 768px) 33vw, 200px"
                      />
                    ) : (
                      <span style={{ fontSize: 32, opacity: 0.1 }}>🚗</span>
                    )}
                    {hasDiscount && (
                      <div style={{
                        position: "absolute", top: 8, left: 8,
                        background: "#e63c1e", color: "#fff",
                        padding: "2px 6px", borderRadius: 4,
                        fontSize: 10, fontWeight: 700,
                      }}>
                        -{discount}%
                      </div>
                    )}
                    {product.stock === 0 && (
                      <div style={{
                        position: "absolute", inset: 0,
                        background: "rgba(0,0,0,0.65)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        <span style={{ fontSize: 10, color: "#666", fontWeight: 600, letterSpacing: 1 }}>
                          OUT OF STOCK
                        </span>
                      </div>
                    )}
                    {product.stock > 0 && product.stock <= 5 && (
                      <div style={{
                        position: "absolute", bottom: 6, right: 6,
                        background: "#f5a62322", border: "1px solid #f5a62344",
                        color: "#f5a623", padding: "2px 6px",
                        borderRadius: 4, fontSize: 9, fontWeight: 600,
                      }}>
                        {product.stock} left
                      </div>
                    )}
                  </div>
                </Link>

                {/* Info */}
                <div style={{ padding: "10px 12px 12px" }}>
                  <p style={{
                    margin: "0 0 3px", fontSize: 9,
                    color: "#444", textTransform: "uppercase", letterSpacing: 1,
                  }}>
                    {CATEGORY_LABELS[product.category]}
                  </p>
                  <Link href={`/shop/${product.slug}`} style={{ textDecoration: "none" }}>
                    <h3 style={{
                      margin: "0 0 8px", fontSize: 12,
                      fontWeight: 600, color: "#ddd", lineHeight: 1.3,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    } as any}>
                      {product.name}
                    </h3>
                  </Link>
                  <div style={{
                    display: "flex", alignItems: "center",
                    justifyContent: "space-between", gap: 4,
                  }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>
                        {formatNaira(product.price)}
                      </div>
                      {hasDiscount && (
                        <div style={{
                          fontSize: 10, color: "#444",
                          textDecoration: "line-through",
                        }}>
                          {formatNaira(product.comparePrice!)}
                        </div>
                      )}
                    </div>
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
                      compact
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
