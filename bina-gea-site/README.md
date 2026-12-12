# בינה גאה – האתר החי (gaava.yinonz-bina.com)

מקור האתר הרב-עמודי שפרוס בפרויקט Netlify `bina-gea` (siteId ff210dc8-1689-4510-991e-6473f6d02105).
שוחזר מהאתר החי ב-12.12.2026 ונוספה לו פונקציית ההצטרפות.

- `index.html`, `about/`, `join/`, `share/`, `prompts/`, `rules/`, `privacy/`, `what-we-do/` – עמודים סטטיים.
- `netlify/functions/join.mjs` – `/api/join`: אימות, שמירה ב-Netlify Forms (`community-signups`),
  ולמצטרפים גם שליחת הקישור לקבוצת הווטסאפ במייל (Resend) והחזרתו למסך.
- `share/submit.js` – שולח ישירות ל-Netlify Forms (`community-ideas`).
- `social/` – פוסט הגיוס לפייסבוק (טקסט + תמונה).

בעמוד הבית: hero → **טיזר ההדרכה הראשונה** (`#training`) → מי אנחנו → מה אנחנו עושים → הספרייה → הכללים → הצטרפות.
הגרסה החד-עמודית הישנה נמצאת ב-`archive/bina-gea-onepage/`.

## משתני סביבה (Netlify → Site configuration → Environment variables)
| משתנה | תפקיד |
|---|---|
| `WHATSAPP_INVITE_URL` | קישור ההזמנה לקבוצה (קיים) |
| `MAIL_FROM` | כתובת השולח, למשל `בינה גאה <community@yinonz-bina.com>` (קיים) |
| `RESEND_API_KEY` | מפתח API של Resend. בלעדיו הקישור מוצג במסך בלבד ולא נשלח במייל |
| `MAIL_BCC` | אופציונלי: עותק נסתר לכל מייל הזמנה |
| `MAIL_REPLY_TO` | אופציונלי: כתובת למענה |

## פריסה
מתוך התיקייה הזו: `npx -y @netlify/mcp@latest --site-id ff210dc8-1689-4510-991e-6473f6d02105 --proxy-path <קישור מ-netlify-deploy-services-updater>`
או `netlify deploy --prod --dir=.` עם Netlify CLI מחובר.
