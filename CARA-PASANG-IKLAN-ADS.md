# Modul "Iklan & Ads" + Login Master — Cara Pasang

Paket ini menambahkan modul **Iklan & Ads** ke CMS hifi, yang **hanya bisa dibuka oleh `master@hifi.com`**.
Akun admin lain (mis. `admin@hifi.com`) tidak melihat menu ini dan tidak bisa membaca/mengubah datanya (ditegakkan RLS).

## Isi paket
File di bawah adalah pengganti/ tambahan untuk project hifi kamu (struktur folder sama persis):

- `supabase/migration-ads.sql` — tabel `ad_settings`, `ad_campaigns`, kolom `events.utm`, + RLS master-only
- `lib/types.ts` — tipe `AdSettings` & `AdCampaign`
- `lib/data.ts` — `getAdSettings()` (baca pixel/tag dari DB)
- `app/layout.tsx` — pasang pixel/tag otomatis ke seluruh situs (GA4, Google Ads, Meta, GTM, TikTok)
- `app/admin/AdminApp.tsx` — panel **Iklan & Ads** (khusus master)
- `app/admin/admin.css` — style tambahan (`.three`, `.camp`)
- `app/Landing.tsx` — tangkap UTM pengunjung dari iklan (untuk atribusi)

## Langkah pasang (urutan)

### 1. Jalankan SQL
Buka **Supabase → SQL Editor**, tempel isi `supabase/migration-ads.sql`, lalu **Run**.
(Aman diulang / idempotent.)

### 2. Buat akun master
**Supabase → Authentication → Users → Add user**
- Email: `master@hifi.com`
- Password: pilihanmu
- Centang **Auto Confirm User**

Akun `admin@hifi.com` (atau admin lain) tetap jadi admin biasa — otomatis tanpa modul Ads.

### 3. Salin file kode
Timpa file-file di project lokalmu (`website done/hifi`) dengan file dari paket ini, lalu:

```bash
git add -A
git commit -m "feat: modul Iklan & Ads khusus master + pixel/tag manager"
git push
```

Vercel akan auto-deploy.

## Cara pakai setelah live
1. Login CMS sebagai `master@hifi.com` → muncul menu **Iklan & Ads**.
2. **Pixel & Tag**: isi ID (GA4, Google Ads, Meta Pixel, GTM, TikTok) → **Simpan**.
   Kode langsung terpasang di seluruh halaman situs (tidak perlu edit kode lagi).
3. **Kampanye iklan**: catat kampanye (platform, budget, status, jadwal), lalu pakai
   **Link UTM** yang dibuatkan untuk ditempel di iklan Google/Meta/TikTok.
   Kunjungan dari link itu tercatat di dashboard (via kolom `events.utm`).

> Catatan: modul ini mengelola **pixel/tag & pencatatan kampanye** (bukan koneksi API
> live ke akun Google/Meta). Ini pendekatan paling aman & stabil untuk landing page.
