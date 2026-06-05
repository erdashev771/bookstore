# 📚 KitobDo'kon v2 — Supabase + React

## Texnologiyalar
- **Frontend**: React.js, React Router v6
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Design**: Cormorant Garamond + DM Sans, warm editorial aesthetic

---

## ⚡ Tez ishga tushirish

### 1-qadam: Supabase loyiha yarating

1. [supabase.com](https://supabase.com) ga kiring → **New project**
2. Loyiha nomini kiriting, parol o'ylang, region tanlang (Europe West)
3. Loyiha yaratilishini kuting (~2 daqiqa)

### 2-qadam: SQL schemani joylang

1. Supabase Dashboard → **SQL Editor** → **New query**
2. `supabase-schema.sql` faylini oching va barcha kodni nusxalab joylashtiring
3. **Run** tugmasini bosing — jadvallar, RLS, seed data barchasi yaratiladi

### 3-qadam: Storage bucket yarating

1. Supabase Dashboard → **Storage** → **New bucket**
2. Bucket name: `books`
3. **Public bucket**: ✅ (yoqing)
4. **Create bucket**

### 4-qadam: Frontend sozlang

```bash
cd frontend

# .env fayl yarating
cp .env.example .env
```

`.env` faylini oching va to'ldiring:
```
REACT_APP_SUPABASE_URL=https://abcdefgh.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> **Qayerdan topish:** Supabase Dashboard → Settings → API → Project URL va anon public key

### 5-qadam: Ishga tushiring

```bash
npm install
npm start
# Sayt: http://localhost:3000
```

---

## 👑 Admin foydalanuvchi yaratish

Supabase o'zining Auth sistemasidan foydalanadi. Admin yaratish uchun:

**1. Ro'yxatdan o'ting** — saytda oddiy foydalanuvchi sifatida

**2. Supabase Dashboard → Table Editor → `profiles` jadvali**

**3. Sizning email bilan yozuvni toping → `role` ustunini `admin` ga o'zgartiring**

**4. Saytni yangilang — Admin menyu paydo bo'ladi**

---

## 📦 Kitob qo'shish usullari

### UI orqali (Admin panel):
1. Admin sifatida kiring
2. Navbar → Avatar → **Kitoblar**
3. **+ Yangi kitob** → to'ldiring → rasm yuklang → **Saqlash**

### Supabase Dashboard orqali:
1. **Table Editor** → `books` jadvali
2. **Insert row** → ma'lumotlarni kiriting

### SQL orqali:
```sql
INSERT INTO books (title, author, price, stock, category_id, language, description)
VALUES ('Yangi kitob', 'Muallif ismi', 45000, 50, 1, 'O''zbek', 'Tavsif matni');
```

---

## 🌐 Deploy — Vercel (Bepul)

```bash
# Vercel CLI orqali
npm install -g vercel
cd frontend
vercel

# Deploy vaqtida environment variables kiriting:
# REACT_APP_SUPABASE_URL
# REACT_APP_SUPABASE_ANON_KEY
```

**Yoki GitHub orqali:**
1. Kodni GitHub ga push qiling
2. [vercel.com](https://vercel.com) → **New Project** → repo tanlang
3. Root directory: repo root (`.`)
4. Build command: `npm run build`
5. Environment variables qo'shing
6. **Deploy!**

> **Supabase → Authentication → URL Configuration** da saytingiz domenini qo'shing:
> Site URL: `https://your-app.vercel.app`
> Redirect URLs: `https://your-app.vercel.app/**`

---

## 🗄️ Asosiy jadvallar

| Jadval | Vazifasi |
|--------|----------|
| `profiles` | Foydalanuvchi profili (role: user/admin) |
| `books` | Kitoblar (narx, miqdor, rasm...) |
| `categories` | Kategoriyalar |
| `cart` | Savat elementlari |
| `orders` | Buyurtmalar |
| `order_items` | Buyurtma tarkibi |
| `reviews` | Sharhlar va reyting |

---

## 🔒 Xavfsizlik

- **RLS (Row Level Security)** barcha jadvallar uchun yoqilgan
- Foydalanuvchilar faqat o'z ma'lumotlarini ko'ra/o'zgartira oladi
- Admin huquqlari `profiles.role = 'admin'` orqali boshqariladi
- Supabase Auth JWT tokenlarini avtomatik boshqaradi

---

## 💡 Foydali buyruqlar

```bash
# Loyihani ishga tushirish
npm start

# Production build
npm run build

# Vercel deploy
vercel --prod
```
