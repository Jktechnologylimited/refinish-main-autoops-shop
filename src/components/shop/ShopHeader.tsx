"use client"
// src/components/shop/ShopHeader.tsx — fully responsive

import Link from "next/link"
import ChristmasTree from "@/components/ChristmasTree"
import { ShoppingCart, Search, Menu, X } from "lucide-react"
import { useCart } from "@/lib/cart"
import { useState, useEffect } from "react"

export default function ShopHeader() {
  const itemCount = useCart((s) => s.itemCount())
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setMounted(true)

    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", onScroll)

    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener("resize", checkMobile)

    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", checkMobile)
    }
  }, [])

  // Close menu on route change / resize to desktop
  useEffect(() => {
    if (!isMobile) setMenuOpen(false)
  }, [isMobile])

  const categories = [
    { label: "All Products", href: "/shop" },
    { label: "Wax & Polish", href: "/shop?category=WAX_AND_POLISH" },
    { label: "Interior Care", href: "/shop?category=INTERIOR_CARE" },
    { label: "Exterior Care", href: "/shop?category=EXTERIOR_CARE" },
    { label: "Kits & Bundles", href: "/shop?category=KITS_AND_BUNDLES" },
    { label: "Tools", href: "/shop?category=MICROFIBRE_AND_TOOLS" },
  ]

  return (
    <>
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        background: scrolled ? "rgba(8,8,8,0.97)" : "#080808",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: "1px solid #1a1a1a",
        transition: "background 0.2s",
      }}>
        <div style={{
          maxWidth: 1200, margin: "0 auto",
          padding: "0 16px",
          height: 60,
          display: "flex", alignItems: "center",
          justifyContent: "space-between", gap: 12,
        }}>
          {/* Logo */}
          <Link href="/" style={{
            textDecoration: "none", display: "flex",
            alignItems: "center", gap: 10, flexShrink: 0,
          }}>
            <div style={{
              position: "relative", width: 32, height: 32, background: "#e63c1e", borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, fontWeight: 900, color: "#fff",
              fontFamily: "var(--font-display)",
            }}>
              R
              <ChristmasTree size={23} style={{ position: "absolute", right: -6, bottom: -5 }} />
            </div>
            <div>
              <div style={{
                fontSize: mounted && isMobile ? 12 : 14,
                fontWeight: 700, color: "#fff",
                letterSpacing: 0.5, lineHeight: 1,
              }}>
                REFINISH PHC
              </div>
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, textTransform: "uppercase" }}>
                SHOP
              </div>
            </div>
          </Link>

          {/* Desktop nav — hidden on mobile */}
          {mounted && !isMobile && (
            <nav style={{ display: "flex", alignItems: "center", flex: 1, justifyContent: "center" }}>
              {categories.map((c) => (
                <Link key={c.href} href={c.href} style={{
                  padding: "8px 12px", fontSize: 13, color: "#666",
                  textDecoration: "none", borderRadius: 6,
                  whiteSpace: "nowrap", transition: "color 0.15s",
                }}>
                  {c.label}
                </Link>
              ))}
            </nav>
          )}

          {/* Right actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            {/* Search — desktop only */}
            {mounted && !isMobile && (
              <Link href="/shop" style={{
                padding: 8, color: "#555", display: "flex",
                alignItems: "center", borderRadius: 8,
                textDecoration: "none",
              }}>
                <Search size={18} />
              </Link>
            )}

            {/* Cart */}
            <Link href="/cart" style={{
              position: "relative", padding: 8, color: "#fff",
              display: "flex", alignItems: "center",
              background: "#1a1a1a", borderRadius: 8,
              textDecoration: "none", border: "1px solid #222",
            }}>
              <ShoppingCart size={20} />
              {mounted && itemCount > 0 && (
                <span style={{
                  position: "absolute", top: -6, right: -6,
                  background: "#e63c1e", color: "#fff",
                  width: 18, height: 18, borderRadius: "50%",
                  fontSize: 10, fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  border: "2px solid #080808",
                }}>
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Link>

            {/* Hamburger — mobile only */}
            {mounted && isMobile && (
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                style={{
                  padding: 8, background: menuOpen ? "#1a1a1a" : "none",
                  border: menuOpen ? "1px solid #222" : "1px solid transparent",
                  borderRadius: 8, color: "#fff", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
                aria-label="Toggle menu"
              >
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile dropdown menu */}
      {mounted && isMobile && menuOpen && (
        <div style={{
          position: "fixed", top: 60, left: 0, right: 0, bottom: 0,
          background: "#080808", zIndex: 99,
          overflowY: "auto",
          borderTop: "1px solid #1a1a1a",
        }}>
          <div style={{ padding: "8px 16px 24px" }}>
            {/* Search bar on mobile */}
            <div style={{ padding: "12px 0 4px" }}>
              <Link
                href="/shop"
                onClick={() => setMenuOpen(false)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: "#111", border: "1px solid #1c1c1c",
                  borderRadius: 10, padding: "11px 14px",
                  color: "#555", textDecoration: "none", fontSize: 14,
                  marginBottom: 8,
                }}
              >
                <Search size={16} />
                Search products...
              </Link>
            </div>

            {/* Category links */}
            <p style={{
              fontSize: 10, color: "#444", letterSpacing: 2,
              textTransform: "uppercase", padding: "12px 0 8px",
            }}>
              Categories
            </p>
            {categories.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                onClick={() => setMenuOpen(false)}
                style={{
                  display: "flex", alignItems: "center",
                  padding: "14px 0",
                  fontSize: 17, color: "#ccc",
                  textDecoration: "none",
                  borderBottom: "1px solid #111",
                  fontWeight: 500,
                  letterSpacing: 0.3,
                }}
              >
                {c.label}
              </Link>
            ))}

            {/* Book service CTA */}
            <a
              href="https://refinishphc.com"
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                marginTop: 24,
                background: "#e63c1e22", border: "1px solid #e63c1e44",
                borderRadius: 10, padding: "14px",
                color: "#e63c1e", textDecoration: "none",
                fontSize: 14, fontWeight: 600,
              }}
            >
              Book a Detailing Service →
            </a>

            <Link
              href="https://refinishphc.com"
              style={{
                display: "block", textAlign: "center",
                marginTop: 16, fontSize: 12, color: "#444",
                textDecoration: "none",
              }}
            >
              ← Back to refinishphc.com
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
