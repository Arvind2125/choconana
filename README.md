# Choconana

Website katalog dan pemesanan Choconana dengan React/Vite, Express, dan PostgreSQL (Supabase).

## Menyiapkan Supabase dan admin

1. Di Supabase buka **Connect → Session pooler** dan salin connection string PostgreSQL. Jangan kirim string/password ke chat atau commit ke Git.
2. Salin `server/.env.example` menjadi `server/.env`.
3. Isi `DATABASE_URL` dengan connection string tadi. Atur `ADMIN_EMAIL` dan `ADMIN_PASSWORD` untuk akun admin.
4. Dari folder project jalankan:

   ```bash
   npm install
   npm run db:migrate
   ```

   Migrasi membuat tabel produk, pesanan, admin, sesi, dan pengaturan toko. Produk lama diimpor dengan stok **0** sebab jumlah stok tidak tersedia di data awal. Isi stoknya melalui admin. Migrasi berikutnya aman dijalankan ulang; akun admin dari `.env` akan dibuat atau diperbarui.

## Menjalankan dan build

Mode pengembangan:

```bash
npm run dev
```

Buka `http://localhost:5173` (customer) atau `http://localhost:5173/#admin` (login admin). Untuk build dan server tunggal:

```bash
npm run build
npm run start:server
```

Lalu buka `http://localhost:5000`. Hosting harus menyediakan Node.js, akses PostgreSQL/Supabase, environment variables yang sama, dan menjalankan `npm run db:migrate` sebelum aplikasi menerima pesanan.

## Fitur

- Customer dapat melihat stok tanpa login; katalog diperbarui lewat PostgreSQL `LISTEN/NOTIFY` dan SSE.
- Checkout meminta nama, nomor `+62`/`08`, metode antar/ambil, alamat untuk antar, serta cash/QRIS.
- Pesanan dan pengurangan stok tersimpan dalam transaksi dengan penguncian produk, sehingga stok tidak bisa terjual melebihi jumlah tersedia.
- Admin wajib login untuk mengubah katalog/stok, melihat pesanan, memperbarui status pembayaran/pesanan, serta mengunggah QRIS merchant (PNG/JPG/WebP, maksimal 1 MB).
- Gambar QRIS tidak dibuat otomatis. Jika admin belum mengunggahnya, checkout QRIS tercatat menunggu konfirmasi admin.

## Catatan data

Jumlah stok awal sengaja 0 sampai admin mengisi stok yang benar. Pesanan menyimpan snapshot harga dan nama produk. Pembatalan pesanan mengembalikan stok satu kali; pesanan yang dibatalkan tidak dapat dibuka kembali dari dashboard.
