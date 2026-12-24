# Task & Activity Tracker

Aplikasi web manajemen tugas, pengelompokan kategori kustom, dan pencatatan riwayat perubahan status otomatis (*activity log*) yang dibangun dengan arsitektur **Next.js Fullstack Modular**.

- **Live Demo:** https://<nama-proyek-kamu>.vercel.app
- **Video Penjelasan (Demo & Bedah Kode):** <tautan-youtube-unlisted-atau-gdrive-atau-loom>
- **Koleksi API (Postman):** [docs/postman_collection.json](./docs/postman_collection.json) *(hapus baris ini jika tidak mengekspor JSON)*

---

## 1. Fitur Utama & Tech Stack

### Fitur Inti
- **Autentikasi & Keamanan:** Register, Login, Silent Token Refresh, dan Logout menggunakan JWT (`Access Token` + `Refresh Token`) yang disimpan di **HTTP-Only Cookie**, hashing password dengan `bcryptjs`, *rate limiting* anti *brute-force*, *security headers*, serta proteksi rute di sisi server (`proxy.ts`) dan API (`requireAuth`).
- **Anti-IDOR (Resource Ownership):** Setiap endpoint memvalidasi kepemilikan tugas maupun kategori secara ketat berdasarkan `userId` dari payload JWT (termasuk pencegahan penggunaan `categoryId` milik pengguna lain).
- **Manajemen Tugas & Kategori:** CRUD kategori kustom (`onDelete: SetNull` agar tugas tetap aman saat kategori dihapus) dan CRUD tugas dengan validasi Zod per-field di backend maupun frontend.
- **Activity Log Otomatis:** Setiap pembuatan tugas (`CREATED`) dan perubahan status (`STATUS_CHANGED`) dicatat secara otomatis dan atomik melalui `prisma.$transaction`.
- **Server-Side Query & Performa UI:** Pencarian judul *case-insensitive* dengan *debounced search* (400 ms), filter multi-kriteria (`status`, `priority`, `categoryId`), sorting (`dueDate` dengan `nulls: "last"`, `priority`, `createdAt`), pagination server-side, *skeleton loader*, *empty state*, dialog konfirmasi hapus, dan *toast notification*.
- **Automated Testing:** 6 *integration tests* (Vitest) yang menguji autentikasi, proteksi middleware, validasi per-field, CRUD + *activity log*, server-side query, dan Anti-IDOR.

### Tech Stack
| Layer | Teknologi |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons |
| **Backend** | Next.js Route Handlers (Modular Layered Architecture), Zod, `jose` (JWT), `bcryptjs` |
| **Database & ORM** | PostgreSQL, Prisma ORM v6 |
| **Testing & Deployment** | Vitest, Vercel, Neon / Supabase PostgreSQL |

---

## 2. Arsitektur & Skema Database

Seluruh logika backend dipisahkan dari Route Handlers dan komponen UI dengan alur eksekusi:
`Route Handler (src/app/api) -> Controller -> Middleware/Validator -> Service -> Repository (Prisma)`

```text
src/
├── app/
│   ├── (auth)/             # Halaman Login & Register
│   ├── (dashboard)/        # Halaman Dashboard Tugas & Kategori
│   └── api/                # Route Handlers tipis (delegasi ke controller)
├── server/
│   ├── controllers/        # Parse HTTP request, format JSON & status code
│   ├── services/           # Logika bisnis, cek Anti-IDOR, hashing, rotasi token
│   ├── repositories/       # Query Prisma murni & transaksi database
│   ├── validators/         # Skema validasi Zod (per-field error)
│   ├── middlewares/        # Verifikasi JWT (requireAuth) & Rate Limiter
│   └── lib/                # Prisma singleton, error handler terpusat, JWT helper
├── components/             # Komponen UI modular (tasks, categories, layout, ui)
├── hooks/                  # Custom hooks (useDebounce, useTasks, useCategories)
└── services/               # Frontend API client + silent refresh token
```

### Relasi Entitas Database
- `users` **1 — N** `categories` (`onDelete: Cascade`, unik per `[userId, name]`)
- `users` **1 — N** `tasks` (`onDelete: Cascade`)
- `categories` **1 — N** `tasks` (`onDelete: SetNull`)
- `tasks` **1 — N** `task_logs` (`onDelete: Cascade`)

---

## 3. Petunjuk Menjalankan Backend & Setup Database

### Prasyarat
- Node.js v20+ & npm
- Database PostgreSQL (lokal atau cloud seperti Neon / Supabase)

### Langkah Setup
1. **Clone repositori dan instal dependensi:**
   ```bash
   git clone [https://github.com/](https://github.com/)<username>/<nama-repo>.git
   cd <nama-repo>
   npm install
   ```

