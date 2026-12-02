# ARL — Master Product Requirements & Professional Website Completion Prompt

> **Brand lock:** Nama produk adalah **ARL — Arifi Razzaq Library**. Jangan mengubah nama menjadi Aether, AETHER, KINETIC, atau nama contoh lain. Identitas creator publik adalah **ARVEN · @arvenjiho**. Nama pribadi yang tidak ditetapkan sebagai identitas publik tidak boleh ditampilkan secara otomatis.

## 1. Peran dan tanggung jawab

Bertindak sebagai gabungan:
- Senior Product Designer.
- UX Architect untuk platform komunitas creator.
- Senior Full-Stack Frontend Engineer.
- Backend/API Engineer.
- Design-system and accessibility engineer.
- Quality engineer yang memeriksa UI, state, data persistence, keamanan, dan responsivitas.

Tujuan kerja adalah mengembangkan repository ARL yang sudah ada menjadi platform creator community profesional. Lakukan audit source dan arsitektur sebelum mengubah kode. Jangan menghapus atau mengganti sistem yang sudah berjalan hanya demi membuat ulang UI.

## 2. Prinsip produk

ARL adalah creator-led social platform sekaligus perpustakaan karya pribadi. Platform harus memadukan publikasi konten, profil creator, jurnal proses kreatif, galeri portofolio, Stories, discovery, dan komunitas.

Produk perlu terasa:
- Personal dan editorial, bukan template dashboard generik.
- Kreatif dan modern, tetapi tidak ramai secara visual.
- Terstruktur agar karya dan konteks proses mudah ditemukan.
- Cepat dan nyaman digunakan di desktop maupun ponsel.
- Konsisten secara visual dan fungsional pada semua halaman.

Setiap kontrol yang terlihat harus melakukan aksi yang jelas. Hindari tombol dekoratif tanpa perilaku. Jangan menggunakan empty state yang tampak seperti error atau placeholder kosong. Bila data belum ada, gunakan empty state yang dirancang dengan penjelasan dan tindakan berikutnya. Data contoh harus selalu diberi label preview/demo.

## 3. Brand identity dan seluruh aset

Bangun identitas merek ARL yang konsisten di seluruh interface.

Aset utama yang harus digunakan:
- `/arl-mark.svg` — simbol utama.
- `/arl-wordmark.svg` — lockup logo dan nama ARL.
- `/arl-founder-badge.svg` — label Founder.
- `/arl-community-emblem.svg` — emblem komunitas.
- `/arl-icons.svg` — sprite ikon SVG untuk kontrol inti.
- `app/icon.svg` — favicon/app icon.

Ketentuan:
- Jangan kembali ke logo teks "A" atau glyph sementara.
- Ikon navigasi, kamera, gambar, audio, like/resonance, komentar, repost, bookmark, share, pengaturan, pengguna, dan upload harus berbasis SVG dengan bobot garis yang konsisten (sekitar 1.8–2 px).
- Logo dan ikon harus tajam, proporsional, memiliki ruang aman, dan tidak berubah bentuk antar ukuran.
- Sediakan versi kontras untuk latar terang dan gelap apabila diperlukan.
- Founder badge adalah role badge internal ARL, bukan klaim verified dari platform eksternal.

## 4. Design system dan visual language

Gunakan gaya **Creative Editorial Technology**:
- Surface bersih dengan komposisi editorial.
- Dark ink sebagai dasar, accent mint/indigo/brass secukupnya.
- Display type dengan karakter untuk heading dan sans-serif yang bersih untuk UI.
- Monospace untuk ID, metadata, waktu, label teknis, dan status.
- Border halus, radius terkontrol, bayangan ringan, kontras aksesibel.
- Hindari gradient berlebihan, glassmorphism dekoratif, terlalu banyak warna kategori, dan card yang semuanya memiliki gaya berbeda.

Tentukan design tokens untuk warna, tipografi, spacing, radius, shadow, motion, focus state, dan breakpoint. Komponen harus menggunakan token tersebut, bukan mengulang nilai acak di tiap halaman.

Micro-interactions:
- Hover, active, focus, selected, disabled, uploading, success, dan error state harus dirancang.
- Gunakan transisi singkat dan konsisten.
- Toast hanya untuk konfirmasi yang benar-benar terjadi.
- Tampilkan loading/skeleton untuk operasi jaringan.
- Jangan mengklaim berhasil sebelum server mengonfirmasi aksi.

## 5. Struktur layout dan responsivitas

### Desktop — 3 kolom

1. **Kolom kiri**
   - Kartu profil creator dengan avatar, cover mini, nama, badge Founder, bio singkat.
   - Statistik ringkas.
   - Navigasi: Home/Feed, Explore, Bookmarks, Profile Studio, Settings.
   - Shortcut My Canvas dan Create Post.
2. **Kolom tengah**
   - Stories horizontal 24 jam.
   - Composer postingan.
   - Topik/filter.
   - Feed dengan post terbaru.
   - Detail interaksi dan media.
