-- =============================================================================
-- IFLC (International Father's Love Church) — Cloud Database & Media Schema
-- Kompatibel dengan PostgreSQL / Supabase (siap dijalankan di Supabase SQL Editor)
-- =============================================================================

-- 1. Tabel Cabang & Pos Pelayanan IFLC (12 Kota)
CREATE TABLE IF NOT EXISTS public.branches (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  code_label TEXT NOT NULL,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  badge TEXT NOT NULL,
  island TEXT NOT NULL,
  role TEXT NOT NULL,
  address TEXT NOT NULL,
  maps_url TEXT NOT NULL,
  image_path TEXT NOT NULL DEFAULT 'assets/images/iflc-vision-bg.webp',
  tz_note TEXT NOT NULL DEFAULT 'Waktu Indonesia Barat (WIB)',
  contact_phone TEXT NOT NULL DEFAULT '0816-988-008',
  contact_label TEXT NOT NULL DEFAULT 'Hotline Sekretariat',
  custom_schedules JSONB,
  pos_x NUMERIC(5,2) NOT NULL,
  pos_y NUMERIC(5,2) NOT NULL,
  is_hq BOOLEAN NOT NULL DEFAULT FALSE,
  label_pos TEXT NOT NULL DEFAULT 'label-top',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Jadwal Ibadah Raya Minggu (3 Sesi)
CREATE TABLE IF NOT EXISTS public.worship_schedules (
  id BIGSERIAL PRIMARY KEY,
  code_label TEXT NOT NULL,
  session_label TEXT NOT NULL,
  title TEXT UNIQUE NOT NULL,
  time_range TEXT NOT NULL,
  description TEXT NOT NULL,
  has_sunday_school BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Acara Spesial IFLC
CREATE TABLE IF NOT EXISTS public.events (
  id BIGSERIAL PRIMARY KEY,
  badge TEXT NOT NULL,
  title TEXT UNIQUE NOT NULL,
  date_label TEXT NOT NULL,
  time_label TEXT NOT NULL,
  location_label TEXT NOT NULL,
  image_path TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  whatsapp_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Program Online Service (Morning Blessing & Thoms Ngopi Bareng)
CREATE TABLE IF NOT EXISTS public.online_programs (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  badge TEXT NOT NULL,
  title TEXT NOT NULL,
  days_label TEXT NOT NULL,
  time_label TEXT NOT NULL,
  speaker TEXT NOT NULL,
  description TEXT NOT NULL,
  stream_platforms TEXT NOT NULL,
  detail_label TEXT NOT NULL,
  detail_value TEXT NOT NULL,
  zoom_meeting_id TEXT,
  zoom_passcode TEXT,
  whatsapp_admin TEXT,
  youtube_url TEXT NOT NULL,
  image_path TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Media & Video Website (Menyimpan URL Video Latar Hero)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id BIGSERIAL PRIMARY KEY,
  asset_key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  media_type TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  local_path TEXT NOT NULL,
  remote_url TEXT NOT NULL,
  poster_path TEXT,
  file_size_bytes BIGINT,
  metadata JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- Storage Bucket Publik untuk Video & Media (Khusus Supabase Storage)
-- =============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('iflc-media', 'iflc-media', true)
ON CONFLICT (id) DO NOTHING;

-- Aktifkan Public Read (RLS) agar Website Statis GitHub Pages dapat membaca data
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worship_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.online_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read branches" ON public.branches;
CREATE POLICY "Public read branches" ON public.branches FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read worship_schedules" ON public.worship_schedules;
CREATE POLICY "Public read worship_schedules" ON public.worship_schedules FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read events" ON public.events;
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read online_programs" ON public.online_programs;
CREATE POLICY "Public read online_programs" ON public.online_programs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read media_assets" ON public.media_assets;
CREATE POLICY "Public read media_assets" ON public.media_assets FOR SELECT USING (true);

-- =============================================================================
-- Seed Data Resmi IFLC
-- =============================================================================
INSERT INTO public.media_assets (asset_key, title, media_type, mime_type, local_path, remote_url, poster_path, file_size_bytes, metadata)
VALUES (
  'hero_background_video',
  'IFLC Hero Worship Background Video (4K 60fps)',
  'video',
  'video/mp4',
  'assets/videos/hero-worship.mp4',
  'https://stevannes.github.io/IFLC_landing_page/assets/videos/hero-worship.mp4',
  'assets/images/hero-video-poster.jpg',
  43183328,
  '{"resolution": "3840x2160", "fps": 60, "duration_seconds": 45, "faststart": true, "muted_loop": true}'::JSONB
)
ON CONFLICT (asset_key) DO UPDATE SET
  remote_url = EXCLUDED.remote_url,
  metadata = EXCLUDED.metadata;

INSERT INTO public.branches (slug, code_label, name, region, badge, island, role, address, maps_url, image_path, tz_note, pos_x, pos_y, is_hq, label_pos, sort_order)
VALUES
  ('pontianak', '01 / PUSAT • KALBAR', 'Pontianak', 'Kalimantan Barat', 'PUSAT • KALIMANTAN BARAT', 'kalimantan', 'Pusat IFLC', 'IFLC Pontianak, Jl. Adisucipto KM 7,8 No. 4 (Belakang Apotek DS), Pontianak, Kalimantan Barat, Indonesia', 'https://maps.app.goo.gl/xhNEWJWj16o9fW4w9', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 33.4, 42.3, true, 'label-left', 1),
  ('simpang-pangaal', '02 / KALIMANTAN BARAT', 'Simpang Pangaal', 'Kalimantan Barat', 'CABANG • KALBAR', 'kalimantan', 'Cabang IFLC', 'IFLC Cabang Simpang Pangaal, Kalimantan Barat, Indonesia. Hubungi Hotline 0816-988-008 untuk titik lokasi lengkap.', 'https://www.google.com/maps/search/?api=1&query=Simpang+Pangaal+Kalimantan+Barat', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 33.8, 37.5, false, 'label-top', 2),
  ('ringo', '03 / KALIMANTAN BARAT', 'Ringo', 'Kalimantan Barat', 'CABANG • KALBAR', 'kalimantan', 'Cabang IFLC', 'IFLC Cabang Ringo, Kalimantan Barat, Indonesia. Hubungi Hotline 0816-988-008 untuk titik lokasi lengkap.', 'https://www.google.com/maps/search/?api=1&query=Ringo+Kalimantan+Barat', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 37.8, 39.2, false, 'label-right', 3),
  ('palangkaraya', '04 / KALIMANTAN TENGAH', 'Palangkaraya', 'Kalimantan Tengah', 'CABANG • KALIMANTAN TENGAH', 'kalimantan', 'Cabang IFLC', 'IFLC Cabang Palangkaraya, Kalimantan Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi ruang ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Palangkaraya+Kalimantan+Tengah', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 40.3, 49.0, false, 'label-bottom', 4),
  ('medan', '05 / SUMATERA UTARA', 'Medan', 'Sumatera Utara', 'CABANG • SUMUT', 'sumatera', 'Cabang IFLC', 'IFLC Cabang Medan, Sumatera Utara, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Medan+Sumatera+Utara', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 12.2, 31.2, false, 'label-top', 5),
  ('batam', '06 / KEPULAUAN RIAU', 'Batam', 'Kepulauan Riau', 'CABANG • KEPULAUAN RIAU', 'sumatera', 'Cabang IFLC', 'IFLC Cabang Batam, Kepulauan Riau, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Batam+Kepulauan+Riau', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 22.6, 39.3, false, 'label-right', 6),
  ('singapura', '07 / INTERNASIONAL', 'Singapura', 'Singapura', 'CABANG • INTERNASIONAL', 'sumatera', 'Cabang IFLC', 'IFLC Cabang Internasional Singapura. Hubungi Hotline 0816-988-008 untuk jadwal & lokasi persekutuan setempat.', 'https://www.google.com/maps/search/?api=1&query=Singapore', 'assets/images/iflc-vision-bg.webp', 'Jadwal mengikuti WIB (SGT +1 Jam)', 22.1, 36.8, false, 'label-top', 7),
  ('lampung', '08 / LAMPUNG', 'Lampung', 'Lampung', 'CABANG • LAMPUNG', 'sumatera', 'Cabang IFLC', 'IFLC Cabang Lampung, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Bandar+Lampung', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 24.4, 58.6, false, 'label-left', 8),
  ('tangerang', '09 / BANTEN', 'Tangerang', 'Banten', 'CABANG • BANTEN', 'jawa', 'Cabang IFLC', 'IFLC Tangerang, Time Square Paramount Blok 82518-82718, Gading Serpong, Tangerang, Banten', 'https://maps.app.goo.gl/D8M2tJA3k8jKEU4KA', 'assets/images/iflc-tangerang.webp', 'Waktu Indonesia Barat (WIB)', 26.8, 64.2, false, 'label-bottom', 9),
  ('tegal', '10 / JAWA TENGAH', 'Tegal', 'Jawa Tengah', 'CABANG • JAWA TENGAH', 'jawa', 'Cabang IFLC', 'IFLC Cabang Tegal, Jawa Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Tegal+Jawa+Tengah', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 32.2, 67.2, false, 'label-top', 10),
  ('semarang', '11 / JAWA TENGAH', 'Semarang', 'Jawa Tengah', 'CABANG • JAWA TENGAH', 'jawa', 'Cabang IFLC', 'IFLC Cabang Semarang, Jawa Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Semarang+Jawa+Tengah', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 34.4, 67.6, false, 'label-bottom', 11),
  ('surabaya', '12 / JAWA TIMUR', 'Surabaya', 'Jawa Timur', 'CABANG • JAWA TIMUR', 'jawa', 'Cabang IFLC', 'IFLC Cabang Surabaya, Jawa Timur, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Surabaya+Jawa+Timur', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 38.6, 68.7, false, 'label-top', 12)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.worship_schedules (code_label, session_label, title, time_range, description, has_sunday_school, sort_order)
VALUES
  ('01 / IBADAH PAGI', 'Sesi 1 • Ibadah Pagi', 'Ibadah 1', '06:00 – 08:00 WIB', 'Awali hari Minggu Anda dengan penyembahan yang khidmat, firman Tuhan yang membangun, serta doa mujizat dan pemulihan.', false, 1),
  ('02 / IBADAH SIANG', 'Sesi 2 • Ibadah Siang', 'Ibadah 2', '10:00 – 12:00 WIB', 'Ibadah raya bersama seluruh keluarga dengan pujian penyembahan penuh, pengajaran firman alkitabiah, dan persekutuan yang hangat.', false, 2),
  ('03 / IBADAH SORE & SEKOLAH MINGGU', 'Sesi 3 • Ibadah Sore & Sekolah Minggu', 'Ibadah 3', '17:00 – 19:00 WIB', 'Hadirat Tuhan yang teduh di sore hingga malam hari dengan penyembahan mendalam, doa kesembuhan ilahi, serta dilengkapi kelas Sekolah Minggu untuk anak-anak.', true, 3)
ON CONFLICT (title) DO NOTHING;

INSERT INTO public.events (badge, title, date_label, time_label, location_label, image_path, youtube_url, whatsapp_url, sort_order)
VALUES
  ('NATAL SPECIAL', 'Christmas Celebration', 'Selasa, 01 Desember 2026', 'Pukul 18:00 WIB', 'IFLC Pontianak • Live YouTube', 'assets/images/event-christmas-celebration.jpg', 'https://www.youtube.com/@ThomsHallyessTV', 'https://wa.me/62816988008?text=Halo%20IFLC%2C%20saya%20ingin%20info%20Christmas%20Celebration', 1),
  ('HARI NATAL', 'Ibadah Perayaan Natal', 'Jumat, 25 Desember 2026', 'Pukul 09:00 WIB', 'IFLC Pontianak • Live YouTube', 'assets/images/event-ibadah-natal.jpg', 'https://www.youtube.com/@ThomsHallyessTV', 'https://wa.me/62816988008?text=Halo%20IFLC%2C%20saya%20ingin%20info%20Ibadah%20Perayaan%20Natal', 2),
  ('TUTUP TAHUN • ANOINTING', 'Grateful for the Journey', 'Kamis, 31 Desember 2026', 'Pukul 22:00 WIB', 'IFLC Pontianak • Live YouTube', 'assets/images/event-grateful-journey.jpg', 'https://www.youtube.com/@ThomsHallyessTV', 'https://wa.me/62816988008?text=Halo%20IFLC%2C%20saya%20ingin%20info%20Grateful%20for%20the%20Journey', 3),
  ('TAHUN BARU 2027', 'Don''t Just Start, Start Right!', 'Jumat, 01 Januari 2027', 'Pukul 10:00 WIB', 'IFLC Pontianak • Live YouTube', 'assets/images/event-start-right.jpg', 'https://www.youtube.com/@ThomsHallyessTV', 'https://wa.me/62816988008?text=Halo%20IFLC%2C%20saya%20ingin%20info%20Start%20Right%202027', 4)
ON CONFLICT (title) DO NOTHING;

INSERT INTO public.online_programs (slug, badge, title, days_label, time_label, speaker, description, stream_platforms, detail_label, detail_value, zoom_meeting_id, zoom_passcode, whatsapp_admin, youtube_url, image_path, sort_order)
VALUES
  ('morning-blessing', 'DOA PAGI • LIVE', 'Morning Blessing', 'Senin – Sabtu', 'Pukul 05:00 WIB', 'Pdm. Thomas Candra (Gembala Sidang IFLC)', 'Awali hari Anda dalam hadirat Tuhan bersama Pdm. Thomas Candra — doa fajar, pujian penyembahan, pengajaran firman Tuhan, dan perjamuan kudus bersama jemaat dari berbagai kota.', 'YouTube IFLC Church (@FATHERSLOVECHURCH), Zoom & Facebook IFLC', 'Onsite:', 'IFLC Pontianak, Jl. Adisucipto KM 7,8 No. 4 (Belakang Apotek DS)', '810 8452 2351', 'yoDoaFajar', '0822-8409-6063', 'https://www.youtube.com/@FATHERSLOVECHURCH', 'assets/images/morning-blessing-hd.jpg', 1),
  ('thoms-ngopi-bareng', 'THOMS HALLYESS TV • LIVE', 'Thoms Ngopi Bareng', 'Senin & Jumat', 'Pukul 19:00 WIB', 'Ps. Daud Tony & Ps. Thomas Candra', 'Perbincangan rohani penuh kuasa dan inspiratif bersama Ps. Daud Tony & Ps. Thomas Candra — membahas kebenaran firman Tuhan, kesaksian mujizat, dan jawaban iman bagi kehidupan sehari-hari.', 'YouTube Thoms Hallyess TV (@ThomsHallyessTV) & Zoom Meeting', 'Format:', 'Live Talkshow Rohani, Pengajaran & Doa Bersama', NULL, NULL, '0822-8409-6063', 'https://www.youtube.com/@ThomsHallyessTV', 'assets/images/thoms-ngopi-bareng-hd.jpg', 2)
ON CONFLICT (slug) DO NOTHING;
