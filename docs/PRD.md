# PRD — Aplikasi Portofolio Berbasis Website + CMS

| Informasi | Detail |
| --- | --- |
| **Versi** | 1.1 (Finalisasi kebutuhan & penyesuaian) |
| **Tanggal** | 9 Desember 2026 |
| **Stack Teknologi** | Laravel 13 · Inertia.js 3 · React 19 (TypeScript) · Tailwind CSS 4 · shadcn/ui · Laravel Fortify |
| **Status** | Final — Siap untuk pengumpulan data & implementasi |

---

## 1. Tujuan & Gambaran Umum

Aplikasi portofolio personal berbasis website untuk menampilkan profil, keterampilan, daftar proyek aplikasi yang pernah dibangun, serta koleksi sertifikat secara profesional. Pengelolaan konten dinamis (portofolio, sertifikat, dan tautan media sosial) dilakukan melalui halaman CMS internal yang diproteksi login khusus pemilik/admin.

---

## 2. Identitas Visual, Tema, & Navigasi

### 2.1 Tipografi
- **Font Utama:** Alternatif open-source yang paling mendekati *Futura*, yaitu **Jost** (geometric sans-serif yang dirancang terinspirasi langsung dari Futura), dimuat secara optimal melalui konfigurasi font Vite/Laravel.

### 2.2 Palette Warna (*Refined Professionalism*)
| Peran | Kode Warna | Penggunaan |
| --- | --- | --- |
| **Primary (Warna Utama)** | `#2C3E50` | Header/elemen utama, teks heading (light), tombol primer |
| **Secondary / Surface Dark** | `#34495E` | Elemen pendukung, hover state, permukaan sekunder |
| **Accent 1 (Teal)** | `#16A085` | Aksen interaktif, highlight, indikator aktif, badge |
| **Accent 2 (Amber)** | `#F39C12` | Penekanan CTA tertentu, aksen sekunder |
| **Background Light** | `#F7F9F9` | Latar belakang utama pada mode terang |

- **Dark Mode:** Menggunakan turunan gelap yang selaras dengan warna utama `#2C3E50` (mis. latar gelap slate `#0F172A`/`#18222C`, permukaan kartu `#22303E`, teks `#F7F9F9`, dengan aksen `#16A085` dan `#F39C12` yang tetap kontras).

### 2.3 Mode Tema & Multi-Bahasa
- **Dark Mode & Light Mode:** Pengguna dapat berpindah antara mode gelap dan terang kapan saja (preferensi tersimpan di browser).
- **Multi-Bahasa (Indonesia & Inggris):**
  - Berlaku untuk **halaman publik** (navigasi, heading, label tombol, profil singkat, label kategori keterampilan, empty state).
  - **Halaman CMS hanya menggunakan Bahasa Indonesia** (tidak memerlukan fitur ganti bahasa).
  - **Konten dinamis dari CMS** (judul/deskripsi portofolio, judul sertifikat, judul/deskripsi pengalaman) **diterjemahkan otomatis oleh sistem** (melalui cache terjemahan `translation_entries` saat disimpan di CMS dan secara on-demand via `/api/translate-batch` ketika mode Bahasa Inggris diaktifkan).

### 2.4 Tata Letak Navigasi & Kontrol Global
- **Tampilan Desktop:**
  - Navbar berada di **bagian atas** (*top navigation bar*).
  - Berisi identitas/nama, tautan navigasi (Halaman Utama & Direktori Portofolio & Sertifikat), serta tombol **Dark/Light Mode** dan **Switch Bahasa (ID / EN)**.
- **Tampilan Mobile (HP):**
  - Tombol **burger menu** menetap (*fixed*) di **samping kiri atas** untuk membuka drawer/menu navigasi.
  - Tombol **Dark/Light Mode** dan **Switch Bahasa (ID / EN)** diletakkan menetap (*floating/fixed*) di **pojok kanan bawah**.
- **Aturan Visibilitas Login:**
  - **Tidak ada tombol atau tautan Login** pada navbar maupun halaman publik mana pun.

---

## 3. Struktur Halaman & Kebutuhan Fungsional

Aplikasi terdiri dari **3 halaman utama** (ditambah halaman autentikasi `/login` tersembunyi untuk akses CMS):

### 3.1 Halaman Utama (`/`)
Data profil dan keterampilan pada halaman ini bersifat **statis** (diatur di kode), sedangkan tautan media sosial & WhatsApp diambil **dinamis dari CMS**.

1. **Section Hero:**
   - **Foto Profil:** `public/images/profile.png` (`/images/profile.png`).
   - **Nama Brand di Navbar:** `irham.portfolio`.
   - **Nama Lengkap:** `Mohammad Irham Fastabie`.
   - **Headline / Peran:** `Fullstack Software Engineer`.
   - **Profil Singkat:**
     - **ID:** *"Mohammad Irham Fastabie, mahasiswa Informatika UIN Sultan Maulana Hasanuddin Banten. Memiliki ketertarikan pada bidang Software Development, baik itu berbasis website maupun mobile. Memiliki pengalaman langsung dalam membangun proyek aplikasi berbasis website bersama tim mahasiswa dan dosen."*
     - **EN:** *"Mohammad Irham Fastabie, an Informatics student at UIN Sultan Maulana Hasanuddin Banten. Passionate about Software Development across both web and mobile platforms, with hands-on experience building web-based application projects alongside teams of students and lecturers."*
