// /api/join — קולט את טופס ההצטרפות וההתנדבות של בינה גאה.
// 1) מאמת את השדות  2) שומר ב-Netlify Forms (community-signups)
// 3) למצטרפים: שולח במייל את הקישור לקבוצת הווטסאפ (Resend) ומחזיר אותו גם למסך.
// משתני סביבה: WHATSAPP_INVITE_URL (חובה).
// שליחת המייל, אחת משתי דרכים:
//   א. Gmail:  GMAIL_USER (הכתובת) + GMAIL_APP_PASSWORD (סיסמת אפליקציה). השולח הוא הכתובת הזו.
//   ב. Resend: RESEND_API_KEY + MAIL_FROM (דורש דומיין מאומת ב-Resend).
// אופציונלי: MAIL_BCC (עותק נסתר), MAIL_REPLY_TO (כתובת למענה).

import nodemailer from 'nodemailer';
import { notifyAddress, noticeEmail, sendMail } from '../lib/mail.mjs';

const FORM_NAME = 'community-signups';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function validate(row) {
  const errors = {};
  if (!row.name) errors.name = 'יש למלא שם או כינוי.';
  if (row.kind === 'join' && !row.email) errors.email = 'יש למלא כתובת מייל.';
  else if (row.email && !EMAIL_RE.test(row.email)) errors.email = 'כתובת המייל לא תקינה.';
  if (!row.adult) errors.adult = 'יש לאשר גיל 18 ומעלה.';
  if (!row.rules) errors.rules = 'יש לאשר את כללי הקהילה.';
  if (row.kind === 'volunteer' && !row.lead) errors.lead = 'ספרו במה תרצו להוביל או לתרום.';
  return errors;
}

export function normalize(input) {
  const kind = input.kind === 'volunteer' ? 'volunteer' : 'join';
  return {
    kind,
    name: clean(input.name, 120),
    voice: ['את', 'אתה', 'אתם'].includes(input.voice) ? input.voice : 'אתם',
    contact: clean(input.contact, 200),
    email: clean(input.email, 254).toLowerCase(),
    center: clean(input.center, 40),
    learn: clean(input.learn, 2000),
    lead: clean(input.lead, 2000),
    adult: input.adult === true || input.adult === 'true',
    rules: input.rules === true || input.rules === 'true',
    updates: input.updates === true || input.updates === 'true',
  };
}

export function inviteEmail({ name, voice, inviteUrl, siteUrl }) {
  const v = { 'את': ['היכנסי', 'ואמרי', 'שלך', 'שמרי', 'ברוכה הבאה'], 'אתה': ['היכנס', 'ואמור', 'שלך', 'שמור', 'ברוך הבא'] }[voice]
    || ['היכנסו', 'ואמרו', 'שלכם', 'שמרו', 'ברוכים הבאים'];
  const subject = `${v[4]} לבינה גאה: הקישור לקבוצה`;
  const text = `${v[4]}, ${name}!

זה הקישור לקבוצת הווטסאפ של בינה גאה:
${inviteUrl}

${v[0]} ${v[1]} שלום במשפט אחד. זה כל מה שצריך.
הכללים שלנו קצרים: כבוד, פרטיות ואפס הדרה. אפשר לקרוא אותם כאן: ${siteUrl}rules/
${v[3]} את המייל הזה, הקישור ${v[2]} נמצא בו.

הקהילה היא אנחנו. כולנו.
בינה גאה · ${siteUrl}`;
  const html = `<!doctype html><html lang="he" dir="rtl"><body style="margin:0;background:#f4fafa;font-family:Arial,Helvetica,sans-serif;color:#0b2e33">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
  <div style="background:#fff;border:1px solid #cfe4e6;border-radius:24px;padding:32px 28px;text-align:right">
    <p style="margin:0 0 8px;font-size:14px;color:#1aa3ac;letter-spacing:.08em">בינה גאה</p>
    <h1 style="margin:0 0 18px;font-size:26px;line-height:1.2">${v[4]}, ${esc(name)}!</h1>
    <p style="margin:0 0 22px;font-size:17px;line-height:1.6">זה הקישור לקבוצת הווטסאפ של הקהילה. ${v[0]} ${v[1]} שלום במשפט אחד. זה כל מה שצריך.</p>
    <p style="margin:0 0 26px"><a href="${esc(inviteUrl)}" style="display:inline-block;background:#f0a63c;color:#0b2e33;font-weight:700;font-size:17px;text-decoration:none;padding:14px 26px;border-radius:999px">לקבוצת הווטסאפ</a></p>
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#425d60">אם הכפתור לא נפתח, זה הקישור: <a href="${esc(inviteUrl)}" style="color:#147e86;direction:ltr;unicode-bidi:embed">${esc(inviteUrl)}</a></p>
    <p style="margin:0;font-size:14px;line-height:1.6;color:#425d60">הכללים שלנו קצרים: כבוד, פרטיות ואפס הדרה. <a href="${esc(siteUrl)}rules/" style="color:#147e86">לקריאה</a>. ${v[3]} את המייל הזה, הקישור ${v[2]} נמצא בו.</p>
  </div>
  <p style="margin:22px 0 0;text-align:center;font-size:13px;color:#425d60">הקהילה היא אנחנו. כולנו. · <a href="${esc(siteUrl)}" style="color:#147e86">בינה גאה</a></p>
</div></body></html>`;
  return { subject, text, html };
}

