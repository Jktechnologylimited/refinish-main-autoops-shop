# Refinish PHC Shop — shop.refinishphc.com

Separate Next.js 16 app for the e-commerce store.
Built by JK Technology Limited (jktl.com.ng)

## Setup

```bash
npm install
cp .env.local.example .env.local
# Fill in env vars — use SAME Neon DB as main platform
npm run dev  # runs on port 3001
```

## Key points
- Uses the **same Neon database** as the main AutoOps platform
- Products and orders are shared — admin manages products, shop sells them
- Paystack webhook at `/api/paystack/webhook` must be set in Paystack dashboard
- Deploy to Vercel → set custom domain `shop.refinishphc.com`

## Pages
| Page | Route |
|---|---|
| Homepage | `/` |
| All products | `/shop` |
| Product detail | `/shop/[slug]` |
| Cart | `/cart` |
| Checkout | `/checkout` |
| Order confirmed | `/order-confirmed?ref=xxx` |

## Deploy checklist
- [ ] Set all env vars in Vercel
- [ ] Set Paystack webhook: `https://shop.refinishphc.com/api/paystack/webhook`
- [ ] Set Paystack callback URL: `https://shop.refinishphc.com/order-confirmed`
- [ ] Verify Resend domain for shop@refinishphc.com
- [ ] Add custom domain in Vercel: `shop.refinishphc.com`
- [ ] Add CNAME record in DNS: `shop` → `cname.vercel-dns.com`
