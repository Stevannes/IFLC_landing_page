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

-- 5. Tabel Media Website (Video, Audio Lagu & Seluruh Gambar Resmi IFLC)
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

-- 6. Tabel Lagu Pujian Gembala Sidang IFLC (Audio + Sampul + Link YouTube)
CREATE TABLE IF NOT EXISTS public.pastor_songs (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  track_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  credits TEXT NOT NULL,
  description TEXT NOT NULL,
  audio_path TEXT NOT NULL,
  audio_remote_url TEXT NOT NULL,
  audio_mime_type TEXT NOT NULL,
  audio_size_bytes BIGINT,
  cover_image_path TEXT NOT NULL,
  cover_remote_url TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  is_looping BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- Storage Bucket Publik untuk Video, Audio & Gambar (Khusus Supabase Storage)
-- =============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('iflc-media', 'iflc-media', true)
ON CONFLICT (id) DO NOTHING;

-- Aktifkan Public Read (GRANT + RLS) agar Website Statis GitHub Pages dapat membaca data
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON
  public.branches,
  public.worship_schedules,
  public.events,
  public.online_programs,
  public.media_assets,
  public.pastor_songs
TO anon, authenticated;

ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worship_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.online_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pastor_songs ENABLE ROW LEVEL SECURITY;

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

DROP POLICY IF EXISTS "Public read pastor_songs" ON public.pastor_songs;
CREATE POLICY "Public read pastor_songs" ON public.pastor_songs FOR SELECT USING (true);

-- =============================================================================
-- Seed Data Resmi Media Assets (1 Video + 5 Lagu + 22 Gambar = 28 Aset)
-- =============================================================================
INSERT INTO public.media_assets (asset_key, title, media_type, mime_type, local_path, remote_url, poster_path, file_size_bytes, metadata)
VALUES
  ('hero_background_video', 'IFLC Hero Worship Background Video (4K 60fps)', 'video', 'video/mp4', 'assets/videos/hero-worship.mp4', 'https://stevannes.github.io/IFLC_landing_page/assets/videos/hero-worship.mp4', 'assets/images/hero-video-poster.jpg', 43183328, '{"resolution": "3840x2160", "fps": 60, "duration_seconds": 45, "faststart": true, "muted_loop": true}'::JSONB),

  -- Audio Lagu Pujian Gembala Sidang
  ('song_yesus_setia_audio', 'Audio Lagu: Yesus Setia', 'audio', 'video/mp4', 'assets/audio/yesus-setia.mp4', 'https://stevannes.github.io/IFLC_landing_page/assets/audio/yesus-setia.mp4', 'assets/images/yesus-setia.jpg', 57507045, '{"track_number": 1, "loop": true}'::JSONB),
  ('song_diberkatilah_audio', 'Audio Lagu: Diberkatilah', 'audio', 'video/mp4', 'assets/audio/diberkatilah.mp4', 'https://stevannes.github.io/IFLC_landing_page/assets/audio/diberkatilah.mp4', 'assets/images/diberkatilah.jpg', 35579032, '{"track_number": 2, "loop": true}'::JSONB),
  ('song_disaat_tak_setia_audio', 'Audio Lagu: DISAAT TAK SETIA TUHAN SETIA', 'audio', 'audio/mpeg', 'assets/audio/disaat-tak-setia.mp3', 'https://stevannes.github.io/IFLC_landing_page/assets/audio/disaat-tak-setia.mp3', 'assets/images/disaat-tak-setia.jpg', 1167808, '{"track_number": 3, "loop": true}'::JSONB),
  ('song_ku_mau_iring_mu_audio', 'Audio Lagu: Ku Mau Iring-Mu', 'audio', 'video/mp4', 'assets/audio/ku-mau-iring-mu.mp4', 'https://stevannes.github.io/IFLC_landing_page/assets/audio/ku-mau-iring-mu.mp4', 'assets/images/ku-mau-iring-mu.jpg', 90705244, '{"track_number": 4, "loop": true}'::JSONB),
  ('song_selalu_ditolong_tuhan_audio', 'Audio Lagu: Selalu Ditolong Tuhan', 'audio', 'audio/mp4', 'assets/audio/selalu-ditolong-tuhan.m4a', 'https://stevannes.github.io/IFLC_landing_page/assets/audio/selalu-ditolong-tuhan.m4a', 'assets/images/selalu-ditolong-tuhan.jpg', 3475863, '{"track_number": 5, "loop": true}'::JSONB),

  -- Gambar Utama Website & Gembala Sidang
  ('iflc_logo', 'Logo Resmi IFLC (International Father''s Love Church)', 'image', 'image/png', 'assets/images/iflc-logo.png', 'https://stevannes.github.io/IFLC_landing_page/assets/images/iflc-logo.png', NULL, 7145, '{"section": "brand"}'::JSONB),
  ('hero_video_poster', 'Poster Video Latar Hero IFLC', 'image', 'image/jpeg', 'assets/images/hero-video-poster.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/hero-video-poster.jpg', NULL, 83879, '{"section": "hero"}'::JSONB),
  ('worship_hero_photo', 'Foto Penyembahan Hero IFLC', 'image', 'image/jpeg', 'assets/images/worship-hero.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/worship-hero.jpg', NULL, 737399, '{"section": "hero"}'::JSONB),
  ('vision_hall_photo', 'Ruang Ibadah International Father''s Love Church', 'image', 'image/webp', 'assets/images/iflc-vision-bg.webp', 'https://stevannes.github.io/IFLC_landing_page/assets/images/iflc-vision-bg.webp', NULL, 48486, '{"section": "vision"}'::JSONB),
  ('tangerang_branch_photo', 'Gedung Ibadah IFLC Cabang Tangerang', 'image', 'image/webp', 'assets/images/iflc-tangerang.webp', 'https://stevannes.github.io/IFLC_landing_page/assets/images/iflc-tangerang.webp', NULL, 35388, '{"section": "branches", "slug": "tangerang"}'::JSONB),
  ('indonesia_singapore_map', 'Peta Jangkauan Cabang IFLC Indonesia & Singapura', 'image', 'image/jpeg', 'assets/images/indonesia-singapore-map.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/indonesia-singapore-map.jpg', NULL, 494915, '{"section": "locations"}'::JSONB),
  ('pastor_portrait', 'Foto Potret Gembala Sidang Pdm. Thomas Candra Susento, S.Th.', 'image', 'image/jpeg', 'assets/images/pastor-portrait.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/pastor-portrait.jpg', NULL, 552054, '{"section": "gembala-sidang"}'::JSONB),

  -- Sampul Lagu Gembala Sidang & Diskografi
  ('song_yesus_setia_cover', 'Sampul Lagu: Yesus Setia', 'image', 'image/jpeg', 'assets/images/yesus-setia.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/yesus-setia.jpg', NULL, 73933, '{"section": "gembala-sidang", "track_number": 1}'::JSONB),
  ('song_diberkatilah_cover', 'Sampul Lagu: Diberkatilah', 'image', 'image/jpeg', 'assets/images/diberkatilah.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/diberkatilah.jpg', NULL, 494631, '{"section": "gembala-sidang", "track_number": 2}'::JSONB),
  ('song_disaat_tak_setia_cover', 'Sampul Lagu: DISAAT TAK SETIA TUHAN SETIA', 'image', 'image/jpeg', 'assets/images/disaat-tak-setia.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/disaat-tak-setia.jpg', NULL, 602195, '{"section": "gembala-sidang", "track_number": 3}'::JSONB),
  ('song_ku_mau_iring_mu_cover', 'Sampul Lagu: Ku Mau Iring-Mu', 'image', 'image/jpeg', 'assets/images/ku-mau-iring-mu.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/ku-mau-iring-mu.jpg', NULL, 629616, '{"section": "gembala-sidang", "track_number": 4}'::JSONB),
  ('song_selalu_ditolong_tuhan_cover', 'Sampul Lagu: Selalu Ditolong Tuhan', 'image', 'image/jpeg', 'assets/images/selalu-ditolong-tuhan.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/selalu-ditolong-tuhan.jpg', NULL, 608394, '{"section": "gembala-sidang", "track_number": 5}'::JSONB),
  ('album_embrace_cover', 'Sampul Diskografi: Dalam Pelukan Kasih Bapa', 'image', 'image/png', 'assets/images/album-embrace.png', 'https://stevannes.github.io/IFLC_landing_page/assets/images/album-embrace.png', NULL, 689672, '{"section": "discography"}'::JSONB),
  ('album_morning_mercies_cover', 'Sampul Diskografi: Kemurahan di Pagi Hari', 'image', 'image/png', 'assets/images/album-morning-mercies.png', 'https://stevannes.github.io/IFLC_landing_page/assets/images/album-morning-mercies.png', NULL, 591631, '{"section": "discography"}'::JSONB),
  ('album_candlelight_cover', 'Sampul Diskografi: Doa Malam yang Kudus', 'image', 'image/png', 'assets/images/album-candlelight.png', 'https://stevannes.github.io/IFLC_landing_page/assets/images/album-candlelight.png', NULL, 507817, '{"section": "discography"}'::JSONB),
  ('album_pure_cover', 'Sampul Album: Murni & Tak Bercacat', 'image', 'image/png', 'assets/images/album-pure.png', 'https://stevannes.github.io/IFLC_landing_page/assets/images/album-pure.png', NULL, 654745, '{"section": "discography"}'::JSONB),

  -- Gambar Acara Spesial & Program Online
  ('event_christmas_celebration', 'Poster Acara: Christmas Celebration', 'image', 'image/jpeg', 'assets/images/event-christmas-celebration.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/event-christmas-celebration.jpg', NULL, 261516, '{"section": "events"}'::JSONB),
  ('event_ibadah_natal', 'Poster Acara: Ibadah Perayaan Natal', 'image', 'image/jpeg', 'assets/images/event-ibadah-natal.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/event-ibadah-natal.jpg', NULL, 241102, '{"section": "events"}'::JSONB),
  ('event_grateful_journey', 'Poster Acara: Grateful for the Journey', 'image', 'image/jpeg', 'assets/images/event-grateful-journey.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/event-grateful-journey.jpg', NULL, 210036, '{"section": "events"}'::JSONB),
  ('event_start_right', 'Poster Acara: Don''t Just Start, Start Right!', 'image', 'image/jpeg', 'assets/images/event-start-right.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/event-start-right.jpg', NULL, 203150, '{"section": "events"}'::JSONB),
  ('program_morning_blessing', 'Poster Program: Morning Blessing HD', 'image', 'image/jpeg', 'assets/images/morning-blessing-hd.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/morning-blessing-hd.jpg', NULL, 235623, '{"section": "online-service"}'::JSONB),
  ('program_thoms_ngopi_bareng', 'Poster Program: Thoms Ngopi Bareng HD', 'image', 'image/jpeg', 'assets/images/thoms-ngopi-bareng-hd.jpg', 'https://stevannes.github.io/IFLC_landing_page/assets/images/thoms-ngopi-bareng-hd.jpg', NULL, 644983, '{"section": "online-service"}'::JSONB)
ON CONFLICT (asset_key) DO UPDATE SET
  title = EXCLUDED.title,
  media_type = EXCLUDED.media_type,
  mime_type = EXCLUDED.mime_type,
  local_path = EXCLUDED.local_path,
  remote_url = EXCLUDED.remote_url,
  poster_path = EXCLUDED.poster_path,
  file_size_bytes = EXCLUDED.file_size_bytes,
  metadata = EXCLUDED.metadata;

-- =============================================================================
-- Seed Data 5 Lagu Pujian Gembala Sidang (pastor_songs)
-- =============================================================================
INSERT INTO public.pastor_songs (slug, track_number, title, credits, description, audio_path, audio_remote_url, audio_mime_type, audio_size_bytes, cover_image_path, cover_remote_url, youtube_url, is_looping, sort_order)
VALUES
  (
    'yesus-setia',
    1,
    'Yesus Setia',
    '(Ps. Thomas Candra • Jacqlien Celosse • Jason Irwan)',
    'Ditulis oleh Jason Irwan dan dibawakan bersama Pdm. Thomas Candra Susento serta Jacqlien Celosse, lagu penyembahan ini mengajak setiap jemaat mengingat kasih dan kesetiaan Tuhan Yesus di segala musim kehidupan.',
    'assets/audio/yesus-setia.mp4',
    'https://stevannes.github.io/IFLC_landing_page/assets/audio/yesus-setia.mp4',
    'video/mp4',
    57507045,
    'assets/images/yesus-setia.jpg',
    'https://stevannes.github.io/IFLC_landing_page/assets/images/yesus-setia.jpg',
    'https://youtu.be/zXehrjfrmao?si=tXRE0gd1ODkIKXcP',
    true,
    1
  ),
  (
    'diberkatilah',
    2,
    'Diberkatilah',
    '(Ps. Thomas Candra • Blessings Worship)',
    'Lagu penyembahan yang dibawakan oleh Pdm. Thomas Candra Susento bersama Blessings Worship, meneguhkan iman jemaat untuk hidup dalam berkat, pengucapan syukur, dan penyertaan Tuhan.',
    'assets/audio/diberkatilah.mp4',
    'https://stevannes.github.io/IFLC_landing_page/assets/audio/diberkatilah.mp4',
    'video/mp4',
    35579032,
    'assets/images/diberkatilah.jpg',
    'https://stevannes.github.io/IFLC_landing_page/assets/images/diberkatilah.jpg',
    'https://youtu.be/Ka2xasa98sM?si=-wNJW1q5CGUsfKyg',
    true,
    2
  ),
  (
    'disaat-tak-setia-tuhan-setia',
    3,
    'DISAAT TAK SETIA TUHAN SETIA',
    '(Ps. Thomas Candra • IFLC Worship)',
    'Lagu penyembahan langsung bersama Ps. Thomas Candra dan tim IFLC Worship yang menyatakan kesetiaan Tuhan Yesus yang tidak pernah berubah meski di tengah kelemahan manusia.',
    'assets/audio/disaat-tak-setia.mp3',
    'https://stevannes.github.io/IFLC_landing_page/assets/audio/disaat-tak-setia.mp3',
    'audio/mpeg',
    1167808,
    'assets/images/disaat-tak-setia.jpg',
    'https://stevannes.github.io/IFLC_landing_page/assets/images/disaat-tak-setia.jpg',
    'https://youtu.be/wVras4kdJRM?si=bCXhhCvcrlNQE-7c',
    true,
    3
  ),
  (
    'ku-mau-iring-mu',
    4,
    'Ku Mau Iring-Mu',
    '(Ps. Thomas Candra)',
    'Nyanyian penyerahan diri dan komitmen setia mengiring Tuhan Yesus seumur hidup bersama Pdm. Thomas Candra Susento.',
    'assets/audio/ku-mau-iring-mu.mp4',
    'https://stevannes.github.io/IFLC_landing_page/assets/audio/ku-mau-iring-mu.mp4',
    'video/mp4',
    90705244,
    'assets/images/ku-mau-iring-mu.jpg',
    'https://stevannes.github.io/IFLC_landing_page/assets/images/ku-mau-iring-mu.jpg',
    'https://youtu.be/_6hKlepUxvE?si=_MIAXfTHsjcYZOE9',
    true,
    4
  ),
  (
    'selalu-ditolong-tuhan',
    5,
    'Selalu Ditolong Tuhan',
    '(Ps. Thomas Candra feat. Dave Gerard Que)',
    'Lagu penyembahan kolaborasi Ps. Thomas Candra dan Dave Gerard Que yang menguatkan hati bahwa pertolongan Tuhan selalu tepat pada waktunya.',
    'assets/audio/selalu-ditolong-tuhan.m4a',
    'https://stevannes.github.io/IFLC_landing_page/assets/audio/selalu-ditolong-tuhan.m4a',
    'audio/mp4',
    3475863,
    'assets/images/selalu-ditolong-tuhan.jpg',
    'https://stevannes.github.io/IFLC_landing_page/assets/images/selalu-ditolong-tuhan.jpg',
    'https://youtu.be/Ugi8HSKGqpE?si=niGqY0W39GvW9cLz',
    true,
    5
  )
ON CONFLICT (slug) DO UPDATE SET
  track_number = EXCLUDED.track_number,
  title = EXCLUDED.title,
  credits = EXCLUDED.credits,
  description = EXCLUDED.description,
  audio_path = EXCLUDED.audio_path,
  audio_remote_url = EXCLUDED.audio_remote_url,
  audio_mime_type = EXCLUDED.audio_mime_type,
  audio_size_bytes = EXCLUDED.audio_size_bytes,
  cover_image_path = EXCLUDED.cover_image_path,
  cover_remote_url = EXCLUDED.cover_remote_url,
  youtube_url = EXCLUDED.youtube_url,
  is_looping = EXCLUDED.is_looping,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.branches (slug, code_label, name, region, badge, island, role, address, maps_url, image_path, tz_note, pos_x, pos_y, is_hq, label_pos, sort_order)
VALUES
  ('pontianak', '01 / PUSAT • KALBAR', 'Pontianak', 'Kalimantan Barat', 'PUSAT • KALIMANTAN BARAT', 'kalimantan', 'Pusat IFLC', 'IFLC Pontianak, Jl. Adisucipto KM 7,8 No. 4 (Belakang Apotek DS), Pontianak, Kalimantan Barat, Indonesia', 'https://maps.app.goo.gl/xhNEWJWj16o9fW4w9', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 33.4, 42.3, true, 'label-left', 1),
  ('simpang-pangaal', '02 / KALIMANTAN BARAT', 'Simpang Pangaal', 'Kalimantan Barat', 'CABANG • KALBAR', 'kalimantan', 'Cabang IFLC', 'IFLC Cabang Simpang Pangaal, Kalimantan Barat, Indonesia. Hubungi Hotline 0816-988-008 untuk titik lokasi lengkap.', 'https://www.google.com/maps/search/?api=1&query=Simpang+Pangaal+Kalimantan+Barat', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 33.8, 37.5, false, 'label-top', 2),
  ('ringo', '03 / KALIMANTAN BARAT', 'Ringo', 'Kalimantan Barat', 'CABANG • KALBAR', 'kalimantan', 'Cabang IFLC', 'IFLC Cabang Ringo, Kalimantan Barat, Indonesia. Hubungi Hotline 0816-988-008 untuk titik lokasi lengkap.', 'https://www.google.com/maps/search/?api=1&query=Ringo+Kalimantan+Barat', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 37.8, 39.2, false, 'label-right', 3),
  ('palangkaraya', '04 / KALIMANTAN TENGAH', 'Palangkaraya', 'Kalimantan Tengah', 'CABANG • KALIMANTAN TENGAH', 'kalimantan', 'Cabang IFLC', 'IFLC Cabang Palangkaraya, Kalimantan Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi ruang ibadah.', 'https://maps.app.goo.gl/TkZnMGS7YVKdEtPCA', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 40.3, 49.0, false, 'label-bottom', 4),
  ('medan', '05 / SUMATERA UTARA', 'Medan', 'Sumatera Utara', 'CABANG • SUMUT', 'sumatera', 'Cabang IFLC', 'IFLC Cabang Medan, Sumatera Utara, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Medan+Sumatera+Utara', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 12.2, 31.2, false, 'label-top', 5),
  ('batam', '06 / KEPULAUAN RIAU', 'Batam', 'Kepulauan Riau', 'CABANG • KEPULAUAN RIAU', 'sumatera', 'Cabang IFLC', 'IFLC Cabang Batam, Kepulauan Riau, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://maps.app.goo.gl/m27yasKrTBoUMgNF9', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 22.6, 39.3, false, 'label-right', 6),
  ('singapura', '07 / INTERNASIONAL', 'Singapura', 'Singapura', 'CABANG • INTERNASIONAL', 'sumatera', 'Cabang IFLC', 'IFLC Cabang Internasional Singapura. Hubungi Hotline 0816-988-008 untuk jadwal & lokasi persekutuan setempat.', 'https://maps.app.goo.gl/QKx7uSwou97Tm1LZ6', 'assets/images/iflc-vision-bg.webp', 'Waktu Setempat (Singapura)', 22.1, 36.8, false, 'label-top', 7),
  ('lampung', '08 / LAMPUNG', 'Lampung', 'Lampung', 'CABANG • LAMPUNG', 'sumatera', 'Cabang IFLC', 'IFLC Cabang Lampung, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://maps.app.goo.gl/ka9g6rM4wBgWHCHM9', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 24.4, 58.6, false, 'label-left', 8),
  ('tangerang', '09 / BANTEN', 'Tangerang', 'Banten', 'CABANG • BANTEN', 'jawa', 'Cabang IFLC', 'IFLC Tangerang, Time Square Paramount Blok 82518-82718, Gading Serpong, Tangerang, Banten', 'https://maps.app.goo.gl/D8M2tJA3k8jKEU4KA', 'assets/images/iflc-tangerang.webp', 'Waktu Indonesia Barat (WIB)', 26.8, 64.2, false, 'label-bottom', 9),
  ('tegal', '10 / JAWA TENGAH', 'Tegal', 'Jawa Tengah', 'CABANG • JAWA TENGAH', 'jawa', 'Cabang IFLC', 'IFLC Cabang Tegal, Jawa Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://www.google.com/maps/search/?api=1&query=IFLC+Tegal+Jawa+Tengah', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 32.2, 67.2, false, 'label-top', 10),
  ('semarang', '11 / JAWA TENGAH', 'Semarang', 'Jawa Tengah', 'CABANG • JAWA TENGAH', 'jawa', 'Cabang IFLC', 'IFLC Cabang Semarang, Jawa Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://maps.app.goo.gl/dqSxaxFv15M7nM117', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 34.4, 67.6, false, 'label-bottom', 11),
  ('surabaya', '12 / JAWA TIMUR', 'Surabaya', 'Jawa Timur', 'CABANG • JAWA TIMUR', 'jawa', 'Cabang IFLC', 'IFLC Cabang Surabaya, Jawa Timur, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.', 'https://maps.app.goo.gl/u7ns52vmFaYHJ5qh6', 'assets/images/iflc-vision-bg.webp', 'Waktu Indonesia Barat (WIB)', 38.6, 68.7, false, 'label-top', 12)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.worship_schedules (code_label, session_label, title, time_range, description, has_sunday_school, sort_order)
VALUES
  ('01 / IBADAH PAGI', 'Sesi 1 • Ibadah Pagi', 'Ibadah 1', '06:00 – 08:00 WIB', 'Awali hari Minggu Anda dengan penyembahan yang khidmat, firman Tuhan yang membangun, serta doa mujizat dan pemulihan.', false, 1),
  ('02 / IBADAH SIANG', 'Sesi 2 • Ibadah Siang', 'Ibadah 2', '10:00 – 12:00 WIB', 'Ibadah raya bersama seluruh keluarga dengan pujian penyembahan penuh, pengajaran firman alkitabiah, dan persekutuan yang hangat.', false, 2),
  ('03 / IBADAH SORE & SEKOLAH MINGGU', 'Sesi 3 • Ibadah Sore & Sekolah Minggu', 'Ibadah 3', '17:00 – 19:00 WIB', 'Hadirat Tuhan yang teduh di sore hingga malam hari dengan penyembahan mendalam, doa kesembuhan ilahi, serta dilengkapi kelas Sekolah Minggu untuk anak-anak.', true, 3)
ON CONFLICT (title) DO NOTHING;

INSERT INTO public.events (badge, title, date_label, time_label, location_label, image_path, youtube_url, whatsapp_url, sort_order)
VALUES
  ('NATAL SPECIAL', 'Christmas Celebration', 'Selasa, 01 Desember 2026', 'Pukul 18:00 WIB', 'IFLC Pontianak • Live YouTube', 'assets/images/event-christmas-celebration.jpg', 'https://www.youtube.com/@ThomsHallyessTV', 'https://wa.me/62816988008?text=Shalom%20IFLC%2C%20saya%20ingin%20info%20Christmas%20Celebration', 1),
  ('HARI NATAL', 'Ibadah Perayaan Natal', 'Jumat, 25 Desember 2026', 'Pukul 09:00 WIB', 'IFLC Pontianak • Live YouTube', 'assets/images/event-ibadah-natal.jpg', 'https://www.youtube.com/@ThomsHallyessTV', 'https://wa.me/62816988008?text=Shalom%20IFLC%2C%20saya%20ingin%20info%20Ibadah%20Perayaan%20Natal', 2),
  ('TUTUP TAHUN • ANOINTING', 'Grateful for the Journey', 'Kamis, 31 Desember 2026', 'Pukul 22:00 WIB', 'IFLC Pontianak • Live YouTube', 'assets/images/event-grateful-journey.jpg', 'https://www.youtube.com/@ThomsHallyessTV', 'https://wa.me/62816988008?text=Shalom%20IFLC%2C%20saya%20ingin%20info%20Grateful%20for%20the%20Journey', 3),
  ('TAHUN BARU 2027', 'Don''t Just Start, Start Right!', 'Jumat, 01 Januari 2027', 'Pukul 10:00 WIB', 'IFLC Pontianak • Live YouTube', 'assets/images/event-start-right.jpg', 'https://www.youtube.com/@ThomsHallyessTV', 'https://wa.me/62816988008?text=Shalom%20IFLC%2C%20saya%20ingin%20info%20Start%20Right%202027', 4)
ON CONFLICT (title) DO NOTHING;

INSERT INTO public.online_programs (slug, badge, title, days_label, time_label, speaker, description, stream_platforms, detail_label, detail_value, zoom_meeting_id, zoom_passcode, whatsapp_admin, youtube_url, image_path, sort_order)
VALUES
  ('morning-blessing', 'DOA PAGI • LIVE', 'Morning Blessing', 'Senin – Sabtu', 'Pukul 05:00 WIB', 'Pdm. Thomas Candra (Gembala Sidang IFLC)', 'Awali hari Anda dalam hadirat Tuhan bersama Pdm. Thomas Candra — doa fajar, pujian penyembahan, pengajaran firman Tuhan, dan perjamuan kudus bersama jemaat dari berbagai kota.', 'YouTube IFLC Church (@FATHERSLOVECHURCH), Zoom & Facebook IFLC', 'Onsite:', 'IFLC Pontianak, Jl. Adisucipto KM 7,8 No. 4 (Belakang Apotek DS)', '810 8452 2351', 'yoDoaFajar', '0822-8409-6063', 'https://www.youtube.com/@FATHERSLOVECHURCH', 'assets/images/morning-blessing-hd.jpg', 1),
  ('thoms-ngopi-bareng', 'THOMS HALLYESS TV • LIVE', 'Thoms Ngopi Bareng', 'Senin & Jumat', 'Pukul 19:00 WIB', 'Ps. Daud Tony & Ps. Thomas Candra', 'Perbincangan rohani penuh kuasa dan inspiratif bersama Ps. Daud Tony & Ps. Thomas Candra — membahas kebenaran firman Tuhan, kesaksian mujizat, dan jawaban iman bagi kehidupan sehari-hari.', 'YouTube Thoms Hallyess TV (@ThomsHallyessTV) & Zoom Meeting', 'Format:', 'Live Talkshow Rohani, Pengajaran & Doa Bersama', NULL, NULL, '0822-8409-6063', 'https://www.youtube.com/@ThomsHallyessTV', 'assets/images/thoms-ngopi-bareng-hd.jpg', 2)
ON CONFLICT (slug) DO NOTHING;