async function saveToForms(row, siteUrl, fetchFn) {
  const body = new URLSearchParams({ 'form-name': FORM_NAME });
  for (const [k, val] of Object.entries(row)) body.set(k, String(val));
  const r = await fetchFn(siteUrl, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
  if (!r.ok) throw new Error(`forms ${r.status}`);
}

async function sendViaGmail(mail, row, env, transportFactory) {
  const transport = transportFactory({
    host: 'smtp.gmail.com', port: 465, secure: true,
    auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
  });
  const msg = { from: { name: 'בינה גאה', address: env.GMAIL_USER }, to: row.email, subject: mail.subject, text: mail.text, html: mail.html };
  if (env.MAIL_BCC) msg.bcc = env.MAIL_BCC;
  if (env.MAIL_REPLY_TO) msg.replyTo = env.MAIL_REPLY_TO;
  await transport.sendMail(msg);
  return true;
}

async function sendViaResend(mail, row, env, fetchFn) {
  const payload = { from: env.MAIL_FROM, to: [row.email], subject: mail.subject, text: mail.text, html: mail.html };
  if (env.MAIL_BCC) payload.bcc = [env.MAIL_BCC];
  if (env.MAIL_REPLY_TO) payload.reply_to = env.MAIL_REPLY_TO;
  const r = await fetchFn('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) { console.error('resend', r.status, await r.text().catch(() => '')); return false; }
  return true;
}

export async function sendInvite(row, inviteUrl, siteUrl, env, fetchFn, transportFactory = nodemailer.createTransport) {
  const mail = inviteEmail({ name: row.name, voice: row.voice, inviteUrl, siteUrl });
  if (env.GMAIL_USER && env.GMAIL_APP_PASSWORD) return sendViaGmail(mail, row, env, transportFactory);
  if (env.RESEND_API_KEY && env.MAIL_FROM) return sendViaResend(mail, row, env, fetchFn);
  return false;
}

export async function handle(req, env = process.env, fetchFn = fetch, transportFactory = nodemailer.createTransport) {
  if (req.method !== 'POST') return json({ ok: false }, 405);
  let input;
  try { input = await req.json(); } catch { return json({ ok: false, errors: { name: 'הבקשה לא תקינה.' } }, 400); }
  if (!input || typeof input !== 'object') return json({ ok: false }, 400);
  if (input.website) return json({ ok: true, inviteUrl: '', emailed: false }); // מלכודת לבוטים: לא שומרים

  const row = normalize(input);
  const errors = validate(row);
  if (Object.keys(errors).length) return json({ ok: false, errors }, 400);

  const siteUrl = (env.URL || 'https://gaava.yinonz-bina.com').replace(/\/?$/, '/');
  try { await saveToForms(row, siteUrl, fetchFn); }
  catch (e) { console.error('save failed', e); return json({ ok: false }, 502); }

  // הודעה פנימית על כל הרשמה (לא חוסמת את התשובה למשתמש אם נכשלת)
  const to = notifyAddress(env);
  if (to) {
    const n = noticeEmail(row.kind === 'join' ? `הצטרפות חדשה: ${row.name}` : `התנדבות חדשה: ${row.name}`, [
      ['סוג', row.kind === 'join' ? 'הצטרפות לקהילה' : 'התנדבות והובלה'], ['שם', row.name], ['לשון פנייה', row.voice], ['קשר', row.contact], ['מייל', row.email],
      ['מרכז', row.center], ['רוצה ללמוד', row.learn], ['רוצה להוביל', row.lead], ['עדכונים', row.updates ? 'כן' : 'לא'],
    ], 'https://app.netlify.com/projects/bina-gea/forms');
    try { await sendMail({ to, subject: `בינה גאה · ${row.kind === 'join' ? 'הצטרפות' : 'התנדבות'} חדשה: ${row.name}`, ...n, replyTo: row.email || undefined }, env, { fetchFn, transportFactory }); }
    catch (e) { console.error('notify failed', e); }
  }
  if (row.kind !== 'join') return json({ ok: true, inviteUrl: '', emailed: false });
  const inviteUrl = env.WHATSAPP_INVITE_URL || '';
  let emailed = false;
  if (inviteUrl) { try { emailed = await sendInvite(row, inviteUrl, siteUrl, env, fetchFn, transportFactory); } catch (e) { console.error('mail failed', e); } }
  return json({ ok: true, inviteUrl, emailed });
}

export default req => handle(req);
export const config = { path: '/api/join' };
