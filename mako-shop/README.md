# MAKO — интернет-магазин (Next.js + Postgres + Vercel Blob)
1. Загрузите папку в GitHub-репозиторий и импортируйте в Vercel.
2. Vercel → Storage: создайте Postgres (Neon) и Blob, подключите к проекту (DATABASE_URL и BLOB_READ_WRITE_TOKEN появятся сами).
3. Vercel → Settings → Environment Variables: ADMIN_LOGIN, ADMIN_PASSWORD, AUTH_SECRET (см. .env.example). Redeploy.
4. Админка: ваш-сайт/admin. Таблицы и 6 наборов создаются автоматически при первом открытии сайта.
5. Фото: Админ → Товары → Изменить → Загрузить. Логотип: вкладка «Логотип».
