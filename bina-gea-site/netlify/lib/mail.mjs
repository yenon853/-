// שליחת מייל משותפת לפונקציות: Gmail (סיסמת אפליקציה) או Resend.
import nodemailer from 'nodemailer';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function sendMail({ to, subject, text, html, replyTo }, env = process.env, deps = {}) {
  const fetchFn = deps.fetchFn || fetch, transportFactory = deps.transportFactory || nodemailer.createTransport;
  if (env.GMAIL_USER && env.GMAIL_APP_PASSWORD) {
    const transport = transportFactory({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD },
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
    });
    const msg = { from: { name: 'בינה גאה', address: env.GMAIL_USER }, to, subject, text, html };
    if (replyTo) msg.replyTo = replyTo;
    await transport.sendMail(msg);
    return true;
  }
  if (env.RESEND_API_KEY && env.MAIL_FROM) {
    const payload = { from: env.MAIL_FROM, to: [to], subject, text, html };
    if (replyTo) payload.reply_to = replyTo;
    const r = await fetchFn('https://api.resend.com/emails', {
      method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(payload),
    });
    if (!r.ok) { console.error('resend', r.status, await r.text().catch(() => '')); return false; }
    return true;
  }
  return false;
}

// הכתובת שמקבלת הודעות פנימיות (רעיון חדש, הרשמה חדשה)
export const notifyAddress = env => env.NOTIFY_TO || env.MAIL_REPLY_TO || env.GMAIL_USER || '';

// מייל פנימי פשוט: כותרת + טבלת שדות
export function noticeEmail(title, fields, link) {
  const rows = fields.filter(([, v]) => v !== '' && v != null);
  const text = `${title}\n\n` + rows.map(([k, v]) => `${k}: ${v}`).join('\n') + (link ? `\n\nלכל הרשומות: ${link}` : '');
  const html = `<!doctype html><html lang="he" dir="rtl"><body style="margin:0;background:#f4fafa;font-family:Arial,Helvetica,sans-serif;color:#0b2e33">
<div style="max-width:600px;margin:0 auto;padding:28px 18px"><div style="background:#fff;border:1px solid #cfe4e6;border-radius:20px;padding:26px 24px;text-align:right">
<p style="margin:0 0 6px;font-size:13px;color:#1aa3ac;letter-spacing:.08em">בינה גאה · הודעה פנימית</p>
<h1 style="margin:0 0 16px;font-size:22px">${esc(title)}</h1>
<table style="border-collapse:collapse;width:100%;font-size:15px">${rows.map(([k, v]) => `<tr><th style="text-align:right;vertical-align:top;padding:6px 0 6px 12px;color:#425d60;white-space:nowrap">${esc(k)}</th><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>
${link ? `<p style="margin:18px 0 0;font-size:14px"><a href="${esc(link)}" style="color:#147e86">לכל הרשומות בנטליפיי</a></p>` : ''}
</div></div></body></html>`;
  return { text, html };
}
