🚀 نحوه آپلود به GitHub

این فولدر شامل تمام فایل‌های لازم برای نصب وب‌اپ است.

📁 ساختار فایل‌ها:
├── index.html ← فایل اصلی (جایگزین فایل قدیمی)
├── manifest.json ← فایل جدید
├── sw.js ← فایل جدید
└── assets/app/
    ├── icon-192.png ← فایل جدید
    └── icon-512.png ← فایل جدید

✅ راهنمای آپلود:

1. به ریپو‌ی GitHub خود بروید:
   github.com/imanemon1/[repo-name]

2. در ریشه‌ی ریپو (کنار فایل‌های دیگر) این فایل‌ها را آپلود کنید:
   - index.html (جایگزین کنید)
   - manifest.json (جدید)
   - sw.js (جدید)

3. پوشه‌ی assets/app را ایجاد کنید و دو آیکون را آنجا بذارید:
   assets/app/icon-192.png
   assets/app/icon-512.png

4. Commit و Push کنید:
   git add .
   git commit -m "Add PWA support"
   git push

5. صبر کنید 1-2 دقیقه تا GitHub Pages به‌روز شود.

6. صفحه را در مرورگر بازکنید و رفرش کنید (Ctrl+Shift+R).

📱 نتیجه:
- لپ‌تاپ: دکمه‌ی نصب در کروم
- آی‌فون: Share → Add to Home Screen
- تبلت: نصب مثل لپ‌تاپ یا آی‌فون
