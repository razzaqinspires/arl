# ARL — Brand & Asset Inventory

## Arah identitas

ARL berarti **Arifi Razzaq Library**. Brand ini bukan Aether. Identitas publik creator adalah **ARVEN · @arvenjiho**.

Arah visual: creative editorial technology. Gunakan dark ink, aksen mint–indigo–brass yang terkontrol, display serif yang berkarakter, sans-serif yang bersih untuk UI, dan metadata monospace. Identitas harus terasa konsisten di dashboard, feed, profile, stories, galeri, mobile dock, dan halaman autentikasi.

## Master assets

| File | Fungsi | Format |
|---|---|---|
| `public/arl-mark.svg` | Ikon/monogram utama ARL | SVG vector |
| `public/arl-wordmark.svg` | Kombinasi simbol dan wordmark | SVG vector |
| `public/arl-founder-badge.svg` | Badge peran Founder ARL | SVG vector |
| `public/arl-community-emblem.svg` | Emblem komunitas/Spaces | SVG vector |
| `public/arl-icons.svg` | Sprite ikon navigasi dan interaksi | SVG symbols |
| `app/icon.svg` | Browser/app icon | SVG vector |

## Aturan ikon

- Stroke konsisten 1.8–2 px untuk ikon UI.
- Ikon navigasi dan aksi inti memakai SVG sprite, bukan emoji atau karakter Unicode.
- Gunakan fill hanya untuk status aktif/aksen yang memang perlu.
- Semua ikon interaktif punya ukuran hit target yang memadai, label aksesibel, dan fokus keyboard.
- Jangan mengganti logo master dengan teks "A" atau inisial sementara.

## Aset foto

- Avatar menggunakan foto creator atau fallback inisial.
- Cover memiliki preset visual dan fallback warna.
- Post media dan gallery memiliki alt text, lazy loading bila sesuai, dan error fallback.
- File unggahan dibatasi sesuai validasi backend.
- Jangan menarik gambar eksternal tanpa sumber yang jelas dan izin yang sesuai.

## Badge dan verifikasi

Badge bertuliskan **Founder** adalah label role internal ARL. Tidak boleh disebut verified badge pihak ketiga dan tidak boleh mengesankan verifikasi identitas oleh platform lain.