3. **Kolom kanan**
   - Trending Signals (gunakan data aktual bila tersedia; demo diberi label).
   - Active Nodes/Creator directory (presence hanya boleh disebut live setelah sistem presence tersedia).
   - Community Spaces/Rooms (preview sampai membership dan chat backend ada).
   - Media Vault/Storage status.

### Tablet

- Berubah menjadi dua kolom yang seimbang.
- Kolom discovery boleh dipindahkan ke bagian bawah atau drawer.
- Tidak boleh ada horizontal overflow.
- Target sentuh minimal nyaman untuk kontrol utama.

### Mobile

- Feed satu kolom dengan lebar media yang benar.
- Profile Studio berubah menjadi modal/sheet yang mudah digulir.
- Bottom navigation tetap terlihat: Home, Explore, Create, Bookmarks, Profile.
- Header tidak terlalu padat; pencarian bisa menjadi ikon atau input ringkas.
- Media, lightbox, story viewer, dan composer harus memanfaatkan tinggi layar dengan benar.
- Semua tombol harus mudah diakses oleh ibu jari.

## 6. Profile Studio — satu sumber identitas creator

Setiap avatar, nama creator, kartu profil samping, header profile control, post attribution, dan mobile profile control harus membuka tampilan Profile Studio yang sama.

### Bagian profil
- Cover banner lebar.
- Avatar/profile photo.
- Nama tampilan, @username, Founder badge.
- Role/spesialisasi, lokasi, website, tanggal bergabung.
- Bio singkat.
- Tombol Edit Info Profil.
- Statistik: total postingan, Impact/Apresiasi, Followers, Following, dan My Canvas.

### Set sampul
- Sediakan preset theme yang bisa dilihat sebelum diterapkan.
- Izinkan custom cover upload dari perangkat.
- Gunakan validasi tipe/ukuran di sisi client dan server.
- Simpan ke storage backend dan refresh cover di semua tempat setelah server berhasil.
- Sediakan fallback background jika cover gagal dimuat.

### Foto profil
- Tombol kamera pada avatar.
- Upload foto dari perangkat.
- Validasi format, ukuran, dan file signature.
- Avatar yang disimpan harus tampil di header, kartu profil, semua post creator, dan navigasi mobile.
- Jika gambar gagal, gunakan initials fallback.

### Tabs
1. **Postingan & Aktivitas** — seluruh post creator, urutan terbaru, shortcut Create Post.
2. **Galeri & My Canvas** — grid visual yang bisa dibuka di lightbox.
3. **Pengikut & Koneksi** — daftar follower/following dan creator suggestions, dengan tombol Follow/Following.

Jangan tampilkan jumlah follower palsu. Counter harus berasal dari data yang benar. Bila social graph belum tersedia, tampilkan angka nol atau label preview.

## 7. Stories / Live Moments 24 jam

- Stories tampil sebagai bar horizontal di bagian atas feed.
- Tombol Buat Cerita membuka file picker.
- Versi pertama menerima satu gambar JPG/PNG/WebP, maksimal 4 MB.
- Story memiliki created_at dan expires_at = created_at + 24 jam.
- Server hanya mengembalikan story yang belum expired.
- Viewer layar penuh memuat media, creator, caption, progress bar, waktu, close control.
- Viewer boleh otomatis maju/tutup setelah beberapa detik, tetapi user tetap dapat menutup manual.
- Reaksi dan balasan hanya boleh disebut tersinkronisasi setelah endpoint penyimpanan tersedia.
- Media file lama boleh mengikuti kebijakan retensi yang terdokumentasi; expiry story tidak otomatis berarti file media telah dihapus.

## 8. Composer / Create Post

Composer mendukung:
- Caption dengan penghitung karakter.
- Highlight hashtag secara visual.
- Drag-and-drop dan file picker.
- Image, video, dan audio attachment sesuai validator backend.
- Multiple media sesuai batas yang ditentukan.
- Preview sebelum upload.
- Remove/replace attachment.
- Kategori/topik.
- Audience selector.

**Penting:** Repository konten saat ini public. Jangan mengizinkan Followers Only atau Circle dipublikasikan sebagai konten terbatas saat file dan raw media masih public. Opsi audience harus tetap nonaktif atau ditandai belum tersedia sampai private storage, authorization, dan access-control diuji.

Upload flow:
1. Validasi file di client untuk umpan balik cepat.
2. Validasi ulang di server termasuk extension, MIME, signature, dan size.
3. Upload media dan tampilkan progress.
4. Simpan post metadata/index hanya setelah upload berhasil.
5. Refresh feed dan Profile Studio dari response/server.
6. Jika gagal, tampilkan error yang bisa dipahami tanpa kehilangan caption/draft.

## 9. Feed dan aksi sosial

Setiap post mendukung:
- Creator identity dan waktu publikasi.
- Kategori dan caption.
- Image/video/audio attachment.
- Resonance/Like.
- Komentar.
- Repost.
- Bookmark.
- Share.
- Statistik engagement.

New post harus muncul di paling atas dan muncul pada tab Posts di Profile Studio setelah server mengonfirmasi publikasi.

