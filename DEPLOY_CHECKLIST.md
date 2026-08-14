# Milliy Genom — Vercel Deploy Checklist

## 1. Ma'lumotlar bazasi (Neon.tech — bepul PostgreSQL)
1. https://neon.tech → New Project → connection stringni nusxalang
2. Vercel loyihangizda Environment Variables ga qo'shing:
   - `DATABASE_URL` = Neon connection string (`?sslmode=require` bilan)

## 2. Vercel sozlamalari
`vercel.json` allaqachon tayyor:
- buildCommand: `cp prisma/schema.postgres.prisma prisma/schema.prisma && bunx prisma generate && next build`
- installCommand: `bun install`

Qo'shimcha env o'zgaruvchilar (`.env.example` ga qarang):
- `NEXTAUTH_SECRET` — `openssl rand -hex 32` bilan yarating
- `CONSENT_VERSION` = `v1.0`
- `LLM_API_KEY` — bo'sh qoldirilsa MOCK-retrieval rejimi ishlaydi (xavfsiz)
- `BLOB_READ_WRITE_TOKEN` — Vercel → Storage → Blob store yaratganda beriladi

## 3. Birinchi deploydan keyin (bir marta)
Lokal kompyuterda yoki Vercel CLI orqali:
```bash
cp prisma/schema.postgres.prisma prisma/schema.prisma
bunx prisma db push          # jadvallarni yaratadi (DiseaseEntry ham)
bun prisma/seed.ts           # 31 marker + 42 kasallik + demo akkauntlar
```

## 4. Lokal ishga tushirish (SQLite)
```bash
bun install
bun run db:push
bun run db:seed
bun run dev
```
Demo kirish: ADMIN +998901234567 (OTP kod konsolda), parol demo1234.

## 5. Ushbu versiyada qo'shilganlar
- `DiseaseEntry` modeli (ikkala sxemada) + seed: 42 kasallik yozuvi
- 17 ta yangi marker (jami 31): HbA1c, TG, AST, CRP, siydik kislotasi, K, Na, Ca, folat, FT4, TIBC, eozinofillar, amilaza, HBsAg, anti-TPO va boshqalar
- AI: `matchDiseasesForMarkers` — normadan chetdagi markerlar bo'yicha top-4 holat-gipoteza (tashxis emas)
- AI: multi-turn suhbat — oxirgi 8 xabar saqlanadi, 4 tasi kontekstga uzatiladi
- Guardrail: `executeGuardrailCheck` (none/soft/hard), doza-regex bloklari (mg/ml/tabletka)
- Rate limit: AI so'rovlari uchun token bucket (10 sig'im, 0.2/s)
- Admin panel: "Kasalliklar bazasi" bo'limi — to'liq CRUD (faqat ADMIN)
- API: GET/POST `/api/kb/diseases`, PUT/DELETE `/api/kb/diseases/[key]` (Zod + rol tekshiruvi)

## Eslatma
- Rate limiter in-memory — katta trafikda Upstash Redis tavsiya etiladi.
- Xavfsizlik headerlari `next.config.ts` da mavjud (CSP-siz, mobil WebView mosligi uchun).
