import "server-only";
import { Resend } from "resend";

/** Sending needs both a key and an address on a domain verified with Resend. */
export const emailEnabled = () =>
    Boolean(process.env.EMAIL_FROM && process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes("your-api-key"));

export const mailer = () => new Resend(process.env.RESEND_API_KEY);

export const escapeHtml = (s: string) =>
    s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
