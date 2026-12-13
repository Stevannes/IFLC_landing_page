/* IFLC Database & Cloud Media Connector
 * - Pada mode lokal / GitHub Pages tanpa kredensial Supabase, data otomatis diambil dari database/iflc_data.json
 * - Pada Laravel, data otomatis disuntikkan melalui window.__IFLC_DB__ dari SQLite/MySQL
 * - Jika Anda mengisi supabaseUrl & supabaseAnonKey, halaman GitHub Pages otomatis membaca dari Supabase Postgres + Storage
 */
window.IFLC_DB_CONFIG = {
  supabaseUrl: 'https://jmmrhjfwsvavcsoztive.supabase.co',
  supabaseAnonKey: 'sb_publishable_LWhfQOJo3K3hjDVuIppUXQ_xFoCxaMJ',
  fallbackJsonPath: 'database/iflc_data.json',
  defaultRemoteHeroVideoUrl: 'https://stevannes.github.io/IFLC_landing_page/assets/videos/hero-worship.mp4'
};

window.loadIflcDatabase = async function loadIflcDatabase() {
  if (window.__IFLC_DB__) {
    return window.__IFLC_DB__;
  }

  const cfg = window.IFLC_DB_CONFIG || {};

  if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
    const base = cfg.supabaseUrl.replace(/\/+$/, '');
    const headers = {
      apikey: cfg.supabaseAnonKey
    };
    if (cfg.supabaseAnonKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${cfg.supabaseAnonKey}`;
    }

    try {
      const [branchesRes, mediaRes, songsRes] = await Promise.all([
        fetch(`${base}/rest/v1/branches?select=*&order=sort_order.asc`, { headers }),
        fetch(`${base}/rest/v1/media_assets?select=*`, { headers }),
        fetch(`${base}/rest/v1/pastor_songs?select=*&order=sort_order.asc`, { headers })
      ]);

      if (branchesRes.ok && mediaRes.ok) {
        const branchesRows = await branchesRes.json();
        const mediaRows = await mediaRes.json();
        const songsRows = songsRes.ok ? await songsRes.json() : [];

        const mappedBranches = branchesRows.map((b) => ({
          id: b.slug,
          name: b.name,
          region: b.region,
          badge: b.badge,
          island: b.island,
          role: b.role,
          address: b.address,
          mapsUrl: b.maps_url,
          tzNote: b.tz_note,
          x: Number(b.pos_x),
          y: Number(b.pos_y),
          isHq: Boolean(b.is_hq),
          labelPos: b.label_pos
        }));

        window.__IFLC_DB__ = {
          branches: mappedBranches,
          heroVideo: mediaRows.find((m) => m.asset_key === 'hero_background_video') || null,
          mediaAssets: mediaRows,
          pastorSongs: songsRows
        };
        return window.__IFLC_DB__;
      }
    } catch (_) {
      // Fallback gracefully to local JSON database
    }
  }

  try {
    const res = await fetch(cfg.fallbackJsonPath || 'database/iflc_data.json');
    if (res.ok) {
      const json = await res.json();
      window.__IFLC_DB__ = {
        branches: json.branches || [],
        heroVideo: (json.media_assets && json.media_assets.hero_background_video) || null,
        mediaAssets: json.media_assets ? Object.values(json.media_assets) : [],
        pastorSongs: json.pastor_songs || [],
        worshipSchedules: json.worship_schedules || [],
        events: json.events || [],
        onlinePrograms: json.online_programs || []
      };
      return window.__IFLC_DB__;
    }
  } catch (_) {
    // Ignore file:// fetch errors when opened directly from disk
  }

  return null;
};
