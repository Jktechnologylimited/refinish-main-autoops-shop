// src/lib/resend.ts
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY!)
const FROM = `${process.env.RESEND_FROM_NAME} <${process.env.RESEND_FROM_EMAIL}>`

function layout(body: string) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#080808;font-family:'Helvetica Neue',Arial,sans-serif;color:#f0f0f0;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px;">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#111;border-radius:12px;overflow:hidden;">
<tr><td style="background:#e63c1e;padding:24px 40px;">
  <h1 style="margin:0;font-size:18px;font-weight:800;color:#fff;letter-spacing:2px;text-transform:uppercase;">REFINISH PHC</h1>
  <p style="margin:2px 0 0;font-size:11px;color:rgba(255,255,255,0.7);letter-spacing:1px;">SHOP · shop.refinishphc.com</p>
</td></tr>
<tr><td style="padding:32px 40px;">${body}</td></tr>
<tr><td style="padding:20px 40px;border-top:1px solid #1a1a1a;text-align:center;">
  <p style="margin:0;font-size:12px;color:#444;">Questions? <a href="mailto:${process.env.RESEND_FROM_EMAIL}" style="color:#e63c1e;text-decoration:none;">${process.env.RESEND_FROM_EMAIL}</a></p>
  <p style="margin:4px 0 0;font-size:11px;color:#333;">Port Harcourt, Rivers State · shop.refinishphc.com</p>
</td></tr>
</table></td></tr></table></body></html>`
}

export async function sendOrderConfirmation(params: {
  to: string; customerName: string; orderRef: string
  items: { name: string; quantity: number; price: number }[]
  subtotal: number; shipping: number; total: number
  address?: string
}) {
  const rows = params.items.map(item => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#ccc;font-size:13px;">${item.name}</td>
      <td style="padding:10px 0;border-bottom:1px solid #1a1a1a;text-align:center;color:#666;font-size:13px;">×${item.quantity}</td>
      <td style="padding:10px 0;border-bottom:1px solid #1a1a1a;text-align:right;color:#ccc;font-size:13px;">₦${(item.price * item.quantity).toLocaleString()}</td>
    </tr>`).join("")

  const body = `
    <h2 style="margin:0 0 6px;font-size:22px;font-weight:700;color:#fff;">Order Confirmed ✓</h2>
    <p style="margin:0 0 24px;color:#666;font-size:14px;">Hi ${params.customerName}, thank you for your order.</p>
    <p style="margin:0 0 4px;font-size:11px;color:#555;letter-spacing:2px;text-transform:uppercase;">Order Reference</p>
    <p style="margin:0 0 24px;font-size:15px;font-weight:700;color:#e63c1e;">#${params.orderRef.slice(-8).toUpperCase()}</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
      <thead>
        <tr>
          <th style="text-align:left;padding-bottom:10px;color:#555;font-size:11px;border-bottom:1px solid #222;letter-spacing:1px;">ITEM</th>
          <th style="text-align:center;padding-bottom:10px;color:#555;font-size:11px;border-bottom:1px solid #222;letter-spacing:1px;">QTY</th>
          <th style="text-align:right;padding-bottom:10px;color:#555;font-size:11px;border-bottom:1px solid #222;letter-spacing:1px;">PRICE</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr><td style="padding:6px 0;font-size:13px;color:#666;">Subtotal</td><td style="padding:6px 0;text-align:right;font-size:13px;color:#ccc;">₦${params.subtotal.toLocaleString()}</td></tr>
      <tr><td style="padding:6px 0;font-size:13px;color:#666;">Shipping</td><td style="padding:6px 0;text-align:right;font-size:13px;color:#ccc;">${params.shipping === 0 ? "Free" : "₦" + params.shipping.toLocaleString()}</td></tr>
      <tr><td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#fff;">Total</td><td style="padding:10px 0 0;text-align:right;font-size:18px;font-weight:700;color:#e63c1e;">₦${params.total.toLocaleString()}</td></tr>
    </table>
    ${params.address ? `<p style="font-size:13px;color:#666;">Delivering to: <strong style="color:#ccc;">${params.address}</strong></p>` : ""}
    <p style="margin-top:20px;font-size:13px;color:#555;line-height:1.7;">We'll notify you when your order ships. If you have questions, reply to this email.</p>
  `

  return resend.emails.send({
    from: FROM, to: params.to,
    subject: `Order Confirmed #${params.orderRef.slice(-8).toUpperCase()} — Refinish PHC Shop`,
    html: layout(body),
  })
}
