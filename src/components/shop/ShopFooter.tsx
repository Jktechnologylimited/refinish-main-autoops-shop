// src/components/shop/ShopFooter.tsx
import Link from "next/link"

export default function ShopFooter() {
  return (
    <footer style={{
      background: "#0a0a0a", borderTop: "1px solid #1a1a1a",
      padding: "48px 24px 32px", marginTop: 80,
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 40, marginBottom: 48,
        }}>
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 32, height: 32, background: "#e63c1e", borderRadius: 8,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 14, fontWeight: 900, color: "#fff",
              }}>R</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>REFINISH PHC</div>
                <div style={{ fontSize: 9, color: "#555", letterSpacing: 2 }}>SHOP</div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: "#444", lineHeight: 1.7, maxWidth: 260 }}>
              Premium auto detailing products used by our own technicians in Port Harcourt.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 style={{ fontSize: 11, color: "#555", letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
              Shop
            </h4>
            {[
              { label: "All Products", href: "/shop" },
              { label: "Wax & Polish", href: "/shop?category=WAX_AND_POLISH" },
              { label: "Interior Care", href: "/shop?category=INTERIOR_CARE" },
              { label: "Exterior Care", href: "/shop?category=EXTERIOR_CARE" },
              { label: "Kits & Bundles", href: "/shop?category=KITS_AND_BUNDLES" },
            ].map((l) => (
              <Link key={l.href} href={l.href} style={{
                display: "block", fontSize: 13, color: "#555",
                textDecoration: "none", marginBottom: 8, transition: "color 0.15s",
              }}>{l.label}</Link>
            ))}
          </div>

          {/* Help */}
          <div>
            <h4 style={{ fontSize: 11, color: "#555", letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
              Help
            </h4>
            {[
              { label: "Track Order", href: "/track" },
              { label: "Shipping Policy", href: "/shipping" },
              { label: "Returns", href: "/returns" },
              { label: "Contact Us", href: "mailto:shop@refinishphc.com" },
            ].map((l) => (
              <a key={l.label} href={l.href} style={{
                display: "block", fontSize: 13, color: "#555",
                textDecoration: "none", marginBottom: 8,
              }}>{l.label}</a>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontSize: 11, color: "#555", letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
              Contact
            </h4>
            <p style={{ fontSize: 13, color: "#555", marginBottom: 8 }}>Port Harcourt, Rivers State</p>
            <a href="mailto:info@refinishphc.com" style={{ display: "block", fontSize: 13, color: "#e63c1e", textDecoration: "none", marginBottom: 8 }}>
              info@refinishphc.com
            </a>
            <a href="https://refinishphc.com" style={{ display: "block", fontSize: 13, color: "#555", textDecoration: "none", marginTop: 16 }}>
              ← refinishphc.com
            </a>
          </div>
        </div>

        <div style={{
          borderTop: "1px solid #141414", paddingTop: 24,
          display: "flex", justifyContent: "space-between", alignItems: "center",
          flexWrap: "wrap", gap: 12,
        }}>
          <p style={{ fontSize: 12, color: "#333" }}>
            © {new Date().getFullYear()} Refinish PHC. All rights reserved.
          </p>
          <p style={{ fontSize: 11, color: "#222" }}>
            Built by{" "}
            <a href="https://jktl.com.ng" style={{ color: "#2a2a2a", textDecoration: "none" }}>
              JK Technology Limited
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
