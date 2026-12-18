# SplitBill & Kas Patungan — REST API

Proyek back-end untuk mengelola data pengeluaran kas acara dan kategorinya menggunakan Express.js, Prisma ORM, dan MySQL, dilengkapi autentikasi JWT, upload bukti gambar (`multer`), cek kepemilikan (`401`/`403`), serta notifikasi email via Mailtrap Sandbox.

## Fitur Utama

- Kelola kategori pengeluaran (seperti Kas Acara, Konsumsi, Perlengkapan, dan Transportasi) dengan relasi 1:N ke item pengeluaran.
- Kelola item pengeluaran (`code`, `name`, `amount`, `picEmail`, `notes`, `categoryId`, dan bukti gambar).
- Pencarian dan filter di `GET /api/items` (`?search=...&categoryId=...`) beserta ringkasan `totalItems` dan `totalAmount`.
- Autentikasi JWT (`register` & `login`) serta ownership check pada `PUT` dan `DELETE` (`401` / `403`).
- Validasi input dan respons error JSON (`400`, `401`, `403`, `404`, `409`).
- Seeder data awal di `prisma/seed.js`.

## Cara Menjalankan Proyek

1. Install dependensi: `npm install`
2. Buat file `.env` dari `.env.example` (`cp .env.example .env`) lalu isi `PORT`, `NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`, dan kredensial Mailtrap Sandbox.
3. Nyalakan MySQL dan pastikan database sesuai `DATABASE_URL` sudah ada.
4. Migrasi & seed: `npx prisma generate && npx prisma migrate dev --name init && npm run seed`
5. Jalankan server: `npm run dev`

## Endpoint Utama

- `GET /api/health` — cek status server
- `POST /api/auth/register` — registrasi user baru
- `POST /api/auth/login` — login & ambil JWT token
- `GET /api/categories` — daftar kategori
- `GET /api/items` — daftar item (`?search=...&categoryId=...`) + total
- `POST /api/items` — tambah item (Bearer token, `multipart/form-data`, field `image`)
- `PUT /api/items/:id` — ubah item & ganti gambar (Bearer token, owner only)
- `DELETE /api/items/:id` — hapus item (Bearer token, owner only)

## Pengujian API

File koleksi Postman ada di repo (`postman_collection.json`, Collection v2.1) untuk tes endpoint CRUD, `401`, `403`, dan upload gambar.