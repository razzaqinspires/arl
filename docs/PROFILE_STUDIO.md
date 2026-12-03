# Profile Studio — ARL

## Tujuan

Profile Studio adalah satu sumber identitas creator di ARL. Modal/view ini harus dapat dibuka dari avatar, nama creator, kartu profil samping, header, post attribution, dan navigasi mobile. Seluruh entry point harus membuka profil yang sama, bukan halaman profil yang berbeda-beda.

## Isi profil

- Nama tampilan publik dan username.
- Badge Founder milik ARL. Badge ini bukan klaim verifikasi identitas dari Meta, Instagram, atau platform eksternal.
- Bio (maksimal 240 karakter), role/spesialisasi, lokasi, website, dan tanggal bergabung.
- Statistik: total postingan, impact/apresiasi, followers, following, dan jumlah aset visual di My Canvas.
- Sampul profil dan foto avatar.

## Sampul

- Preset: Aurora, Botanical, Nocturne, Paper.
- Custom cover upload dari perangkat.
- JPEG, PNG, WebP; batas 4 MB.
- Preview harus muncul sebelum disimpan bila alur edit memerlukan konfirmasi.
- Cover yang aktif harus disinkronkan ke semua surface profil setelah server mengonfirmasi penyimpanan.
- Fallback gradient/preset tetap terlihat ketika file cover gagal dimuat.

## Avatar

- Upload JPEG, PNG, atau WebP, maksimal 4 MB.
- Validasi sisi server mencakup MIME, extension, file signature, dan ukuran.
- Foto yang baru disimpan harus dipakai pada kartu identitas, header, post attribution, profile view, dan navigasi mobile.
- Jika URL gambar rusak, tampilkan fallback inisial; jangan pernah memperlihatkan ikon broken-image.

## Tab Profil

- My Canvas hanya mengambil media visual dari postingan milik creator yang sedang dibuka; media kreator lain tidak boleh tercampur.
- Jika gambar galeri gagal dimuat, tile harus menampilkan fallback inisial ARL, bukan tile kosong atau broken-image icon.
- Angka Followers tidak boleh ditambah dari aksi Follow lokal; aksi lokal hanya memengaruhi angka Following pada browser tersebut.
- Modal, editor, cover picker, dan lightbox harus dapat ditutup dengan tombol Escape.

1. **Postingan & Aktivitas** — daftar post yang diterbitkan creator, urutan terbaru, dan aksi cepat untuk membuat post.
2. **Galeri & My Canvas** — grid media visual dari post, label kategori, dan lightbox untuk pratinjau ukuran penuh.
3. **Pengikut & Koneksi** — daftar koneksi, status Follow/Following, dan rekomendasi creator. Setiap contoh atau rekomendasi harus diberi label preview sampai sumber social graph sebenarnya aktif.

## API dan penyimpanan

- `GET /api/profile` membaca profil publik.
- `POST /api/profile` menyimpan biodata setelah creator terautentikasi.
- `POST /api/profile/media` menerima avatar/cover setelah creator terautentikasi.
- Metadata profil: `profiles/arvenjiho/profile.json` pada `arl-database`.
- Avatar dan cover: `profiles/arvenjiho/avatar/` dan `profiles/arvenjiho/cover/`.

Profil bukan data localStorage. Server dan repository adalah sumber data utama. Status Follow yang masih lokal tidak boleh ditampilkan sebagai hubungan sosial yang tersinkronisasi lintas perangkat.

## Batasan release 0.2.0

ARL masih single-creator. Statistik followers/following belum berasal dari social graph multi-pengguna. Tombol follow hanya mengubah state browser. Repository konten masih public sehingga profil dan gambar yang disimpan di sana dapat dibaca publik.
