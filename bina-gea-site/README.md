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
| `GMAIL_USER` | כתובת ה-Gmail השולחת (קיים: Yinonzan@gmail.com) |
| `GMAIL_APP_PASSWORD` | סיסמת אפליקציה של אותו חשבון Google. **זה מה שמפעיל את שליחת המייל.** |
| `MAIL_REPLY_TO` | כתובת למענה (קיים) |
| `MAIL_BCC` | אופציונלי: עותק נסתר לכל מייל הזמנה |
| `RESEND_API_KEY` + `MAIL_FROM` | חלופה ל-Gmail דרך Resend (דורש דומיין מאומת). Gmail קודם אם שניהם מוגדרים |

בלי אף אחת משתי הדרכים הקישור מוצג במסך בלבד ולא נשלח במייל.

### סיסמת אפליקציה ל-Gmail, פעם אחת
1. בחשבון Google של Yinonzan@gmail.com חייב להיות מופעל אימות דו-שלבי: https://myaccount.google.com/signinoptions/two-step-verification
2. יוצרים סיסמת אפליקציה: https://myaccount.google.com/apppasswords (שם לדוגמה: bina-gea). מקבלים 16 תווים.
3. בנטליפיי: https://app.netlify.com/projects/bina-gea/configuration/env → Add a variable → Key `GMAIL_APP_PASSWORD`, Value הסיסמה (בלי רווחים), Secret מסומן, Scopes: Functions.
4. אין צורך בפריסה מחדש: הפונקציה קוראת את המשתנה בכל הפעלה.

## פריסה
מתוך התיקייה הזו: `npx -y @netlify/mcp@latest --site-id ff210dc8-1689-4510-991e-6473f6d02105 --proxy-path <קישור מ-netlify-deploy-services-updater>`
או `netlify deploy --prod --dir=.` עם Netlify CLI מחובר.
