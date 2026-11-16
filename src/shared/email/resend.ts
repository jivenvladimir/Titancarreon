type TransactionalEmail = { to: string; subject: string; html: string; text?: string };
type InvitationEmail = { to: string; clientName: string; activationUrl: string };

export const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]!);

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM_EMAIL?.trim());
}

export async function sendTransactionalEmail({ to, subject, html, text }: TransactionalEmail) {
  const apiKey = process.env.RESEND_API_KEY?.trim(), from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) return { status: "pending_configuration" as const };
  const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [to], subject, html, ...(text ? { text } : {}) }) });
  if (!response.ok) throw new Error(`Resend rejected the email (${response.status}).`);
  const result = await response.json() as { id?: string };
  return { status: "sent" as const, id: result.id ?? null };
}

export async function sendClientInvitation({ to, clientName, activationUrl }: InvitationEmail) {
  return sendTransactionalEmail({
    to,
    subject: "Your private Titan Carreon client portal",
    text: `Hello ${clientName}, your booking workspace is ready. Activate it at ${activationUrl}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#252521"><p>Hello ${escapeHtml(clientName)},</p><p>Your booking workspace is ready. Activate your private account to review the project, contract, payments and gallery.</p><p><a href="${escapeHtml(activationUrl)}" style="display:inline-block;padding:14px 22px;background:#252521;color:#fff;text-decoration:none">Activate client portal</a></p><p>This invitation is private. If you were not expecting it, you can ignore this email.</p></div>`,
  });
}
