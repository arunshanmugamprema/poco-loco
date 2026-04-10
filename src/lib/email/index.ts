// src/lib/email/index.ts
import type { Order } from '@/types'
import { formatPrice } from '@/lib/utils/currency'

async function getResend() {
  const { Resend } = await import('resend')
  return new Resend(process.env.RESEND_API_KEY!)
}

const FROM   = process.env.RESEND_FROM_EMAIL ?? 'orders@pocoloco.com'
const APP    = process.env.NEXT_PUBLIC_APP_NAME ?? 'Poco Loco'
const APPURL = process.env.NEXT_PUBLIC_APP_URL ?? ''

// ── Base HTML layout ──────────────────────────────────────────────────────────

function layout(content: string) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<style>
  body { margin:0; background:#f7f7f5; font-family: -apple-system, 'Helvetica Neue', sans-serif; color:#111; }
  .wrap { max-width:560px; margin:40px auto; background:#fff; border-radius:12px; overflow:hidden; }
  .hdr { background:#111; padding:28px 36px; }
  .logo { color:#fff; font-size:20px; letter-spacing:3px; font-weight:700; margin:0; }
  .body { padding:36px; }
  h2 { font-size:20px; font-weight:600; margin:0 0 8px; }
  p { font-size:14px; line-height:1.75; color:#555; margin:0 0 16px; }
  .box { background:#f7f7f5; border-radius:8px; padding:16px 20px; margin:20px 0; }
  .row { display:flex; justify-content:space-between; font-size:13px; padding:5px 0; }
  .row b { color:#111; }
  .divider { border:none; border-top:1px solid #eee; margin:24px 0; }
  .btn { display:inline-block; background:#111; color:#fff!important; text-decoration:none; padding:12px 28px; border-radius:8px; font-size:14px; font-weight:600; }
  .footer { background:#f7f7f5; padding:20px 36px; font-size:12px; color:#aaa; text-align:center; }
  .badge { display:inline-block; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:700; }
  .badge-green { background:#dcfce7; color:#166534; }
  .badge-amber { background:#fef3c7; color:#92400e; }
  .badge-red { background:#fee2e2; color:#991b1b; }
  table.items { width:100%; border-collapse:collapse; font-size:13px; }
  table.items th { text-align:left; padding:0 0 8px; border-bottom:1px solid #eee; color:#999; font-size:11px; text-transform:uppercase; letter-spacing:1px; }
  table.items td { padding:10px 0; border-bottom:1px solid #f5f5f5; vertical-align:top; }
</style></head><body>
<div class="wrap">
  <div class="hdr"><p class="logo">${APP}</p></div>
  <div class="body">${content}</div>
  <div class="footer">© ${new Date().getFullYear()} ${APP}. Questions? Reply to this email.</div>
</div></body></html>`
}

// ── 1. Order Confirmation ─────────────────────────────────────────────────────

export async function sendOrderConfirmation(order: Order, email: string) {
  const resend  = await getResend()
  const shortId = '#TH-' + order.id.slice(-6).toUpperCase()
  const cur     = order.currency as 'USD' | 'INR'

  const itemRows = order.items.map(i => `
    <tr>
      <td>${i.productName}<br><span style="color:#999;font-size:12px">${i.color} · Size ${i.size}</span></td>
      <td style="text-align:center">${i.quantity}</td>
      <td style="text-align:right">${formatPrice(i.total, cur)}</td>
    </tr>`).join('')

  const html = layout(`
    <h2>Order confirmed! 🎉</h2>
    <p>Thanks for shopping with ${APP}. We're getting your order ready.</p>
    <div class="box">
      <div class="row"><span>Order</span><b>${shortId}</b></div>
      <div class="row"><span>Status</span><b><span class="badge badge-green">Confirmed</span></b></div>
    </div>
    <table class="items">
      <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Total</th></tr></thead>
      <tbody>${itemRows}</tbody>
    </table>
    <div class="box" style="margin-top:16px">
      <div class="row"><span>Subtotal</span><b>${formatPrice(order.subtotal, cur)}</b></div>
      <div class="row"><span>Shipping</span><b>${order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost, cur)}</b></div>
      <div class="row"><span>Tax</span><b>${formatPrice(order.tax, cur)}</b></div>
      ${order.discount > 0 ? `<div class="row"><span>Discount</span><b style="color:#16a34a">-${formatPrice(order.discount, cur)}</b></div>` : ''}
      <div class="row" style="font-size:15px;padding-top:8px;border-top:1px solid #ddd;margin-top:4px">
        <span><b>Total</b></span><b style="color:#111">${formatPrice(order.total, cur)}</b>
      </div>
    </div>
    <a href="${APPURL}/account/orders/${order.id}" class="btn">Track Your Order →</a>
  `)

  await resend.emails.send({
    from: `${APP} <${FROM}>`,
    to: email,
    subject: `Order Confirmed — ${shortId}`,
    html,
  })
}

// ── 2. Order Shipped ──────────────────────────────────────────────────────────

export async function sendOrderShipped(order: Order, email: string) {
  const resend  = await getResend()
  const shortId = '#TH-' + order.id.slice(-6).toUpperCase()

  const html = layout(`
    <h2>Your order is on the way! 📦</h2>
    <p>Great news — <b>${shortId}</b> has shipped.</p>
    <div class="box">
      <div class="row"><span>Carrier</span><b>${order.carrier ?? 'Carrier'}</b></div>
      <div class="row"><span>Tracking</span><b>${order.trackingNumber ?? '—'}</b></div>
    </div>
    <a href="${APPURL}/account/orders/${order.id}" class="btn">Track Package →</a>
  `)

  await resend.emails.send({
    from: `${APP} <${FROM}>`,
    to: email,
    subject: `Shipped! Your order ${shortId} is on its way`,
    html,
  })
}

// ── 3. Order Cancelled ────────────────────────────────────────────────────────

export async function sendOrderCancelled(order: Order, email: string, reason?: string) {
  const resend  = await getResend()
  const shortId = '#TH-' + order.id.slice(-6).toUpperCase()

  const html = layout(`
    <h2>Order Cancelled</h2>
    <p>Your order <b>${shortId}</b> has been cancelled.</p>
    ${reason ? `<div class="box"><p style="margin:0">${reason}</p></div>` : ''}
    <p>If you were charged, a refund will appear within 5–10 business days.</p>
    <a href="${APPURL}/products" class="btn">Shop Again →</a>
  `)

  await resend.emails.send({
    from: `${APP} <${FROM}>`,
    to: email,
    subject: `Order Cancelled — ${shortId}`,
    html,
  })
}