2. **Section Pengalaman & Keterampilan (Sejajar 2 Kolom di Desktop):**
   - **Kiri — Pengalaman (Timeline, Dinamis dari CMS):** Ditampilkan sebagai timeline vertikal dari pengalaman terlama ke terbaru (**pengalaman terbaru yang ditambahkan tampil di paling bawah**). Setiap entri memuat `Periode/Tahun`, `Judul/Peran`, dan `Deskripsi` (opsional).
   - **Kanan — Keterampilan (Statis):**
     - **Teknologi:** Laravel, React, Flutter.
     - **Bahasa Pemrograman:** HTML, PHP, TypeScript, Dart.
     - **Softskill:** Critical Thinking, Leadership, Creativity.
     - **Bahasa:** Indonesia (Native), Inggris, Arab *(EN: Indonesian (Native), English, Arabic)*.
3. **Tombol Navigasi (CTA):**
   - Tombol jelas untuk menuju halaman **Direktori Portofolio & Sertifikat**.
4. **Section Link Profil di Footer (Dinamis dari CMS):**
   - Ditampilkan dalam bentuk **5 kartu** (masing-masing mewakili 1 platform):
     - **LinkedIn** (mengarah ke URL LinkedIn).
     - **GitHub** (mengarah ke URL GitHub).
     - **Instagram** (mengarah ke URL Instagram).
     - **Nomor WhatsApp:** Admin mengisi nomor WA di CMS; sistem secara otomatis menormalisasi nomor (mis. `08xxx` → `628xxx`) menjadi tautan `https://wa.me/628xxx` agar pengunjung langsung terhubung ke chat WhatsApp. Jika format tidak memungkinkan dibuat tautan otomatis, sistem menampilkan nomornya secara langsung.
     - **Gmail:** Admin mengisi alamat email Gmail di CMS; sistem otomatis membuat tautan `mailto:...` pada kartu agar pengunjung dapat langsung mengirim email.

---

### 3.2 Halaman Direktori Portofolio & Sertifikat (`/portofolio`)

Semua item ditampilkan dengan urutan **terbaru terlebih dahulu** (*newest first*). Jika belum ada data, tampilkan *empty state* yang rapi.

#### Section 1: Portofolio Aplikasi
- Ditampilkan per project dalam bentuk **kartu**.
- **Layout Grid:**
  - Desktop: maksimal **2 kartu per baris**.
  - Mobile (HP): **1 kartu per baris**.
- **Isi Kartu:**
  - **Foto Project:**
    - Mendukung banyak foto (*multiple images*) dari CMS.
    - Jika memiliki **lebih dari 1 foto**, foto bergulir otomatis (*carousel*) setiap **3 detik**.
    - Jika hanya memiliki **1 foto**, gambar tampil **diam saja** (tanpa animasi/slider otomatis).
  - **Nama Project** (wajib).
  - **Deskripsi Singkat** (opsional — hanya tampil jika diisi di CMS).
  - **Tombol Aksi Opsional** (keduanya opsional — masing-masing tombol hanya tampil jika tautannya diisi di CMS):
    1. Tombol akses menuju **Link Aplikasi / Demo / Repository**.
    2. Tombol akses menuju **Link Sertifikat** terkait project.

#### Section 2: Sertifikat
- Konsep tampilan serasi dengan portofolio, namun ukuran kartu dibuat **lebih kecil**.
- **Layout Grid:**
  - Desktop: maksimal **4 kartu per baris**.
  - Mobile (HP): **2 kartu per baris**.
