# FOURIX
1. أنشئ مشروعًا على supabase.com.
2. من SQL Editor شغّل `supabase/migrations/001_init.sql` ثم `002_moves.sql` ثم `003_accounts.sql`.
3. من إعدادات المشروع (API Keys) انسخ رابط المشروع ومفتاح anon ومفتاح service_role.
4. في هذا المجلد: `npx vercel`
5. في Vercel ← Settings ← Environment Variables أضف:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (سري، لا تضعه في ملفات الواجهة)
6. `npx vercel --prod`

للتجربة محليًا: `npm install && npm run dev`

## الاختبارات
`npm test` ثم `npm run build`. انسخ `.env.example` إلى `.env.local` للتشغيل المحلي.

## الحسابات
اختيارية. في Supabase ← Authentication ← URL Configuration اجعل Site URL هو رابط موقعك.