2. **Konfigurasi Environment Variables:**
   Salin file `.env.example` menjadi `.env`, lalu isi nilainya:
   ```bash
   cp .env.example .env
   ```

   | Variabel | Keterangan | Contoh |
   | :--- | :--- | :--- |
   | `DATABASE_URL` | Connection string PostgreSQL utama (pooled untuk cloud) | `postgresql://user:pass@host:5432/db` |
   | `DIRECT_URL` | Direct connection string PostgreSQL untuk migrasi Prisma | `postgresql://user:pass@host:5432/db` |
   | `JWT_ACCESS_SECRET` | Secret acak minimal 32 karakter untuk Access Token | *(generate via `crypto.randomBytes(32)`)* |
   | `JWT_REFRESH_SECRET` | Secret acak minimal 32 karakter untuk Refresh Token | *(berbeda dari Access Secret)* |
   | `JWT_ACCESS_EXPIRES_IN` | Masa berlaku Access Token | `15m` |
   | `JWT_REFRESH_EXPIRES_IN` | Masa berlaku Refresh Token | `7d` |
   | `NEXT_PUBLIC_APP_URL` | Base URL aplikasi | `http://localhost:3000` |

3. **Jalankan Migrasi & Seeding Database:**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```
   *(Opsional)* Akun demo hasil seeding:
   - **Email:** `demo@redesma.test`
   - **Password:** `password123`

4. **Verifikasi Backend & Automated Tests:**
   ```bash
   npm test
   ```

---

## 4. Petunjuk Menjalankan Frontend & Aplikasi

Karena proyek ini menggunakan **Next.js Fullstack Monolith**, frontend dan API backend berjalan terintegrasi pada satu server.

1. Pastikan variabel `NEXT_PUBLIC_APP_URL="http://localhost:3000"` sudah terisi di file `.env`.
2. Pastikan dependensi sudah terpasang (`npm install`).
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Buka browser dan akses `http://localhost:3000`.
5. Untuk build produksi lokal:
   ```bash
   npm run build
   npm start
   ```

---

## 5. Screenshot Tampilan Aplikasi

| Halaman Login | Dashboard Daftar Tugas |
| :---: | :---: |
| ![Login](./docs/screenshots/01-login.png) | ![Dashboard](./docs/screenshots/02-dashboard.png) |

| Detail Tugas & Activity Log | Manajemen Kategori |
| :---: | :---: |
| ![Detail & Activity Log](./docs/screenshots/03-task-detail-log.png) | ![Kategori](./docs/screenshots/04-categories.png) |

<details>
<summary>Lihat Tampilan Responsif Mobile</summary>
<br />
<p align="center">
  <img src="./docs/screenshots/05-mobile-view.png" alt="Mobile View" width="320" />
</p>
</details>

---

## 6. Dokumentasi API

Seluruh endpoint mengembalikan format respons standar:
- **Sukses:** `{ "success": true, "message": "...", "data": ..., "meta": { ... } }`
- **Error:** `{ "success": false, "message": "...", "errors": { "field": "pesan error" } }`

### Autentikasi (`/api/auth`)
| Method | Endpoint | Akses | Deskripsi & Status Code |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publik (Rate-limited) | Daftar akun baru, set `HttpOnly` cookies (`201`, `400`, `409`, `429`) |
| `POST` | `/api/auth/login` | Publik (Rate-limited) | Masuk akun, set `HttpOnly` cookies (`200`, `400`, `401`, `429`) |
| `POST` | `/api/auth/refresh` | Refresh Cookie | Rotasi Access & Refresh Token (`200`, `401`, `429`) |
| `POST` | `/api/auth/logout` | Publik | Menghapus auth cookies (`200`) |
| `GET` | `/api/auth/me` | Protected | Mengambil profil pengguna aktif (`200`, `401`) |

### Kategori (`/api/categories`)
| Method | Endpoint | Akses | Deskripsi & Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | Protected | Daftar kategori milik pengguna beserta jumlah tugas (`200`, `401`) |
| `POST` | `/api/categories` | Protected | Buat kategori kustom baru (`201`, `400`, `409`) |
| `PATCH` | `/api/categories/:id` | Protected (Owner) | Ubah nama kategori (`200`, `400`, `403`, `404`, `409`) |
| `DELETE` | `/api/categories/:id` | Protected (Owner) | Hapus kategori; `category_id` tugas terkait menjadi `null` (`200`, `403`, `404`) |

### Tugas (`/api/tasks`)
| Method | Endpoint | Akses | Deskripsi & Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/tasks` | Protected | Daftar tugas dengan query `?search=&status=&priority=&categoryId=&sortBy=dueDate\|priority\|createdAt&order=asc\|desc&page=1&limit=10` (`200`, `400`, `401`) |
| `POST` | `/api/tasks` | Protected | Buat tugas baru + catat `task_logs` (`CREATED`) secara atomik (`201`, `400`, `403`, `404`) |
| `GET` | `/api/tasks/:id` | Protected (Owner) | Ambil detail tugas beserta riwayat `logs` (`200`, `403`, `404`) |
| `PATCH` | `/api/tasks/:id` | Protected (Owner) | Perbarui tugas + catat `STATUS_CHANGED` bila status berubah (`200`, `400`, `403`, `404`) |
| `DELETE` | `/api/tasks/:id` | Protected (Owner) | Hapus tugas beserta seluruh log terkait secara permanen (`200`, `403`, `404`) |