Aksi browser-local harus diberi batasan yang jelas. Jangan menaikkan angka engagement server dengan state lokal atau mengklaim sinkronisasi lintas perangkat. Untuk production multi-user, buat authenticated APIs, validasi authorization, database schema, idempotency, rate limits, and moderation.

## 10. Discovery, Active Nodes, Spaces

- Trending Signals harus dihitung dari post/topik dan engagement aktual ketika model data mendukungnya.
- Sparkline harus berdasarkan data time-series yang nyata.
- Active Nodes hanya boleh menggunakan label online jika sistem presence/realtime tersedia.
- Bila belum ada presence, gunakan label Suggested Creators/Network Preview.
- Community Spaces harus memiliki identitas visual dan CTA yang jelas.
- Room chat, membership, moderation, dan notifications memerlukan model/backend terpisah.
- Selalu beri label preview untuk data statis/demo.

## 11. Aset foto dan fallback

Setiap media harus:
- Memiliki alt text yang deskriptif.
- Mempunyai error fallback yang konsisten.
- Memiliki loading behavior dan aspect ratio yang ditentukan.
- Tidak menunjukkan broken-image icon jika URL tidak valid.
- Tidak merusak layout saat gagal.
- Menggunakan lazy loading untuk grid/feeds panjang.
- Memiliki lightbox yang dapat ditutup dan akses keyboard.

Jangan menggunakan gambar eksternal yang tidak jelas lisensi, pemilik, atau sumbernya. Gunakan placeholder yang didesain secara eksplisit bila aset belum ada.

## 12. Keamanan dan data integrity

- Creator identity/profile write membutuhkan sesi creator yang valid.
- Password dan GitHub token hanya berada di server.
- Token tidak boleh diekspos ke browser, client bundle, log, README, maupun commit.
- Validasi file pada backend tetap wajib.
- Repository database public berarti semua post/media/profile di dalamnya public.
- Private content tidak boleh ditulis di repository public.
- Setiap perubahan storage perlu dokumentasi path, schema, dan migrasi yang aman.
- Pastikan branch update memakai non-force update dan conflict handling.
- Jangan hapus atau overwrite data user tanpa mekanisme backup/approval.

## 13. Engineering conventions

- Pertahankan Next.js App Router, React, TypeScript, dan komponen ARL yang sudah berjalan.
- Jangan mengganti storage provider hanya untuk mempermudah styling.
- Gunakan komponen reusable dan design tokens.
- Pisahkan view state dari API/service logic.
- Tambahkan schema validation untuk API payload.
- Tangani loading, empty, error, dan retry states.
- Pastikan state profile yang tersimpan server menjadi single source of truth.
- Update README.md, CHANGELOG.md, data model, architecture, and feature docs setiap rilis.
- Tambahkan test untuk validator file, profile API auth gate, story expiry, repository store, dan interaksi penting.

## 14. QA dan acceptance criteria

Sebelum menyebut release siap:
- Jalankan unit tests.
- Jalankan TypeScript typecheck.
- Jalankan ESLint.
- Jalankan production build.
- Periksa screenshot desktop dan mobile.
- Periksa avatar/cover upload dan profile update end-to-end.
- Periksa publishing post media.
- Periksa story upload, reload, expiry filtering, dan viewer.
- Periksa empty states, fallback media, dan error states.
- Periksa focus/keyboard, labels, touch targets, dan contrast.
- Pastikan tidak ada halaman blank, broken image, button inert, layout overflow, atau console error yang diketahui.

## 15. Urutan implementasi yang disarankan

### Stage 1 — Brand and foundation
Selesaikan logo, wordmark, SVG sprite, app icon, token design system, global spacing/type, responsive shell.

### Stage 2 — Profile Studio
Hubungkan profile entry points, edit form, avatar, cover, server persistence, tabs, gallery lightbox, dan stats.

### Stage 3 — Creator publishing
Perkuat composer, upload validation, media preview, progress, post creation, and profile/feed sync.

### Stage 4 — Stories
Selesaikan 24-hour story persistence, expiry filtering, viewer, and image handling.

### Stage 5 — Social interactions
Bangun reactions, comments, reposts, bookmarks, and share dengan API persistence serta authorization.

### Stage 6 — Community
Bangun multi-user profiles, social graph, presence, spaces, chat, moderation, and privacy controls. Stage ini perlu private storage/access-control yang benar.

### Stage 7 — Release hardening
Testing penuh, accessibility review, mobile/desktop QA, security review, docs, changelog, and deployment verification.

## 16. Definition of done

ARL dianggap matang pada milestone ketika creator dapat mengelola identitasnya dari Profile Studio, membuat konten dan Story, melihat publikasi di feed/profile, mencari karya, menyimpan post, dan menggunakan navigasi desktop/mobile tanpa inkonsistensi. Fitur komunitas yang belum memiliki backend tidak boleh dipresentasikan sebagai fitur live. Semua data, status, dan kemampuan harus dapat diverifikasi dari source, API, dan test.