- **Isi Kartu:**
  - **1 Foto Sertifikat** (dapat diklik untuk memperbesar/*preview modal* agar teks sertifikat tetap terbaca jelas).
  - **Nama Sertifikat** (wajib).
  - **Penerbit & Tahun** (wajib).
  - **Tombol Link Kredensial** (opsional — hanya tampil jika tautannya diisi di CMS).

---

### 3.3 Halaman CMS (`/cms` atau `/dashboard`)

Antarmuka CMS menggunakan **Bahasa Indonesia** dan menyediakan pengelolaan data berikut:

1. **Manajemen Portofolio Aplikasi (Read, Create, Update, Delete):**
   - Field:
     - `Nama Project` (wajib, teks).
     - `Deskripsi Singkat` (opsional, teks singkat).
     - `Foto Project` (wajib minimal 1 foto saat membuat; mendukung multi-upload; format `jpg`, `jpeg`, `png`, `webp`; batas ukuran mis. 2–5 MB per file; foto dapat ditambah/dihapus saat update).
     - `Link Aplikasi / Demo / Repo` (opsional, URL valid).
     - `Link Sertifikat` (opsional, URL valid).
   - Urutan daftar & tampilan publik: terbaru dulu (`created_at DESC`).
   - File gambar lama dihapus dari storage saat foto dihapus atau item dihapus.

2. **Manajemen Sertifikat (Read, Create, Update, Delete):**
   - Field:
     - `Nama Sertifikat` (wajib, teks).
     - `Penerbit` (wajib, teks).
     - `Tahun` (wajib, angka 4 digit).
     - `Foto Sertifikat` (wajib 1 gambar saat membuat, opsional saat update; format `jpg`, `jpeg`, `png`, `webp`).
     - `Link Kredensial` (opsional, URL valid).
   - Urutan daftar & tampilan publik: terbaru dulu (`created_at DESC`).
   - File gambar lama dihapus dari storage saat diganti atau item dihapus.

3. **Manajemen Pengalaman (Read, Create, Update, Delete):**
   - Field: `Periode/Tahun` (wajib, maks 50 karakter), `Judul/Peran` (wajib), `Deskripsi` (opsional).
   - Urutan tampil publik & CMS: pengalaman baru otomatis ditambahkan ke posisi paling bawah (`sort_order ASC, id ASC`).
4. **Manajemen Link Profil Media Sosial, WhatsApp, & Gmail (Read & Update):**
   - 5 entri tetap yang dapat diperbarui nilainya sewaktu-waktu:
     - `LinkedIn` (URL).
     - `GitHub` (URL).
     - `Instagram` (URL).
     - `Nomor WhatsApp` (nomor telepon; sistem otomatis mengubah ke tautan `https://wa.me/...` di halaman publik, dengan fallback menampilkan nomor jika tidak dapat diformat otomatis).
     - `Gmail` (alamat email Gmail; sistem otomatis mengubah ke tautan `mailto:...` di halaman publik).

---

## 4. Keamanan & Autentikasi

- **Akses Terbatas Admin/Pemilik:**
  - Seluruh route CMS dan endpoint mutasi (Create, Update, Delete) dilindungi middleware `auth`.
  - Akses login hanya melalui URL langsung **`/login`** (tidak ada tombol Login di antarmuka publik).
- **Registrasi Publik Dinonaktifkan:**
  - Fitur `Features::registration()` pada Laravel Fortify dinonaktifkan agar pengunjung umum tidak dapat mendaftar akun baru.
  - Akun admin/pemilik dibuat melalui database seeder dengan autentikasi berbasis `username` (mendukung login menggunakan username `irhamfastabie26`).
- **Validasi & Keamanan Upload:**
  - Semua form divalidasi di sisi server (FormRequest Laravel), termasuk validasi MIME type & ukuran gambar serta sanitasi URL eksternal (`http`/`https`).

---

## 5. Ringkasan Model Data (Rencana Database)

1. **`users`** *(bawaan starter kit + kolom `username` unik untuk login admin)* — akun admin pemilik website.
2. **`portfolios`**
   - `id`, `title`, `description` (nullable), `project_url` (nullable), `certificate_url` (nullable), `timestamps`
3. **`portfolio_images`**
   - `id`, `portfolio_id` (FK cascade delete), `image_path`, `sort_order`, `timestamps`
4. **`certificates`**
   - `id`, `title`, `issuer`, `year`, `image_path`, `credential_url` (nullable), `timestamps`
5. **`experiences`**
   - `id`, `period`, `title`, `description` (nullable), `sort_order`, `timestamps`
6. **`social_links`**
   - `id`, `platform` (`linkedin` | `github` | `instagram` | `whatsapp` | `gmail`, unique), `value` (URL, nomor WA, atau alamat email Gmail), `timestamps`

---

## 6. Kriteria Penerimaan (Acceptance Criteria)

- [ ] Font geometric sans-serif (*Jost*) dan warna utama `#2C3E50` beserta palette *Refined Professionalism* diterapkan konsisten pada light mode dan dark mode.
- [ ] Switch bahasa (ID/EN) mengubah seluruh teks antarmuka halaman publik tanpa mengubah judul/data dinamis dari CMS.
- [ ] Pada desktop, navbar berada di atas beserta tombol tema & bahasa; pada HP, tombol burger tetap di kiri atas dan tombol tema & bahasa tetap di kanan bawah.
- [ ] Tidak ada tombol Login yang terlihat di halaman publik; akses CMS hanya melalui `/login` dan registrasi publik nonaktif.
- [ ] Kartu Portofolio menampilkan grid maks 2 kolom (desktop) / 1 kolom (HP), foto bergulir otomatis tiap 3 detik jika foto > 1, diam jika 1 foto, serta tombol link aplikasi & link sertifikat hanya muncul jika diisi.
- [ ] Kartu Sertifikat menampilkan grid maks 4 kolom (desktop) / 2 kolom (HP), 1 foto, nama, penerbit/tahun, dan tombol link kredensial opsional.
- [ ] Kartu WhatsApp otomatis membuka `https://wa.me/...` berdasarkan nomor yang diatur di CMS (atau fallback menampilkan nomor).
- [ ] Seluruh operasi CRUD Portofolio, CRUD Sertifikat, dan Update Link Profil di CMS berjalan lancar, tervalidasi, dan menampilkan data terbaru lebih dulu.
