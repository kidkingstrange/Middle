import "server-only";
import type { Order } from "@/types";
import { createAdminClient } from "./supabase/admin";
import { store } from "./config";
import { emailEnabled, escapeHtml, mailer } from "./resend";
import { itemTitle } from "./pricing";
import { formatCurrency } from "./utils";

const button = (href: string, label: string) =>
    `<p><a href="${href}" style="display:inline-block;background:#36124a;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none">${label}</a></p>`;

export const layout = (body: string, small = "") => `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.55;color:#1f1029;max-width:560px;margin:auto">
<p style="font-size:22px;font-weight:bold;color:#36124a">mid&bull;dle</p>${body}${small && `<p style="color:#6b5f75;font-size:13px">${small}</p>`}</div>`;

const paragraphs = (text: string) => escapeHtml(text).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");

/** An email that fails is logged, never thrown: the order itself has already gone through. */
async function send(to: string | null | undefined, subject: string, html: string) {
    if (!emailEnabled() || !to) return;
    try {
        const { error } = await mailer().emails.send({ from: process.env.EMAIL_FROM!, to, subject, html });
        if (error) throw new Error(error.message);
    } catch (e) {
        console.error(`Email "${subject}" was not sent:`, e);
    }
}

const link = (o: Order) => `${store.url}/order/${o.access_token}`;
const lines = (o: Order) => `<table width="100%" style="border-collapse:collapse">${o.items
    .map((i) => `<tr><td style="padding:8px 0">${escapeHtml(itemTitle(i))} × ${i.quantity}</td><td align="right">${formatCurrency(i.price * i.quantity)}</td></tr>`).join("")}
<tr><td style="padding:8px 0">Delivery</td><td align="right">${Number(o.shipping_cost) ? formatCurrency(o.shipping_cost) : "None"}</td></tr>
<tr><td style="padding:12px 0;border-top:1px solid #ddd"><b>Total paid</b></td><td align="right" style="border-top:1px solid #ddd"><b>${formatCurrency(o.total)}</b></td></tr></table>`;

export const sendReceipt = (o: Order) => send(o.email, `Order ${o.order_number} confirmed`, layout(
    `<h1 style="font-size:24px">Thank you. Your order is confirmed.</h1><p>Order ${o.order_number}</p>${lines(o)}${button(link(o), "View your order")}`,
    `Keep this email: the button is your private link to track the order${store.showDownloads ? " and get any downloads" : ""}.`));

export const sendShipped = (o: Order) => send(o.email, `Order ${o.order_number} is on its way`, layout(
    `<h1 style="font-size:24px">Your order is on its way.</h1><p>${o.items.filter((i) => i.product_type === "physical").map((i) => escapeHtml(itemTitle(i))).join("<br>")}</p>${o.delivery_note ? paragraphs(o.delivery_note) : ""}${button(link(o), "Follow your order")}`));

export const sendDelivered = (o: Order) => send(o.email, "How did we do?", layout(
    `<h1 style="font-size:24px">Your order has arrived.</h1><p>If it is what you hoped for, or if it isn't, say so. Your review helps the next person decide.</p>${button(link(o), "Write a review")}`,
    `Order ${o.order_number}`));

/** Goes to the address in Admin > Settings, or the shop's contact address if that is empty. */
async function alertOwner(subject: string, html: string) {
    if (!emailEnabled()) return;
    const { data, error } = await createAdminClient().from("store_settings").select("order_alert_email,contact_email").eq("id", true).single();
    if (error) return console.error("Owner alert not sent:", error);
    await send(data.order_alert_email || data.contact_email || process.env.NEXT_PUBLIC_CONTACT_EMAIL, subject, html);
}

export const alertNewOrder = (o: Order) => alertOwner(`New order: ${formatCurrency(o.total)} from ${o.customer_name ?? o.email}`, layout(
    `<h1 style="font-size:24px">New order, ${o.order_number}</h1>${o.notes ? `<p style="color:#b42318"><b>${escapeHtml(o.notes)}</b></p>` : ""}
<p>${escapeHtml(o.customer_name ?? "")}<br>${escapeHtml(o.phone ?? "")}${o.shipping_address ? `<br>${escapeHtml(`${o.shipping_address.street}, ${o.shipping_address.city}, ${o.shipping_address.state}`)}` : ""}</p>${lines(o)}${button(`${store.url}/admin/orders/${o.id}`, "Open the order")}`));

export const alertMissingFile = (o: Order, product: string) => alertOwner(`A customer can't get their download: ${product}`, layout(
    `<p>${escapeHtml(o.customer_name ?? o.email ?? "A customer")} paid for <b>${escapeHtml(product)}</b> (order ${o.order_number}), but it has no file attached. Add it under Products and their download link will work.</p>${button(`${store.url}/admin/products`, "Open products")}`));

export function campaignHtml(message: string, unsubscribeId: string) {
    return layout(`${paragraphs(message)}${button(`${store.url}/products`, "Visit the shop")}`,
        `You get this because you signed up at ${store.name}. <a href="${store.url}/unsubscribe?id=${unsubscribeId}">Unsubscribe</a>`);
}
export const campaignBody = paragraphs;
