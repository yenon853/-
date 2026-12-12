// /api/share — טופס "משתפים עם בינה גאה": אימות, שמירה ב-Netlify Forms (community-ideas),
// והודעה במייל לכתובת הפנימית (NOTIFY_TO, ואם אין: MAIL_REPLY_TO, ואם אין: GMAIL_USER).
import { sendMail, notifyAddress, noticeEmail } from '../lib/mail.mjs';

const FORM_NAME = 'community-ideas';
const KINDS = { idea: 'רעיון או הצעה לקהילה', prompt: 'פרומפט שעובד לי', tool: 'כלי בינה מלאכותית מומלץ' };
const FORMS_URL = 'https://app.netlify.com/projects/bina-gea/forms';
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

export function normalize(i) {
  return {
    kind: KINDS[i.kind] ? i.kind : '',
    submitter_name: clean(i.submitter_name, 120),
    submitter_email: clean(i.submitter_email, 254).toLowerCase(),
    title: clean(i.title, 200),
    content: clean(i.content, 5000),
    link: clean(i.link, 500),
  };
}
export function validate(r) {
  const e = {};
  if (!r.submitter_name) e.submitter_name = 'יש למלא שם.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.submitter_email)) e.submitter_email = 'כתובת המייל לא תקינה.';
  if (!r.kind) e.kind = 'יש לבחור מה משתפים.';
  if (!r.title) e.title = 'יש למלא כותרת.';
  if (!r.content) e.content = 'יש למלא תוכן.';
  if (r.link && !/^https?:\/\//i.test(r.link)) e.link = 'קישור צריך להתחיל ב-https:// או http://.';
  return e;
}

export async function handle(req, env = process.env, deps = {}) {
  const fetchFn = deps.fetchFn || fetch;
  if (req.method !== 'POST') return json({ ok: false }, 405);
  let input; try { input = await req.json(); } catch { return json({ ok: false }, 400); }
  if (!input || typeof input !== 'object') return json({ ok: false }, 400);
  if (input.website) return json({ ok: true, notified: false });
  const row = normalize(input);
  const errors = validate(row);
  if (Object.keys(errors).length) return json({ ok: false, errors }, 400);

  const siteUrl = (env.URL || 'https://gaava.yinonz-bina.com').replace(/\/?$/, '/');
  const body = new URLSearchParams({ 'form-name': FORM_NAME });
  for (const [k, v] of Object.entries(row)) body.set(k, v);
  try {
    const r = await fetchFn(siteUrl, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
    if (!r.ok) throw new Error(`forms ${r.status}`);
  } catch (e) { console.error('save failed', e); return json({ ok: false }, 502); }

  let notified = false;
  const to = notifyAddress(env);
  if (to) {
    const mail = noticeEmail(`שיתוף חדש: ${row.title}`, [
      ['סוג', KINDS[row.kind]], ['מאת', row.submitter_name], ['מייל', row.submitter_email], ['כותרת', row.title], ['תוכן', row.content], ['קישור', row.link],
    ], FORMS_URL);
    try { notified = await sendMail({ to, subject: `בינה גאה · שיתוף חדש לבדיקה: ${row.title}`, ...mail, replyTo: row.submitter_email }, env, deps); }
    catch (e) { console.error('notify failed', e); }
  }
  return json({ ok: true, notified });
}
export default req => handle(req);
export const config = { path: '/api/share' };
