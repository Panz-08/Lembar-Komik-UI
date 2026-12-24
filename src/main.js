import './style.css';

/* ============================================================
   Utilities
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enc = encodeURIComponent;
const dec = s => { try { return decodeURIComponent(s); } catch (e) { return s; } };
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setPath = (o, p, v) => { const ks = p.split('.'); const l = ks.pop(); ks.reduce((a, k) => a[k], o)[l] = v; };
const clone = o => JSON.parse(JSON.stringify(o));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bg = u => (u ? `background-image:url(&quot;${esc(u)}&quot;)` : '');

/* ---------- novel helpers (kunci novel pakai awalan "novel~") ---------- */
const NK = 'novel~';
const nk = slug => NK + String(slug || '');
const isNovelKey = k => String(k || '').startsWith(NK);
const rawNovel = k => String(k || '').slice(NK.length);
const reEsc = s => String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const initialOf = t => (String(t || '?').trim().charAt(0) || '?').toUpperCase();
const hueOf = s => { let h = 0; for (const ch of String(s || '')) h = (h * 31 + ch.codePointAt(0)) % 360; return h; };
// Sampul novel dibuat dari judulnya: tidak ada gambar sampul di API, jadi tiap judul dapat "kulit buku" sendiri.
const novelCoverArt = (it = {}, cls = '', label = '') => {
  const small = label || (it.chapterCount ? Number(it.chapterCount).toLocaleString('id-ID') + ' bab' : 'Sakuranovel');
  return `<span class="nart ${cls}" style="--h:${hueOf(it.title || it.slug || 'novel')}"><em>Novel</em><b>${esc(initialOf(it.title))}</b><small>${esc(small)}</small></span>`;
};
// Cover asli novel ditaruh di atas sampul generatif; kalau gambar gagal dimuat
// (file rusak/jaringan), sampul generatif tetap terlihat sebagai fallback.
const novelCoverInner = (it = {}, cls = '', label = '') =>
  (it && it.image ? novelCoverArt(it, cls, label) + imgTag(it.image) : novelCoverArt(it, cls, label));
const cleanChapterTitle = (title, series) => {
  let t = String(title || '').trim();
  if (series) t = t.replace(new RegExp('^\\s*' + reEsc(series) + '\\s*(?:[–—:\\-]\\s*)?', 'i'), '');
  t = t.replace(/\s*Bahasa Indonesia\s*$/i, '').trim();
  return t || String(title || '').trim();
};
const shortDate = v => {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('on'), 2800);
}
function ago(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'barusan';
  if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
  if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
  if (s < 2592000) return Math.floor(s / 86400) + ' hari lalu';
  return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Link udah disalin'); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Link udah disalin'); } catch (_) { toast('Gagal menyalin'); }
    ta.remove();
  }
}

/* ============================================================
   Icons
   ============================================================ */
const IC = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  compass: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  library: '<rect x="3" y="4" width="4" height="16" rx="1"/><rect x="9" y="4" width="4" height="16" rx="1"/><path d="M15 6l4-1 2 14-4 1z"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
  bookmark: '<path d="M6 4h12v16l-6-4-6 4z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  moon: '<path d="M20 14A8 8 0 019.5 4 8 8 0 1020 14z"/>',
  auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 010 18" fill="currentColor"/>',
  sort: '<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  refresh: '<path d="M20 11a8 8 0 10-2.3 6M20 4v7h-7"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1"/>',
  shuffle: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
  book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'
};
const ico = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ============================================================
   Storage: setelan + pustaka (semua di localStorage, tanpa database)
   ============================================================ */
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); if (v != null) return JSON.parse(v); } catch (e) { /* ignore */ } return k in mem ? mem[k] : d; },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
};
function merge(a, b) {
  for (const k in b) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) merge(a[k], b[k]);
    else a[k] = b[k];
  }
  return a;
}
// Alamat API. Di Vercel, kosong = domain yang sama: request /api diteruskan
// oleh api/[...path].js yang menyimpan API key di server (tidak pernah ke browser).
// Di Wokku tidak ada proxy itu, jadi UI memakai API Wokku secara langsung.
// VITE_API_BASE tetap bisa dipakai untuk menimpa alamat API saat build.
const IS_WOKKU = location.hostname.endsWith('wokku.app');
const DEFAULT_API = IS_WOKKU ? 'https://komik-api-pengembangan.wokku.app' : '';
const RAW_ENV_API = String(import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');
const OLD_VERCEL_API = 'https://komik-api-pengembangan.vercel.app';
// Jangan biarkan build lama masih memanggil API Vercel langsung: arahkan ke proxy.
const ENV_API = (!IS_WOKKU && RAW_ENV_API === OLD_VERCEL_API)
  ? ''
  : (RAW_ENV_API || DEFAULT_API);
const SITE = 'komikindo';   // situs bawaan untuk data lama (tanpa awalan situs)
const SITES = [['komikindo', 'Komikindo'], ['komiku', 'Komiku'], ['komiku-asia', 'Komiku Asia'], ['mgkomik', 'MGKomik'], ['shinigami', 'Shinigami']];
const siteName = id => (id === 'sakuranovel' ? 'Sakuranovel' : (SITES.find(x => x[0] === id) || [0, id])[1]);
// kunci judul = "situs~id" (data lama tanpa "~" dianggap Komikindo)
const mk = (site, id) => site + '~' + id;
const sp = key => { const i = String(key).indexOf('~'); return i < 0 ? { site: SITE, id: String(key) } : { site: key.slice(0, i), id: key.slice(i + 1) }; };
const siteOf = it => it.type === 'novel' ? 'sakuranovel' : (it.site || sp(it.slug).site);
const DEF = {
  api: ENV_API,
  theme: 'auto', accent: 'coral', density: 'm',
  site: 'all',
  goal: 3,
  net: { limit: 100, imgProxy: true },
  rd: { mode: 'scroll', width: 'm', gap: 's', bg: 'black', autoHide: true, prefetch: true, bright: 100, speed: 4 },
  nrd: { font: 'serif', size: 19, lh: 1.8, gap: 1, width: 'm', paper: 'sepia', align: 'left' }
};
const LDEF = { favs: {}, hist: {}, read: {}, shelf: {}, marks: [], searches: [], activity: {} };
let S = merge(clone(DEF), store.get('lembar2.settings', {}));
// Migrasi setelan lama: dulu alamat API Vercel disimpan eksplisit di localStorage.
// Sekarang alamat itu harus kosong agar lewat proxy same-origin yang menyimpan API key.
if (!IS_WOKKU && String(S.api || '').replace(/\/+$/, '') === OLD_VERCEL_API) {
  S.api = '';
  store.set('lembar2.settings', S);
}
let L = merge(clone(LDEF), store.get('lembar2.library', {}));
const saveS = () => store.set('lembar2.settings', S);
const saveLNow = () => store.set('lembar2.library', L);
const saveL = debounce(saveLNow, 350);
window.addEventListener('beforeunload', saveLNow);

/* ============================================================
   Tema
   ============================================================ */
const ACC = {
  coral: ['#e8431f', '#ff7a55', 'Koral'], blue: ['#2457e6', '#7a9bff', 'Biru'], green: ['#0f8a5f', '#3ccf97', 'Hijau'],
  violet: ['#6a3de8', '#a98bff', 'Ungu'], rose: ['#d02a78', '#ff86bb', 'Mawar'], amber: ['#b86200', '#ffb04a', 'Jingga']
};
const mq = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'auto' && mq.matches);
  const r = document.documentElement;
  r.dataset.theme = dark ? 'dark' : 'light';
  r.dataset.density = S.density;
  const a = ACC[S.accent] || ACC.coral;
  r.style.setProperty('--accent', dark ? a[1] : a[0]);
  r.style.setProperty('--accent-ink', dark ? '#12100e' : '#ffffff');
  const b = $('#themeBtn');
  if (b) { b.innerHTML = ico(S.theme === 'auto' ? 'auto' : dark ? 'moon' : 'sun'); b.title = 'Tema: ' + ({ auto: 'ikut sistem', light: 'terang', dark: 'gelap' }[S.theme]); }
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0c0d11' : '#f6f6f8';
}
if (mq.addEventListener) mq.addEventListener('change', () => { if (S.theme === 'auto') applyTheme(); });

/* ============================================================
   Lapisan jaringan untuk API Komik Scraper
   Semua balasan berbentuk { success, data } atau { success:false, error, code }.
   ============================================================ */
const hits = [];          // waktu tiap request JSON yang benar-benar keluar
let cooldownUntil = 0, lastWaitToast = 0;
const winUsed = () => { const t = Date.now() - 60000; while (hits.length && hits[0] < t) hits.shift(); return hits.length; };
const limitN = () => Math.max(5, Math.min(120, +S.net.limit || 100));
async function slot() {
  for (;;) {
    const now = Date.now();
    if (now < cooldownUntil) { await sleep(cooldownUntil - now); continue; }
    if (winUsed() < limitN()) { hits.push(Date.now()); return; }
    const wait = Math.max(250, hits[0] + 60000 - now + 25);
    if (wait > 1500 && now - lastWaitToast > 8000) { lastWaitToast = now; toast('Lagi ngantri sebentar biar nggak kena limit…'); }
    await sleep(wait);
  }
}
class ApiError extends Error {
  constructor(msg, status, code) { super(msg); this.status = status; this.code = code; }
}
// Jaring pengaman UI: jangan biarkan skeleton "loading" selamanya kalau server
// atau service worker tidak pernah menyelesaikan request.
function withDeadline(promise, ms = 20000, message = 'Server kelamaan jawab. Coba lagi sebentar ya.') {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new ApiError(message, 0, 'TIMEOUT')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
const base = () => S.api.replace(/\/+$/, '');
// Saat alamat API kosong, request /api/... lewat proxy di domain sendiri (Vercel).
// Rewrite Vercel hanya meneruskan path tujuan (/api/index), jadi path asli ikut
// dikirim lewat __path supaya api/index.js tetap tahu endpoint yang diminta.
const proxyPath = path => {
  const only = String(path || '').replace(/^\//, '').split('?')[0];
  return enc(only);
};
const proxyUrl = path => {
  const url = base() + '/api' + path;
  if (base() || !String(path).startsWith('/')) return url;
  return url + (String(path).includes('?') ? '&' : '?') + '__path=' + proxyPath(path);
};
const absUrl = u => {
  if (!u) return '';
  if (/^(https?:|data:|blob:)/i.test(u)) return u;
  const path = u.startsWith('/') ? u : '/' + u;
  if (!base() && path.startsWith('/api/')) return proxyUrl(path.slice('/api'.length));
  return base() + path;
};
// Versi query cover dinaikkan saat perbaikan resolusi cover berubah; ini
// mem-bypass cache browser/PWA lama yang sempat menyimpan SVG fallback.
const COVER_VERSION = '3';
const novelCoverUrl = (u, title) => {
  if (!u) return '';
  const raw = String(u);
  const full = absUrl(raw);
  if (!/\/api\/novels\/cover\//.test(raw)) return full;
  try {
    const url = new URL(full, location.origin);
    url.searchParams.set('v', COVER_VERSION);
    const t = String(title || '').replace(/\s+/g, ' ').trim();
    if (t) url.searchParams.set('title', t.slice(0, 160));
    return url.origin === location.origin ? url.pathname + url.search + url.hash : url.href;
  } catch (e) {
    return full;
  }
};
async function request(path, attempt = 0) {
  // Timer dipasang sebelum antrian supaya request tidak bisa "loading" selamanya
  // hanya karena menunggu slot di antrian.
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), 30000);
  let r, text;
  try { await slot(); r = await fetch(proxyUrl(path), { signal: ctl.signal }); text = await r.text(); }
  catch (e) {
    if (e && e.name === 'AbortError') throw new ApiError('Servernya kelamaan jawab. Coba lagi sebentar ya.', 0, 'TIMEOUT');
    throw new ApiError('Nggak bisa nyambung ke API' + (base() ? ' di ' + base() : '') + '. Pastikan API kamu lagi jalan (npm start) dan alamatnya benar.', 0, 'NETWORK');
  } finally { clearTimeout(to); }
  let j = null;
  try { j = JSON.parse(text); } catch (_) { /* bukan JSON */ }
  if (!j || typeof j !== 'object' || !('success' in j)) {
    // Balasan bukan JSON yang dikenal (mis. halaman HTML dari platform).
    // Sertakan status dan potongan body supaya penyebabnya kelihatan.
    const s = String(text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
    throw new ApiError('Balasan API tidak dikenali (HTTP ' + r.status + ')' + (s ? ': ' + s : '') + '. Cek Alamat API di Setelan.', r.status, 'NOT_API');
  }
  if (r.status === 429 || j.code === 'RATE_LIMIT') {
    cooldownUntil = Date.now() + 20000;
    if (attempt < 1) { toast('Kena limit dari API, istirahat 20 detik lalu coba lagi otomatis…'); return request(path, attempt + 1); }
    throw new ApiError(j.error || 'Terlalu banyak request. Tunggu sebentar.', 429, 'RATE_LIMIT');
  }
  if (!j.success) throw new ApiError(j.error || 'Terjadi kesalahan', r.status, j.code || 'ERROR');
  return j.data;
}
const mc = new Map();
function cacheGet(path, ttl) {
  const c = mc.get(path);
  if (c && Date.now() - c.t < ttl) return c.v;
  try { const raw = sessionStorage.getItem('lc3:' + path); if (raw) { const o = JSON.parse(raw); if (Date.now() - o.t < ttl) { mc.set(path, o); return o.v; } } } catch (e) { /* ignore */ }
  return null;
}
function cacheSet(path, v) {
  const o = { t: Date.now(), v };
  mc.set(path, o);
  try { const s = JSON.stringify(o); if (s.length < 400000) sessionStorage.setItem('lc3:' + path, s); }
  catch (e) { try { Object.keys(sessionStorage).filter(k => k.startsWith('lc3:')).forEach(k => sessionStorage.removeItem(k)); } catch (_) { /* ignore */ } }
}
const inflight = new Map();
function get(path, ttl = 300000) {
  const key = base() + path;
  const c = cacheGet(key, ttl);
  if (c) return Promise.resolve(c);
  if (inflight.has(key)) return inflight.get(key);
  const p = request(path).then(v => { cacheSet(key, v); return v; }).finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

/* ---------- normalisasi data dari API ---------- */
const coverOf = c => (S.net.imgProxy && c.coverProxy ? absUrl(c.coverProxy) : c.cover || absUrl(c.coverProxy));
const normComic = c => ({
  slug: mk(c.site || SITE, c.id), site: c.site || SITE, type: 'comic',
  title: c.title || c.id, image: coverOf(c), url: c.url || '',
  status: c.status || '', genres: Array.isArray(c.genres) ? c.genres : [],
  sources: Array.isArray(c.sources) ? c.sources : null, score: c.score
});
function normDetail(d) {
  return {
    slug: mk(d.site || SITE, d.id), site: d.site || SITE, title: d.title || d.id, image: coverOf(d), summary: d.summary || '', genres: d.genres || [],
    status: d.status || '', url: d.url || '', fallback: d.fallback || null,
    chapters: (d.chapters || []).map(c => ({ id: c.id, title: c.title || 'Chapter', number: c.number == null ? null : c.number, date: c.date || '', url: c.url || '' }))
  };
}
function normPages(p) {
  const raw = p.pages || [];
  const prox = (p.proxy || []).map(absUrl);
  const useProxy = S.net.imgProxy && prox.length === raw.length;
  return { title: p.title || '', imgs: useProxy ? prox : raw, alt: useProxy ? raw : (prox.length === raw.length ? prox : []) };
}
function parseGenreListParam(value) {
  return String(value || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 20);
}
function parseGenreModeParam(q) {
  return String(q.get('genreMode') || q.get('genre_mode') || 'any').toLowerCase() === 'all' ? 'all' : 'any';
}
const api = {
  search: (q, page = 1, opts = {}) => {
    const type = opts.type || 'comic';
    const site = opts.site !== undefined ? opts.site : S.site;
    const sort = opts.sort || 'relevance';
    const genres = Array.isArray(opts.genres) ? opts.genres.filter(Boolean) : parseGenreListParam(opts.genres);
    const params = new URLSearchParams({ q, page: String(page), type, sort, dedupe: '1' });
    if (site && site !== 'all') params.set('site', site);
    if (opts.limit) params.set('limit', String(opts.limit));
    if (opts.quick) params.set('quick', '1');
    if (genres.length) {
      params.set('genres', genres.join(','));
      if (opts.genreMode === 'all') params.set('genreMode', 'all');
    }
    return get('/search?' + params.toString()).then(d => {
      const items = (d.results || []).map(r => {
        if (r.type === 'novel') {
          if (!r.slug) return null;
          return { ...normNovel(r), type: 'novel', sources: Array.isArray(r.sources) ? r.sources : null, score: r.score };
        }
        return normComic(r);
      }).filter(i => i && i.title && (i.type === 'novel' ? i.rawSlug : i.slug));
      const sites = d.sites || [];
      const failed = sites.filter(x => !x.ok).map(x => siteName(x.site));
      const hasNext = sites.length
        ? sites.some(x => x.ok && (x.count || 0) >= (x.site === 'sakuranovel' ? 20 : 8))
        : items.length >= 10;
      if (!items.length && sites.length && failed.length === sites.length) { const e = new ApiError(sites[0].error || 'Semua situs gagal menjawab', 502, sites[0].code || 'UPSTREAM_ERROR'); throw e; }
      return { items, hasNext, failed, meta: d.meta || null };
    });
  },
  comic: key => { const k = sp(key); return get(`/comics/${enc(k.id)}?site=${enc(k.site)}`, 600000).then(normDetail); },
  pages: (id, key) => get(`/chapters/${enc(id)}/pages?site=${enc(sp(key).site)}`, 1800000).then(normPages),
  sites: () => request('/sites')
};
function ascChapters(chs) {
  const list = chs.slice();
  if (list.length < 2) return list;
  const a = list[0].number, b = list[list.length - 1].number;
  if (a != null && b != null) return a > b ? list.reverse() : list;
  return list.reverse();   // komikindo menampilkan terbaru di atas
}

/* ---------- normalisasi data novel ---------- */
const normNovel = n => ({
  slug: nk(n.slug), rawSlug: n.slug, title: n.title || n.slug, type: 'novel',
  // Endpoint cover stabil dari API (selalu mengembalikan gambar; fallback SVG).
  image: n.cover ? novelCoverUrl(n.cover, n.title) : coverOf(n),
  genres: Array.isArray(n.genres) ? n.genres : (n.genre ? String(n.genre).split(',').map(x => x.trim()).filter(Boolean) : []),
  chapterCount: Number(n.chapterCount) || 0, source: n.source || 'Sakuranovel',
  url: n.url || '', description: n.description || '',
  firstChapter: n.firstChapter ? normNovelChapter(n.firstChapter) : null,
  latestChapter: n.latestChapter ? normNovelChapter(n.latestChapter) : null
});
function normNovelChapter(c) {
  if (!c) return null;
  const series = c.series ? {
    id: c.series.id, slug: c.series.slug, title: c.series.title || c.series.name || '',
    url: c.series.url || '', cover: c.series.cover || c.series.coverProxy || ''
  } : null;
  return {
    id: c.id, slug: c.slug || '', title: c.title || 'Chapter', number: c.chapterNumber == null ? null : Number(c.chapterNumber),
    date: c.publishedAt || '', updatedAt: c.updatedAt || '', series,
    url: c.url || '', readAt: c.readAt || c.url || '', excerpt: c.excerpt || '',
    paragraphs: Array.isArray(c.paragraphs) ? c.paragraphs : [],
    content: c.content || '', wordCount: Number(c.wordCount) || 0,
    readingMinutes: Number(c.readingMinutes) || 0,
    contentAvailable: Boolean(c.contentAvailable),
    contentPartial: Boolean(c.contentPartial),
    contentSource: c.contentSource || ''
  };
}
const nApi = {
  list: ({ page = 1, limit = 20, sort = 'popular', q = '', genres = [], genreMode = 'any' } = {}) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit), sort });
    if (q) params.set('q', q);
    const list = Array.isArray(genres) ? genres.filter(Boolean) : parseGenreListParam(genres);
    if (list.length) {
      params.set('genres', list.join(','));
      if (genreMode === 'all') params.set('genreMode', 'all');
    }
    return get(`/novels?${params.toString()}`, 300000)
      .then(d => ({ items: (d.items || []).map(normNovel), pagination: d.pagination || {} }));
  },
  latest: ({ page = 1, limit = 20 } = {}) =>
    get(`/novels/latest?page=${page}&limit=${limit}`, 120000)
      .then(d => ({ items: (d.items || []).map(normNovelChapter), pagination: d.pagination || {} })),
  detail: slug => get(`/novels/${enc(slug)}`, 600000).then(normNovel),
  chapters: (slug, { page = 1, limit = 50, order = 'desc' } = {}) =>
    get(`/novels/${enc(slug)}/chapters?page=${page}&limit=${limit}&order=${enc(order)}`, 300000)
      .then(d => ({ novel: normNovel(d.novel || {}), items: (d.items || []).map(normNovelChapter), pagination: d.pagination || {} })),
  chapter: id => get(`/novels/chapters/${enc(id)}?content=1&v=2`, 1800000).then(normNovelChapter),
  randomChapter: slug => get(`/novels/${enc(slug)}/random-chapter`, 0)
    .then(d => ({ novel: normNovel(d.novel || {}), chapter: normNovelChapter(d.chapter || {}) })),
  genres: ({ limit = 30 } = {}) => get(`/novels/genres?limit=${limit}`, 3600000).then(d => d.items || [])
};

/* ============================================================
   Novel
   ============================================================ */
let N = null;
const novelGrid = items => items.length ? `<div class="grid">${items.map(n => card(n)).join('')}</div>` : '';
function novelUpdateRow(ch) {
  const series = ch.series || {};
  const title = cleanChapterTitle(ch.title, series.title);
  const slug = series.slug || '';
  const href = slug ? `#/novel/${enc(slug)}/${enc(ch.id)}` : '#/novels';
  const cover = series.cover ? novelCoverUrl(series.cover, series.title || title) : '';
  return `<a class="nupd" href="${href}">
    <span class="art">${novelCoverInner({ title: series.title || title, slug, image: cover, chapterCount: 0 }, 'sm', ch.number ? 'Ch. ' + ch.number : 'Baru')}</span>
    <span class="tx"><b>${esc(series.title || 'Novel')}</b><span>${esc(title)}</span><em>${esc(shortDate(ch.date))}</em></span>
    <span class="go">${ico('right', 16)}</span></a>`;
}
function novelHeroHTML(items) {
  const kicks = ['Novel pilihan', 'Wajib dibaca', 'Lagi naik'];
  return `<div class="hero nhero" id="hero">${items.map((it, i) => {
    const h = hueOf(it.title);
    return `<div class="slide ${i === 0 ? 'on' : ''}"><div class="hero-bg" style="background:radial-gradient(120% 120% at 82% 6%, hsl(${h} 72% 52% / .72), transparent 62%), linear-gradient(158deg, hsl(${h} 55% 22%), #101218 72%)"></div>
    <div class="hero-in"><div class="hc">${novelCoverInner(it, 'big')}</div><div style="min-width:0">
    <span class="kick">${kicks[i % kicks.length]}</span><h2>${esc(it.title)}</h2>
    <div class="meta"><span>Novel</span><span>${Number(it.chapterCount).toLocaleString('id-ID')} chapter</span><span>Sakuranovel</span></div>
    <a class="btn pri" href="${hrefTitle(it.slug)}">${ico('book', 18)} Lihat novel</a></div></div></div>`;
  }).join('')}
  ${items.length > 1 ? `<div class="dots">${items.map((_, i) => `<button class="${i === 0 ? 'on' : ''}" data-act="hero" data-i="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}</div>` : ''}</div>`;
}
async function viewNovels(q) {
  const my = ++navToken;
  const query = String(q.get('q') || '').trim();
  const rawSort = q.get('sort') || 'popular';
  const sort = ['popular', 'newest', 'title'].includes(rawSort) ? rawSort : 'popular';
  const genres = parseGenreListParam(q.get('genres') || q.get('genre'));
  const genreMode = parseGenreModeParam(q);
  const sortOpt = (v, l) => `<option value="${v}" ${sort === v ? 'selected' : ''}>${l}</option>`;
  const tabs = `<div class="toolbar" style="margin-bottom:12px"><div class="seg"><a href="#/browse${query ? '?q=' + enc(query) : ''}">Komik</a><a class="on" href="#/novels${query ? '?q=' + enc(query) : ''}">Novel</a></div></div>`;
  const form = `<form id="nform" class="bform"><div class="field">${ico('search', 18)}<input id="nq" type="search" value="${esc(query)}" placeholder="Cari judul novel…" autocomplete="off"></div><button class="btn pri" type="submit">Cari</button>${query ? '<a class="btn" href="#/novels">Reset</a>' : ''}</form>
    ${genreFilterHTML(genres, genreMode)}`;
  if (query) {
    setApp(`<div class="page-h"><div><h1>Novel</h1><p class="sub">Hasil buat “${esc(query)}”${genres.length ? ' · filter genre aktif' : ''}</p></div></div>${tabs}${form}
      <div class="toolbar"><select class="sel" id="nsort" aria-label="Urutkan novel">${sortOpt('popular', 'Paling populer')}${sortOpt('newest', 'Terbaru')}${sortOpt('title', 'Judul A–Z')}</select><span class="muted" id="ncount"></span></div>
      <div id="nres">${skelGrid(12)}</div>`);
    try {
      const r = await withDeadline(nApi.list({ q: query, limit: 30, sort, genres, genreMode }), 20000);
      if (my !== navToken) return;
      $('#nres').innerHTML = r.items.length ? novelGrid(r.items) : `<div class="state"><h3>Belum ketemu</h3><p>${genres.length ? `Nggak ada novel bergenre ${esc(genres.join(genreMode === 'all' ? ' + ' : ' / '))} yang cocok dengan “${esc(query)}”. Coba longgarkan filter genrenya.` : `Nggak ada novel yang cocok dengan “${esc(query)}”. Coba kata kunci lain atau cek ejaannya.`}</p><a class="btn pri" href="#/novels">Jelajahi rak novel</a></div>`;
      const c = $('#ncount'); if (c) c.textContent = r.items.length + ' judul';
    } catch (e) { if (my === navToken) $('#nres').innerHTML = errorBlock(e); }
    return;
  }
  const popTitle = genres.length
    ? (genreMode === 'all' ? 'Novel dengan semua genre' : 'Novel sesuai genre')
    : sort === 'newest' ? 'Novel terbaru' : sort === 'title' ? 'Semua novel' : 'Novel populer';
  setApp(`<div class="page-h"><div><h1>Rak novel</h1><p class="sub">Cerita panjang buat dibaca pelan-pelan.</p></div>
    <select class="sel" id="nsort" aria-label="Urutkan novel">${sortOpt('popular', 'Paling populer')}${sortOpt('newest', 'Terbaru')}${sortOpt('title', 'Judul A–Z')}</select></div>${tabs}${form}
    <div id="nheroBox"><div class="sk" style="height:330px;border-radius:28px"></div></div>
    <section class="sec"><div class="sec-h"><h2>Baru diupdate</h2><a class="more" href="#/novels?sort=newest">Lihat semua ${ico('right', 16)}</a></div><div id="nlatest" class="nupd-grid">${'<div class="sk" style="height:74px;border-radius:16px"></div>'.repeat(6)}</div></section>
    <section class="sec"><div class="sec-h"><h2>${popTitle}</h2><a class="more" href="#/novels?sort=popular">Lihat semua ${ico('right', 16)}</a></div><div id="npop">${skelGrid(12)}</div></section>
    <section class="sec" id="ngenres"></section>`);
  const [popR, latestR, genresR] = await Promise.allSettled([
    withDeadline(nApi.list({ limit: 14, sort, genres, genreMode }), 20000),
    withDeadline(nApi.latest({ limit: 12 }), 20000),
    withDeadline(nApi.genres({ limit: 24 }), 20000)
  ]);
  if (my !== navToken) return;
  try {
    if (popR.status === 'fulfilled') {
      const heroItems = popR.value.items.filter(n => n.title).slice(0, 4);
      $('#nheroBox').innerHTML = heroItems.length ? novelHeroHTML(heroItems) : '';
      $('#npop').innerHTML = popR.value.items.length ? novelGrid(popR.value.items) : `<div class="state"><p style="margin:0">${genres.length ? 'Belum ada novel yang cocok dengan filter genre ini.' : 'Belum ada novel.'}</p></div>`;
      startHero();
    } else {
      $('#nheroBox').innerHTML = '';
      $('#npop').innerHTML = errorBlock(popR.reason);
    }
    $('#nlatest').innerHTML = latestR.status === 'fulfilled'
      ? (latestR.value.items.length ? latestR.value.items.slice(0, 12).map(novelUpdateRow).join('') : '<div class="state"><p style="margin:0">Belum ada update chapter.</p></div>')
      : errorBlock(latestR.reason);
    const novelGenres = genresR.status === 'fulfilled' ? genresR.value : [];
    $('#ngenres').innerHTML = novelGenres.length ? `<div class="sec-h"><h2>Genre populer</h2><span class="muted" style="font-size:13px">dari Sakuranovel</span></div><div class="chips">${novelGenres.map(g => `<a class="chip" href="#/novels?genre=${enc(g.name)}" title="Filter novel genre ${esc(g.name)}">${esc(g.name)} <span class="muted">${g.count}</span></a>`).join('')}</div>` : '';
  } catch (e) {
    // Kalau ada data rusak yang bikin render gagal, tetap tampilkan error,
    // jangan tinggalkan skeleton di layar.
    const box = $('#npop') || $('#nlatest');
    if (box) box.innerHTML = errorBlock(e);
  }
}
async function viewNovelDetail(rawSlug) {
  const my = ++navToken;
  setApp('<div class="dh"><div class="dcover sk"></div><div><div class="sk" style="height:46px;width:70%"></div><div class="sk" style="height:16px;width:40%;margin-top:14px"></div><div class="sk" style="height:44px;width:60%;margin-top:26px"></div></div></div>');
  let d;
  try { d = await withDeadline(nApi.detail(rawSlug), 20000); } catch (e) { if (my === navToken) setApp(errorBlock(e)); return; }
  if (my !== navToken) return;
  N = { key: d.slug, d, items: [], page: 1, hasNext: true, order: 'desc', filter: '', loading: false };
  const h = L.hist[N.key];
  const first = d.firstChapter, latest = d.latestChapter;
  setApp(`<div class="dwrap nvdwrap" style="--h:${hueOf(d.title)}"><div class="dbanner nvbanner"><i></i></div>
    <div class="dh"><div class="dcover">${novelCoverInner(d, 'big')}</div>
    <div class="dinfo"><h1>${esc(d.title)}</h1><p class="alt">Novel · ${esc(d.source)}</p>
    <div class="pills"><span class="pill">Novel</span><span class="pill">${Number(d.chapterCount).toLocaleString('id-ID')} chapter</span><span class="pill">Sakuranovel</span></div>
    ${d.genres && d.genres.length ? `<div class="chips" style="margin:0 0 12px">${d.genres.map(g => `<a class="chip" href="#/novels?genre=${enc(g)}" title="Filter novel genre ${esc(g)}">${esc(g)}</a>`).join('')}</div>` : ''}
    <div class="acts" id="ndacts"></div></div></div></div>
    <section class="syn nvabout"><div><h2>Tentang novel ini</h2>${d.description ? `<p>${esc(d.description)}</p>` : ''}
      <div class="nfacts">
        <div class="nfact"><span>Chapter pertama</span><b>${first ? esc(cleanChapterTitle(first.title, d.title)) : '-'}</b></div>
        <div class="nfact"><span>Chapter terbaru</span><b>${latest ? esc(cleanChapterTitle(latest.title, d.title)) : '-'}</b></div>
        <div class="nfact"><span>Total chapter</span><b>${Number(d.chapterCount).toLocaleString('id-ID')}</b></div>
        <div class="nfact"><span>Sumber</span><b>Sakuranovel</b></div>
      </div></div></section>
    <div class="chh"><h2>Daftar chapter <span class="muted" style="font-weight:500">(${Number(d.chapterCount).toLocaleString('id-ID')})</span></h2>
    <div class="tools"><div class="field" style="min-width:150px;flex:none"><input id="nchq" type="search" placeholder="Cari chapter…" style="padding-top:9px;padding-bottom:9px"></div>
    <button class="btn sm" data-act="nchsort">${ico('sort', 16)} <span id="nchdir">${N.order === 'desc' ? 'Terbaru dulu' : 'Terlama dulu'}</span></button></div></div>
    <div id="nchbox"></div>`);
  renderNovelActions();
  loadNovelChapters(true);
}
function novelItem() {
  return { slug: N.key, title: N.d.title, image: N.d.image || '', type: 'novel', chapterCount: N.d.chapterCount, genres: N.d.genres || [] };
}
function renderNovelActions() {
  const el = $('#ndacts'); if (!el || !N) return;
  const d = N.d, h = L.hist[N.key];
  const first = d.firstChapter;
  let main = '<span class="btn" disabled>Belum ada chapter</span>';
  if (h && h.chapterId) main = `<a class="btn pri" href="${hrefRead(N.key, h.chapterId)}">${ico('play', 18)} Lanjut · ${esc(h.chapterTitle || 'Chapter')}</a>`;
  else if (first) main = `<a class="btn pri" href="${hrefRead(N.key, first.id)}">${ico('play', 18)} Mulai dari Chapter 1</a>`;
  const sh = L.shelf[N.key] ? L.shelf[N.key].status : '';
  el.innerHTML = `${main}
    <button class="btn" data-act="nrandom">${ico('shuffle', 18)} Chapter acak</button>
    <button class="btn ${isFav(N.key) ? 'on' : ''}" data-act="nfav">${ico('heart', 18)} ${isFav(N.key) ? 'Favorit' : 'Tambah favorit'}</button>
    <select class="sel" data-act="shelf" data-novel="1" aria-label="Rak baca"><option value="">Rak: belum diatur</option><option value="reading" ${sh === 'reading' ? 'selected' : ''}>Lagi dibaca</option><option value="plan" ${sh === 'plan' ? 'selected' : ''}>Mau dibaca</option><option value="done" ${sh === 'done' ? 'selected' : ''}>Udah tamat</option></select>
    <button class="btn" data-act="ncopy">${ico('link', 18)} Bagikan</button>
    ${d.url ? `<a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">${ico('book', 18)} Sumber</a>` : ''}`;
}
async function loadNovelChapters(first) {
  if (!N || N.loading) return;
  N.loading = true;
  const box = $('#nchbox');
  if (first && box) box.innerHTML = '<div class="state"><p style="margin:0">Memuat daftar chapter…</p></div>';
  const page = first ? 1 : N.page;
  try {
    const r = await withDeadline(nApi.chapters(N.d.rawSlug, { page, limit: 50, order: N.order }), 20000);
    if (!N) return;
    if (first) { N.items = []; N.page = 1; }
    N.items.push(...r.items);
    N.page = page + 1;
    N.hasNext = Boolean(r.pagination && r.pagination.hasNext);
    renderNovelChapters();
  } catch (e) {
    if (box) box.innerHTML = errorBlock(e);
  } finally { N.loading = false; }
}
function renderNovelChapters() {
  const box = $('#nchbox'); if (!box || !N) return;
  const readMap = L.read[N.key] || {};
  const h = L.hist[N.key];
  let list = N.items.slice();
  if (N.filter) { const f = N.filter.toLowerCase(); list = list.filter(c => cleanChapterTitle(c.title, N.d.title).toLowerCase().includes(f)); }
  box.innerHTML = list.length ? `<div class="chlist">${list.map(c => `<a class="chrow ${readMap[c.id] ? 'read' : ''} ${h && h.chapterId === c.id ? 'last' : ''}" href="${hrefRead(N.key, c.id)}"><span class="n">${esc(cleanChapterTitle(c.title, N.d.title))}</span>${c.date ? `<span class="dt">${esc(shortDate(c.date))}</span>` : ''}<span class="ck">${ico('check', 16)}</span></a>`).join('')}</div>${N.hasNext ? '<div style="text-align:center;margin-top:16px"><button class="btn" data-act="nchmore">Muat chapter lain</button></div>' : ''}` : '<div class="state"><p style="margin:0">Nggak ada chapter yang cocok.</p></div>';
}

/* ============================================================
   Pustaka (kunci = slug komik / novel~slug)
   ============================================================ */
const isFav = slug => !!L.favs[slug];
function histList() { return Object.entries(L.hist).map(([slug, h]) => ({ slug, ...h })).sort((a, b) => b.ts - a.ts); }
const readCount = () => Object.values(L.read).reduce((n, o) => n + Object.keys(o).length, 0);

/* ---------- statistik baca (disimpan lokal, tanpa server) ---------- */
const DAY_MS = 86400000;
const dayKey = (ts = Date.now()) => {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
// Pakai tengah hari supaya perhitungan selisih hari tetap aman saat DST.
const dayAnchor = (ts = Date.now()) => { const d = new Date(ts); d.setHours(12, 0, 0, 0); return d; };
const activityCount = (key = dayKey()) => Math.max(0, Number(L.activity && L.activity[key]) || 0);
function bumpActivity(n = 1) {
  if (!L.activity || typeof L.activity !== 'object') L.activity = {};
  const key = dayKey();
  L.activity[key] = activityCount(key) + n;
  // Jaga data tetap kecil: simpan 400 hari terakhir saja.
  const keys = Object.keys(L.activity).sort();
  if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(k => delete L.activity[k]);
}
function readingStreak() {
  const cursor = dayAnchor();
  if (!activityCount(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let current = 0;
  while (activityCount(dayKey(cursor))) { current += 1; cursor.setDate(cursor.getDate() - 1); }

  const keys = Object.keys(L.activity || {}).filter(k => activityCount(k) > 0).sort();
  let best = 0, run = 0, prev = null;
  for (const key of keys) {
    const time = new Date(key + 'T12:00:00').getTime();
    if (!Number.isFinite(time)) continue;
    run = prev !== null && Math.round((time - prev) / DAY_MS) === 1 ? run + 1 : 1;
    if (run > best) best = run;
    prev = time;
  }
  return { current, best: Math.max(best, current) };
}
function activitySeries(days = 14) {
  const out = [];
  const cursor = dayAnchor();
  cursor.setDate(cursor.getDate() - (days - 1));
  for (let i = 0; i < days; i += 1) {
    const key = dayKey(cursor);
    out.push({
      key,
      count: activityCount(key),
      label: cursor.toLocaleDateString('id-ID', { weekday: 'short' }),
      full: cursor.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      today: key === dayKey()
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}
function libItem(slug) {
  return (L.hist[slug] && L.hist[slug].item) ||
    (L.favs[slug] && L.favs[slug].item) ||
    (L.shelf[slug] && L.shelf[slug].item) ||
    L.marks.find(m => m.slug === slug) || null;
}
function topRead(limit = 5) {
  return Object.entries(L.read)
    .map(([slug, chapters]) => ({ slug, count: Object.keys(chapters || {}).length, item: libItem(slug) }))
    .filter(x => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function markRead(slug, ch) {
  const book = (L.read[slug] = L.read[slug] || {});
  // Nilai lama berupa angka 1. Nilai baru menyimpan waktu baca pertama.
  if (!book[ch]) { book[ch] = Date.now(); bumpActivity(1); }
  saveL();
}

/* ============================================================
   Komponen UI
   ============================================================ */
const app = $('#app');
let navToken = 0, heroTimer = 0, meterTimer = 0;
const setApp = html => { app.innerHTML = html; app.style.animation = 'none'; void app.offsetWidth; app.style.animation = ''; };
const hrefTitle = slug => isNovelKey(slug) ? `#/novel/${enc(rawNovel(slug))}` : `#/title/${enc(slug)}`;
const hrefRead = (slug, ch, q) => isNovelKey(slug)
  ? `#/novel/${enc(rawNovel(slug))}/${enc(ch)}${q ? '?' + q : ''}`
  : `#/read/${enc(slug)}/${enc(ch)}${q ? '?' + q : ''}`;
const imgTag = (src, cls = 'cimg') => src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '';
function card(it, o = {}) {
  const novel = it.type === 'novel';
  const srcCount = Array.isArray(it.sources) ? it.sources.length : 0;
  const sub = o.sub != null ? o.sub : novel ? `${(it.chapterCount || 0).toLocaleString('id-ID')} chapter · Novel` : srcCount > 1 ? `${siteName(siteOf(it))} +${srcCount - 1}` : siteName(siteOf(it));
  return `<a class="card" href="${hrefTitle(it.slug)}" title="${esc(it.title)}">
    <div class="cover">${novel ? novelCoverInner(it) : `<span class="ph">${esc(initialOf(it.title))}</span>${imgTag(it.image)}`}
    ${isFav(it.slug) ? `<span class="fav">${ico('heart', 18).replace('fill="none"', 'fill="currentColor"')}</span>` : ''}
    ${o.progress != null && !novel ? `<i class="bar"><b style="width:${Math.max(3, Math.round(o.progress * 100))}%"></b></i>` : ''}</div>
    <div class="ct">${esc(it.title)}</div>${sub ? `<div class="cm">${esc(sub)}</div>` : ''}</a>`;
}
// Isi gambar kecil buat baris pustaka/riwayat.
function thumbInner(item) {
  if (!item) return '';
  if (item.type === 'novel') return novelCoverInner(item, 'sm');
  return item.image ? `<img src="${esc(item.image)}" alt="" referrerpolicy="no-referrer" loading="lazy">` : '';
}
const skelGrid = n => `<div class="grid">${Array.from({ length: n }, () => '<div><div class="sk" style="aspect-ratio:3/4;border-radius:18px"></div><div class="sk" style="height:12px;margin-top:10px;width:90%"></div><div class="sk" style="height:10px;margin-top:6px;width:55%"></div></div>').join('')}</div>`;
function errorBlock(e) {
  const cfg = e && (e.code === 'NOT_API' || e.code === 'NETWORK');
  return `<div class="state"><h3>Waduh, gagal memuat</h3><p>${esc((e && e.message) || e)}</p>
    ${cfg ? `<div class="bform" style="justify-content:center"><input class="txt" id="apiIn" value="${esc(S.api)}" placeholder="http://localhost:3000" spellcheck="false" style="max-width:320px" aria-label="Alamat API"><button class="btn" data-act="setapi">Simpan alamat</button></div>` : ''}
    <div class="acts"><button class="btn pri" data-act="retry">${ico('refresh', 18)} Coba lagi</button><a class="btn" href="#/settings">Buka Setelan</a></div></div>`;
}
const seg = (path, opts) => `<div class="seg" data-set="${path}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${String(getPath(S, path)) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;

/* ---------- filter genre (advanced search) ---------- */
// Katalog darurat kalau /api/genres belum tersedia (mis. API versi lama).
const FALLBACK_GENRES = [
  'Action', 'Adult', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy', 'Gender Bender',
  'Harem', 'Historical', 'Horror', 'Isekai', 'Josei', 'Martial Arts', 'Mature', 'Mecha',
  'Military', 'Music', 'Mystery', 'Psychological', 'Romance', 'School Life', 'Sci-Fi',
  'Seinen', 'Shoujo', 'Shounen', 'Slice of Life', 'Smut', 'Sports', 'Supernatural',
  'Tragedy', 'Wuxia', 'Xianxia', 'Xuanhuan'
];
let GENRE_CATALOG = FALLBACK_GENRES.slice();
let genreCatalogTried = false;
function loadGenreCatalog() {
  if (genreCatalogTried) return;
  genreCatalogTried = true;
  get('/genres', 3600000)
    .then(d => {
      const names = ((d && d.items) || []).map(x => (typeof x === 'string' ? x : x && x.name)).filter(Boolean);
      if (names.length) GENRE_CATALOG = names;
    })
    .catch(() => { /* pakai daftar darurat */ });
}
function genreFilterHTML(selected = [], mode = 'any') {
  loadGenreCatalog();
  const picked = new Set(selected.map(x => String(x).toLowerCase()));
  const count = selected.length;
  return `<details class="gen" id="genreBox"${count ? ' open' : ''}>
    <summary>Filter genre <span class="muted" id="gcount" style="font-weight:500">${count ? count + ' dipilih' : '(bisa pilih banyak)'}</span></summary>
    <div class="toolbar" style="margin:12px 0 2px">
      <span class="muted" style="font-size:13px">Tampilkan yang cocok</span>
      <div class="seg"><button type="button" data-act="gmode" data-v="any" class="${mode === 'all' ? '' : 'on'}">salah satu</button><button type="button" data-act="gmode" data-v="all" class="${mode === 'all' ? 'on' : ''}">semua</button></div>
      <button class="btn sm pri" type="button" data-act="gapply">${ico('check', 15)} Terapkan</button>
      <button class="btn sm" type="button" data-act="gclear">Bersihkan</button>
    </div>
    <div class="chips">${GENRE_CATALOG.map(g => `<button type="button" class="chip${picked.has(g.toLowerCase()) ? ' on' : ''}" data-act="gpick" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div>
  </details>`;
}
function hashUrl(segments, params) {
  const qs = params.toString();
  return '#/' + segments.map(enc).join('/') + (qs ? '?' + qs : '');
}
function buildBrowseParams({ q = '', type = 'comic', site = 'all', genres = [], genreMode = 'any', sort = 'relevance' } = {}) {
  const p = new URLSearchParams();
  if (q) p.set('q', q);
  if (type === 'all') p.set('type', 'all');
  if (site && site !== 'all') p.set('site', site);
  if (genres && genres.length) {
    p.set('genres', genres.join(','));
    if (genreMode === 'all') p.set('genreMode', 'all');
  }
  if (sort && sort !== 'relevance') p.set('sort', sort);
  return p.toString();
}
function buildNovelParams({ q = '', genres = [], genreMode = 'any', sort = 'popular' } = {}) {
  const p = new URLSearchParams();
  if (q) p.set('q', q);
  if (genres && genres.length) {
    p.set('genres', genres.join(','));
    if (genreMode === 'all') p.set('genreMode', 'all');
  }
  if (sort && sort !== 'popular') p.set('sort', sort);
  return p.toString();
}
function applyGenrePick(genres, mode) {
  const { seg: routeSeg, q } = parseHash();
  const params = new URLSearchParams(q);
  params.delete('genre');
  params.delete('genre_mode');
  if (genres.length) {
    params.set('genres', genres.join(','));
    if (mode === 'all') params.set('genreMode', 'all'); else params.delete('genreMode');
  } else {
    params.delete('genres'); params.delete('genreMode');
  }
  // Simpan sort browse yang sedang aktif agar tidak hilang saat filter diganti.
  if (routeSeg[0] === 'browse' && typeof B !== 'undefined' && B && B.sort) {
    if (B.sort === 'relevance') params.delete('sort'); else params.set('sort', B.sort);
  }
  location.hash = hashUrl(routeSeg, params);
}
function selectedGenresFromBox(box) {
  return box ? $$('.chip.on', box).map(x => x.dataset.g).filter(Boolean) : [];
}
const toggle = path => `<label class="sw"><input type="checkbox" data-toggle="${path}" ${getPath(S, path) ? 'checked' : ''}><span></span></label>`;
const range = (path, min, max, step) => `<input type="range" data-range="${path}" min="${min}" max="${max}" step="${step}" value="${getPath(S, path)}">`;
function greet() {
  const h = new Date().getHours();
  const t = h < 4 ? 'Masih melek nih' : h < 11 ? 'Pagi' : h < 15 ? 'Siang' : h < 19 ? 'Sore' : 'Malam';
  return t + '! Mau baca apa hari ini?';
}

/* ============================================================
   Router
   ============================================================ */
function parseHash() {
  const h = location.hash.replace(/^#/, '') || '/home';
  const [p, q] = h.split('?');
  return { seg: p.split('/').filter(Boolean).map(dec), q: new URLSearchParams(q || '') };
}
function updateChrome(page) {
  const defs = [['home', 'Beranda', 'home', '#/home'], ['browse', 'Cari', 'compass', '#/browse'], ['novels', 'Novel', 'book', '#/novels'], ['library', 'Pustaka', 'library', '#/library/continue'], ['settings', 'Setelan', 'settings', '#/settings']];
  const on = page === 'title' ? 'home' : page === 'novel' ? 'novels' : page;
  $('#nav').innerHTML = defs.map(d => `<a href="${d[3]}" class="${on === d[0] ? 'on' : ''}">${ico(d[2], 18)}${d[1]}</a>`).join('');
  $('#tabbar').innerHTML = defs.map(d => `<a href="${d[3]}" class="${on === d[0] ? 'on' : ''}">${ico(d[2], 22)}${d[1]}</a>`).join('');
}
function route() {
  closeSug();
  stopReader();
  stopNovelReader();
  clearInterval(heroTimer); clearInterval(meterTimer);
  const { seg: s, q } = parseHash();
  const page = s[0] || 'home';
  document.body.classList.remove('reading');
  $('#reader').innerHTML = '';
  if (page === 'read' && s.length >= 3) { updateChrome('read'); return viewRead(s[1], s[2], q); }
  if (page === 'novel' && s.length >= 3) { updateChrome('novel'); return viewNovelRead(s[1], s[2], q); }
  window.scrollTo(0, 0);
  if (page === 'title' && s.length >= 2) { updateChrome('title'); return viewTitle(s[1]); }
  if (page === 'novel' && s.length >= 2) { updateChrome('novel'); return viewNovelDetail(s[1]); }
  if (page === 'diag') { updateChrome('diag'); return viewDiag(); }
  if (page === 'novels') { updateChrome('novels'); return viewNovels(q); }
  if (page === 'browse') { updateChrome('browse'); return viewBrowse(q); }
  if (page === 'library') { updateChrome('library'); return viewLibrary(s[1] || 'continue'); }
  if (page === 'settings') { updateChrome('settings'); return viewSettings(); }
  updateChrome('home'); return viewHome();
}

/* ============================================================
   Beranda
   API ini hanya punya pencarian, jadi rak di beranda diisi dari
   beberapa kata kunci populer (1 request per rak, di-cache 5 menit).
   ============================================================ */
const RAILS = [['Isekai', 'isekai'], ['Cinta', 'love'], ['Pahlawan', 'hero'], ['Sekolah', 'school']];
const MOODS = [['Isekai', 'isekai'], ['Romantis', 'romance'], ['Aksi', 'action'], ['Fantasi', 'fantasy'], ['Komedi', 'comedy'], ['Horor', 'horror'], ['Sekolah', 'school'], ['Sihir', 'magic'], ['Naga', 'dragon'], ['Raja', 'king']];
const KICKS = ['Lagi rame dicari', 'Wajib coba', 'Pilihan hari ini', 'Banyak yang nungguin', 'Jangan sampai ketinggalan'];
const siteStrip = () => `<div class="gstrip" style="margin-bottom:10px"><span class="muted" style="align-self:center;margin-right:6px">Sumber:</span>${seg('site', [['all', 'Semua'], ...SITES])}</div>`;
const browseSiteStrip = (site = 'all', type = 'comic') => {
  const opts = [['all', 'Semua'], ...SITES, ...(type === 'all' ? [['sakuranovel', 'Sakuranovel']] : [])];
  return `<div class="gstrip" style="margin-bottom:10px"><span class="muted" style="align-self:center;margin-right:6px">Sumber:</span><div class="seg">${opts.map(([v, l]) => `<button type="button" data-act="bsite" data-v="${v}" class="${site === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>`;
};
const moodStrip = () => `<div class="gstrip">${MOODS.map(([l, q]) => `<a class="chip" href="#/browse?q=${enc(q)}">${l}</a>`).join('')}</div>`;
function heroHTML(items, label) {
  return `<div class="hero" id="hero">${items.map((it, i) => `<div class="slide ${i === 0 ? 'on' : ''}"><div class="hero-bg" style="${bg(it.image)}"></div>
    <div class="hero-in"><div class="hc">${imgTag(it.image, '')}</div><div style="min-width:0">
    <span class="kick">${KICKS[i % KICKS.length]}</span><h2>${esc(it.title)}</h2>
    <div class="meta"><span>${esc(siteName(it.site || SITE))}</span><span>${esc(label)}</span></div>
    <a class="btn pri" href="${hrefTitle(it.slug)}">${ico('book', 18)} Gas baca</a></div></div></div>`).join('')}
    ${items.length > 1 ? `<div class="dots">${items.map((_, i) => `<button class="${i === 0 ? 'on' : ''}" data-act="hero" data-i="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}</div>` : ''}</div>`;
}
function startHero() {
  const h = $('#hero'); if (!h) return;
  const slides = $$('.slide', h), dots = $$('.dots button', h);
  if (slides.length < 2) return;
  let i = 0;
  h._go = n => { i = (n + slides.length) % slides.length; slides.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
  if (reduceMotion) return;
  heroTimer = setInterval(() => { if (!h.matches(':hover') && document.hasFocus()) h._go(i + 1); }, 6500);
}
function contSection() {
  const hist = histList().slice(0, 14);
  if (!hist.length) return '';
  return `<section class="sec"><div class="sec-h"><h2>Lanjut baca yuk</h2><a class="more" href="#/library/continue">Semua ${ico('right', 16)}</a></div><div class="hscroll">${hist.map(h => {
    const novel = h.item.type === 'novel';
    const q = novel ? '' : 'p=' + (h.progress || 0).toFixed(3) + '&pg=' + (h.page || 0);
    return `<a class="card" href="${hrefRead(h.slug, h.chapterId, q)}" title="${esc(h.item.title)}"><div class="cover">${novel ? novelCoverInner(h.item) : `<span class="ph">${esc(initialOf(h.item.title))}</span>${imgTag(h.item.image)}`}${novel ? '' : `<i class="bar"><b style="width:${Math.max(4, Math.round((h.progress || 0) * 100))}%"></b></i>`}</div><div class="ct">${esc(h.item.title)}</div><div class="cm">${esc(h.chapterTitle || '')}</div></a>`;
  }).join('')}</div></section>`;
}
function novelRail(items) {
  if (!items || !items.length) return '';
  return `<section class="sec"><div class="sec-h"><h2>Dari rak novel</h2><a class="more" href="#/novels">Jelajahi novel ${ico('right', 16)}</a></div><div class="hscroll stagger">${items.slice(0, 14).map(n => card(n)).join('')}</div></section>`;
}
function favSection() {
  const fs = Object.values(L.favs).sort((a, b) => b.ts - a.ts).slice(0, 14);
  if (!fs.length) return '';
  return `<section class="sec"><div class="sec-h"><h2>Favoritmu</h2><a class="more" href="#/library/fav">Semua ${ico('right', 16)}</a></div><div class="hscroll">${fs.map(f => card(f.item)).join('')}</div></section>`;
}
async function viewHome() {
  const my = ++navToken;
  setApp(`<div class="page-h"><div><h1>Beranda</h1><p class="sub">${esc(greet())}</p></div></div>
    <div id="heroBox"><div class="sk" style="height:330px;border-radius:28px"></div></div>
    ${contSection()}${favSection()}${siteStrip()}${moodStrip()}
    <div id="rails">${skelGrid(6)}</div>`);
  const [res, nov] = await Promise.all([
    Promise.allSettled(RAILS.map(r => api.search(r[1], 1))),
    nApi.list({ limit: 14, sort: 'popular' }).catch(() => null)
  ]);
  if (my !== navToken) return;
  const ok = res.map((r, i) => (r.status === 'fulfilled' && r.value.items.length ? { label: RAILS[i][0], q: RAILS[i][1], items: r.value.items } : null)).filter(Boolean);
  const novelHtml = nov && nov.items.length ? novelRail(nov.items) : '';
  if (!ok.length) {
    $('#heroBox').innerHTML = '';
    const bad = res.find(r => r.status === 'rejected');
    $('#rails').innerHTML = novelHtml || errorBlock(bad ? bad.reason : new Error('API menjawab tapi hasilnya kosong. Coba cari judul lewat kolom pencarian.'));
    return;
  }
  const pool = ok[0].items.filter(i => i.image).slice(0, 5);
  $('#heroBox').innerHTML = pool.length ? heroHTML(pool, ok[0].label) : '';
  $('#rails').innerHTML = ok.map(r => `<section class="sec"><div class="sec-h"><h2>${esc(r.label)}</h2><a class="more" href="#/browse?q=${enc(r.q)}">Lihat semua ${ico('right', 16)}</a></div><div class="hscroll stagger">${r.items.slice(0, 14).map(i => card(i)).join('')}</div></section>`).join('') + novelHtml;
  startHero();
}

/* ============================================================
   Cari
   ============================================================ */
let B = {}, moreIO;
function viewBrowse(q) {
  navToken++;
  const type = q.get('type') === 'all' ? 'all' : 'comic';
  const rawSort = String(q.get('sort') || 'relevance').toLowerCase();
  const sort = ['relevance', 'title', 'za', 'site', 'type'].includes(rawSort) ? rawSort : 'relevance';
  const genres = parseGenreListParam(q.get('genres') || q.get('genre'));
  const genreMode = parseGenreModeParam(q);
  const site = String(q.get('site') || q.get('sites') || '').trim() || (type === 'all' ? 'all' : S.site);
  B = { q: (q.get('q') || '').trim(), type, site, genres, genreMode, page: 1, items: [], hasNext: false, loading: false, sort };
  const typeQS = type === 'all' ? '&type=all' : '';
  const recents = L.searches.length ? `<div class="chips" style="margin-bottom:16px">${L.searches.slice(0, 8).map(s => `<a class="chip" href="#/browse?q=${enc(s)}${typeQS}">${ico('clock', 14)}&nbsp;${esc(s)}</a>`).join('')}</div>` : '';
  const comicHref = '#/browse' + (() => { const qs = buildBrowseParams({ ...B, type: 'comic' }); return qs ? '?' + qs : ''; })();
  const allHref = '#/browse?' + buildBrowseParams({ ...B, type: 'all' });
  const novelQs = buildNovelParams({ q: B.q, genres: B.genres, genreMode: B.genreMode });
  const novelHref = '#/novels' + (novelQs ? '?' + novelQs : '');
  const tabs = `<div class="toolbar" style="margin-bottom:12px"><div class="seg"><a class="${type === 'comic' ? 'on' : ''}" href="${comicHref}">Komik</a><a class="${type === 'all' ? 'on' : ''}" href="${allHref}">Semua</a><a href="${novelHref}">Novel</a></div></div>`;
  const sel = (v) => B.sort === v ? 'selected' : '';
  setApp(`<div class="page-h"><div><h1>${type === 'all' ? 'Cari semua' : 'Cari komik'}</h1><p class="sub">${B.q ? 'Hasil buat “' + esc(B.q) + '”' + (B.genres.length ? ' · filter genre aktif' : '') : type === 'all' ? 'Komik dan novel dalam satu daftar' : 'Ketik judul yang kamu cari'}</p></div></div>
    ${tabs}
    <form id="bform" class="bform"><div class="field">${ico('search', 18)}<input id="bq" type="search" maxlength="120" value="${esc(B.q)}" placeholder="${type === 'all' ? 'Cari komik atau novel…' : 'Misalnya: solo leveling'}" autocomplete="off"></div><button class="btn pri" type="submit">Cari</button>${B.q ? `<a class="btn" href="#/browse${type === 'all' ? '?type=all' : ''}">Reset</a>` : ''}</form>
    ${recents}${browseSiteStrip(B.site, type)}${moodStrip()}
    ${B.q ? `${genreFilterHTML(B.genres, B.genreMode)}
    <div class="toolbar"><select class="sel" id="bsort" aria-label="Urutkan"><option value="relevance" ${sel('relevance')}>Paling relevan</option><option value="title" ${sel('title')}>Judul A–Z</option><option value="za" ${sel('za')}>Judul Z–A</option><option value="site" ${sel('site')}>Sumber</option>${type === 'all' ? `<option value="type" ${sel('type')}>Tipe</option>` : ''}</select><span class="muted" id="bcount"></span></div>
    <div id="bres">${skelGrid(12)}</div><div id="bmore" style="text-align:center;margin-top:26px"></div>`
      : '<div class="state" style="margin-top:20px"><h3>Mau nyari apa?</h3><p>Ketik judul di kolom atas, atau ketuk salah satu kata kunci di atas buat mulai jelajah. Setelah ada kata kunci, kamu bisa pakai filter genre, sumber, dan urutan.</p></div>'}`);
  if (B.q) { pushSearch(B.q); loadBrowse(true); }
}
async function loadBrowse(first) {
  const b = B;
  if (b.loading) return;
  b.loading = true;
  const more = $('#bmore'); if (more && !first) more.innerHTML = '<span class="muted">Memuat…</span>';
  try {
    const r = await api.search(b.q, b.page, {
      type: b.type,
      site: b.site || 'all',
      sort: b.sort === 'za' ? 'title' : b.sort === 'type' ? 'relevance' : b.sort,
      genres: b.genres,
      genreMode: b.genreMode,
    });
    if (b !== B) return;
    const seen = new Set(b.items.map(i => i.slug));
    const add = r.items.filter(i => !seen.has(i.slug));
    b.items.push(...add);
    b.hasNext = r.hasNext && add.length > 0;
    b.page += 1;
    if (r.failed && r.failed.length) b.failed = r.failed;
    renderBrowse();
  } catch (e) {
    if (b !== B) return;
    if (first) $('#bres').innerHTML = errorBlock(e); else { toast(e.message); if ($('#bmore')) $('#bmore').innerHTML = '<button class="btn" data-act="more">Coba lagi</button>'; }
  } finally { b.loading = false; }
}
function renderBrowse() {
  let list = B.items.slice();
  if (B.sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title, 'id'));
  if (B.sort === 'za') list.sort((a, b) => b.title.localeCompare(a.title, 'id'));
  if (B.sort === 'site') list.sort((a, b) => siteOf(a).localeCompare(siteOf(b), 'id') || a.title.localeCompare(b.title, 'id'));
  if (B.sort === 'type') list.sort((a, b) => a.type.localeCompare(b.type, 'id') || (b.score || 0) - (a.score || 0) || a.title.localeCompare(b.title, 'id'));
  const kinds = B.type === 'all' ? 'hasil' : 'judul';
  const genreNote = B.genres.length ? ` dengan filter genre ${esc(B.genres.join(B.genreMode === 'all' ? ' + ' : ' / '))}` : '';
  $('#bres').innerHTML = list.length ? `<div class="grid">${list.map(i => card(i)).join('')}</div>` : `<div class="state"><h3>Hmm, kosong</h3><p>Nggak ada ${kinds} yang cocok${genreNote}. ${B.genres.length ? 'Coba longgarkan filter genrenya atau ganti kata kunci.' : 'Coba kata kunci lain, misalnya sebagian judulnya saja.'}</p></div>`;
  $('#bcount').textContent = list.length + ' ' + kinds + (B.genres.length ? ' · filter genre aktif' : '') + (B.failed && B.failed.length ? ' · gagal: ' + B.failed.join(', ') : '');
  const more = $('#bmore');
  more.innerHTML = B.hasNext ? '<button class="btn" data-act="more">Muat lagi</button>' : (B.items.length ? '<span class="muted">Udah sampai ujung daftar</span>' : '');
  if (moreIO) moreIO.disconnect();
  const btn = $('[data-act="more"]', more);
  if (btn && 'IntersectionObserver' in window) { moreIO = new IntersectionObserver(es => { if (es[0].isIntersecting && !B.loading) loadBrowse(false); }, { rootMargin: '400px' }); moreIO.observe(btn); }
}

/* ============================================================
   Detail komik
   ============================================================ */
let D = null;
async function viewTitle(slug) {
  const my = ++navToken;
  setApp('<div class="dh"><div class="dcover sk"></div><div><div class="sk" style="height:46px;width:70%"></div><div class="sk" style="height:16px;width:40%;margin-top:14px"></div><div class="sk" style="height:44px;width:60%;margin-top:26px"></div></div></div>');
  let d;
  try { d = await api.comic(slug); } catch (e) { if (my === navToken) setApp(errorBlock(e)); return; }
  if (my !== navToken) return;
  D = { slug, d, asc: ascChapters(d.chapters), dir: 'desc', filter: '', limit: 100, item: { slug, title: d.title, image: d.image } };
  setApp(`<div class="dwrap"><div class="dbanner"><i style="${bg(d.image)}"></i></div>
    <div class="dh"><div class="dcover"><span style="position:absolute;inset:0;display:grid;place-items:center;font:800 56px var(--f-display);opacity:.3">${esc(d.title.charAt(0).toUpperCase())}</span>${imgTag(d.image, '')}</div>
    <div class="dinfo"><h1>${esc(d.title)}</h1>
    <div class="pills">${d.status ? `<span class="pill">${esc(d.status)}</span>` : ''}<span class="pill">${esc(siteName(d.site))}</span><span class="pill">${d.chapters.length} chapter</span></div>
    ${d.fallback && d.fallback.used ? `<p class="muted" style="margin:8px 0 0;font-size:13px">Sumber dialihkan${Array.isArray(d.fallback.requested) && d.fallback.requested.length ? ' dari ' + esc(d.fallback.requested.map(siteName).join(', ')) : ''} ke ${esc(siteName(d.site))}.</p>` : ''}
    ${d.genres.length ? `<div class="chips">${d.genres.map(g => `<a class="chip" href="#/browse?q=${enc(g)}">${esc(g)}</a>`).join('')}</div>` : ''}
    <div class="acts" id="dacts"></div></div></div></div>
    ${d.summary ? `<section class="syn clamp" id="syn"><div><h2>Ceritanya tentang apa?</h2><p>${esc(d.summary)}</p>${d.summary.length > 280 ? '<button class="linkbtn" data-act="syn">Baca selengkapnya</button>' : ''}</div></section>` : ''}
    <div class="chh"><h2>Daftar chapter <span class="muted" style="font-weight:500">(${d.chapters.length})</span></h2>
    <div class="tools"><div class="field" style="min-width:150px;flex:none"><input id="chq" type="search" placeholder="Cari nomor…" style="padding-top:9px;padding-bottom:9px"></div>
    <button class="btn sm" data-act="chsort">${ico('sort', 16)} <span id="chdir">Terbaru dulu</span></button><button class="btn sm" data-act="markall">${ico('check', 16)} Tandai semua</button></div></div>
    <div id="chbox"></div>`);
  renderActions();
  renderChapters();
}
function renderActions() {
  const el = $('#dacts'); if (!el || !D) return;
  const h = L.hist[D.slug];
  const asc = D.asc;
  let main;
  if (asc.length) {
    const cur = h && asc.find(c => c.id === h.chapterId);
    const nextUnread = asc.find(c => !(L.read[D.slug] || {})[c.id]);
    const target = cur || nextUnread || asc[0];
    const label = cur ? `Lanjut · ${cur.title}` : (nextUnread && nextUnread !== asc[0]) ? `Lanjut ke ${nextUnread.title}` : `Mulai dari ${asc[0].title}`;
    const q = cur && h.progress < 0.97 ? `p=${h.progress.toFixed(3)}&pg=${h.page || 0}` : '';
    main = `<a class="btn pri" href="${hrefRead(D.slug, target.id, q)}">${ico('play', 18)} ${esc(label)}</a>`;
  } else main = '<span class="btn" disabled>Belum ada chapter</span>';
  const sh = L.shelf[D.slug] ? L.shelf[D.slug].status : '';
  el.innerHTML = `${main}<button class="btn ${isFav(D.slug) ? 'on' : ''}" data-act="fav">${ico('heart', 18)} ${isFav(D.slug) ? 'Favorit' : 'Tambah favorit'}</button>
    <select class="sel" data-act="shelf" aria-label="Rak baca"><option value="">Rak: belum diatur</option><option value="reading" ${sh === 'reading' ? 'selected' : ''}>Lagi dibaca</option><option value="plan" ${sh === 'plan' ? 'selected' : ''}>Mau dibaca</option><option value="done" ${sh === 'done' ? 'selected' : ''}>Udah tamat</option></select>
    <button class="btn" data-act="copylink">${ico('link', 18)} Bagikan</button>`;
}
function renderChapters() {
  const box = $('#chbox'); if (!box || !D) return;
  const readMap = L.read[D.slug] || {};
  const h = L.hist[D.slug];
  let list = D.dir === 'desc' ? D.asc.slice().reverse() : D.asc.slice();
  if (D.filter) { const f = D.filter.toLowerCase(); list = list.filter(c => c.title.toLowerCase().includes(f)); }
  const total = list.length;
  list = list.slice(0, D.limit);
  box.innerHTML = total ? `<div class="chlist">${list.map(c => `<a class="chrow ${readMap[c.id] ? 'read' : ''} ${h && h.chapterId === c.id ? 'last' : ''}" href="${hrefRead(D.slug, c.id)}"><span class="n">${esc(c.title)}</span>${c.date ? `<span class="dt">${esc(c.date)}</span>` : ''}<span class="ck">${ico('check', 16)}</span></a>`).join('')}</div>${total > list.length ? `<div style="text-align:center;margin-top:16px"><button class="btn" data-act="chmore">Tampilkan ${total - list.length} lagi</button></div>` : ''}` : '<div class="state"><p style="margin:0">Nggak ada chapter yang cocok.</p></div>';
}

/* ============================================================
   Pustaka
   ============================================================ */
function viewLibrary(tab) {
  navToken++;
  const tabs = [['continue', 'Lanjutin'], ['fav', 'Favorit'], ['shelf', 'Rak baca'], ['marks', 'Penanda'], ['stats', 'Statistik']];
  const emptyMsg = t => `<div class="state"><h3>${t}</h3><p>Mulai baca dari Beranda atau Cari, nanti koleksimu muncul di sini. Semuanya disimpan di browser ini.</p><a class="btn pri" href="#/browse">Cari bacaan</a></div>`;
  let body = '';
  if (tab === 'continue') {
    const hs = histList();
    body = hs.length ? `<div class="rows">${hs.map(h => {
      const novel = h.item.type === 'novel';
      return `<div class="lrow"><a class="th" href="${hrefTitle(h.slug)}">${thumbInner(h.item)}</a>
      <div class="tx"><b>${esc(h.item.title)}</b><span>${esc(h.chapterTitle || '')}${novel ? '' : ' · ' + Math.round((h.progress || 0) * 100) + '%'} · ${ago(h.ts)}</span></div>
      <a class="btn pri sm" href="${hrefRead(h.slug, h.chapterId, novel ? '' : 'p=' + (h.progress || 0).toFixed(3) + '&pg=' + (h.page || 0))}">Lanjut</a>
      <button class="iconbtn" data-act="rm-hist" data-key="${esc(h.slug)}" title="Hapus dari riwayat">${ico('x', 16)}</button></div>`;
    }).join('')}</div>` : emptyMsg('Belum ada yang dibaca');
  } else if (tab === 'fav') {
    const fs = Object.values(L.favs).sort((a, b) => b.ts - a.ts);
    body = fs.length ? `<div class="grid">${fs.map(f => `<div class="lcard">${card(f.item)}<button class="x" data-act="rm-fav" data-key="${esc(f.item.slug)}" title="Hapus favorit">${ico('x', 14)}</button></div>`).join('')}</div>` : emptyMsg('Belum ada favorit');
  } else if (tab === 'shelf') {
    const names = { reading: 'Lagi dibaca', plan: 'Mau dibaca', done: 'Udah tamat' };
    const all = Object.values(L.shelf);
    body = all.length ? Object.keys(names).map(st => { const g = all.filter(x => x.status === st); return g.length ? `<section class="sec" style="margin-top:0;margin-bottom:26px"><div class="sec-h"><h2>${names[st]} <span class="muted" style="font-weight:500">(${g.length})</span></h2></div><div class="grid">${g.map(x => card(x.item)).join('')}</div></section>` : ''; }).join('') : emptyMsg('Rak masih kosong');
  } else if (tab === 'stats') {
    const goal = Math.max(1, Math.round(Number(S.goal) || 3));
    const today = activityCount();
    const pct = Math.min(100, Math.round(today / goal * 100));
    const streak = readingStreak();
    const series = activitySeries(14);
    const peak = Math.max(goal, ...series.map(d => d.count), 1);
    const activeDays = Object.values(L.activity || {}).filter(n => Number(n) > 0).length;
    const top = topRead(5);
    const left = Math.max(0, goal - today);
    body = `<section class="panel statspanel">
      <h2>Target hari ini</h2>
      <p>${left === 0 ? 'Target tercapai. Mantap, jangan lupa istirahat.' : `Sisa ${left} chapter lagi buat capai target harianmu.`}</p>
      <div class="goalbar" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(today, goal)}" aria-label="Target chapter hari ini"><b style="width:${pct}%"></b></div>
      <div class="goalmeta"><span>${today} dari ${goal} chapter</span><b>${pct}%</b></div>
    </section>
    <div class="stats" style="margin-top:16px">
      <div class="stat"><b>${streak.current}</b><span>Hari beruntun</span></div>
      <div class="stat"><b>${streak.best}</b><span>Rekor beruntun</span></div>
      <div class="stat"><b>${activeDays}</b><span>Hari aktif</span></div>
      <div class="stat"><b>${readCount()}</b><span>Chapter kelar</span></div>
    </div>
    <section class="panel">
      <h2>Aktivitas 14 hari</h2>
      <p>Tiap batang adalah jumlah chapter yang selesai dibaca pada hari itu.</p>
      <div class="actchart" role="img" aria-label="Grafik chapter yang dibaca dalam 14 hari terakhir">${series.map(d => `<div class="actday" title="${esc(d.full)}: ${d.count} chapter"><div class="acttrack"><b class="${d.today ? 'today' : ''}${d.count ? '' : ' empty'}" style="height:${Math.max(4, Math.round(d.count / peak * 100))}%"></b></div><span>${esc(d.label)}</span></div>`).join('')}</div>
    </section>
    <section class="panel" style="margin-top:16px">
      <h2>Paling banyak dibaca</h2>
      ${top.length ? `<div class="rows">${top.map(x => {
        const item = x.item || { title: isNovelKey(x.slug) ? rawNovel(x.slug) : sp(x.slug).id, type: isNovelKey(x.slug) ? 'novel' : 'comic' };
        return `<div class="lrow"><a class="th" href="${hrefTitle(x.slug)}">${thumbInner(item)}</a>
        <div class="tx"><b>${esc(item.title || x.slug)}</b><span>${x.count.toLocaleString('id-ID')} chapter selesai</span></div>
        <a class="btn sm" href="${hrefTitle(x.slug)}">Buka</a></div>`;
      }).join('')}</div>` : '<p class="muted">Belum ada data. Selesaikan satu chapter dulu, nanti statistiknya muncul di sini.</p>'}
    </section>
    <div class="acts" style="margin-top:16px"><button class="btn" data-act="reset-activity">Reset statistik</button></div>
    <p class="muted" style="font-size:12.5px;margin-top:8px">Statistik dihitung sejak fitur ini aktif dan disimpan di browser ini saja. Tanda "sudah dibaca" dari sebelumnya tetap dihitung sebagai chapter selesai.</p>`;
  } else {
    const ms = L.marks.slice().sort((a, b) => b.ts - a.ts);
    body = ms.length ? `<div class="rows">${ms.map(m => {
      const novel = m.type === 'novel' || isNovelKey(m.slug);
      return `<div class="lrow"><a class="th" href="${hrefTitle(m.slug)}">${thumbInner({ type: novel ? 'novel' : 'comic', title: m.title, image: m.image })}</a>
      <div class="tx"><b>${esc(m.title)}</b><span>${esc(m.chapterTitle || '')}${novel ? '' : ' · hal. ' + ((m.page || 0) + 1)} · ${ago(m.ts)}</span></div>
      <a class="btn pri sm" href="${hrefRead(m.slug, m.chapterId, novel ? '' : 'p=' + (m.progress || 0).toFixed(3) + '&pg=' + (m.page || 0))}">Buka</a>
      <button class="iconbtn" data-act="rm-mark" data-id="${esc(m.id)}" title="Hapus penanda">${ico('x', 16)}</button></div>`;
    }).join('')}</div>` : emptyMsg('Belum ada penanda');
  }
  setApp(`<div class="page-h"><div><h1>Pustaka</h1><p class="sub">Koleksi pribadimu, disimpan di browser ini.</p></div></div>
    <div class="stats"><div class="stat"><b>${Object.keys(L.favs).length}</b><span>Favorit</span></div><div class="stat"><b>${Object.keys(L.hist).length}</b><span>Judul dibaca</span></div><div class="stat"><b>${readCount()}</b><span>Chapter kelar</span></div><div class="stat"><b>${L.marks.length}</b><span>Penanda</span></div></div>
    <div class="toolbar"><div class="seg">${tabs.map(([v, l]) => `<a href="#/library/${v}" class="${tab === v ? 'on' : ''}">${l}</a>`).join('')}</div></div>${body}`);
}

/* ============================================================
   Setelan
   ============================================================ */
function updateMeter() {
  const m = $('#meter'); if (!m) return;
  const u = winUsed(), l = limitN();
  m.firstElementChild.style.width = Math.min(100, u / l * 100) + '%';
  m.className = 'meter' + (u >= l ? ' max' : u > l * 0.7 ? ' hot' : '');
  $('#meterTxt').textContent = `${u} dari ${l} request kepakai dalam 60 detik terakhir` + (Date.now() < cooldownUntil ? ' · lagi istirahat sebentar' : '');
}
function viewSettings() {
  navToken++;
  setApp(`<div class="page-h"><div><h1>Setelan</h1><p class="sub">Semua tersimpan otomatis di browser ini.</p></div></div><div class="set">
  <section class="panel"><h2>Tampilan</h2><p>Atur tema, warna, dan ukuran kartu sesuka hati.</p>
    <div class="prow"><span class="lb">Tema</span>${seg('theme', [['auto', 'Ikut sistem'], ['light', 'Terang'], ['dark', 'Gelap']])}</div>
    <div class="prow"><span class="lb">Warna aksen</span><div class="swatches">${Object.entries(ACC).map(([k, a]) => `<button class="swatch ${S.accent === k ? 'on' : ''}" data-act="accent" data-v="${k}" style="background:${a[0]}" title="${a[2]}" aria-label="${a[2]}"></button>`).join('')}</div></div>
    <div class="prow"><span class="lb">Ukuran kartu<small>Berapa banyak judul per baris</small></span>${seg('density', [['s', 'Kecil'], ['m', 'Sedang'], ['l', 'Besar']])}</div></section>
  <section class="panel"><h2>API</h2><p>Lembar membaca komik dan novel dari API Komik &amp; Novel milikmu (komik: Komikindo, Komiku, Komiku Asia, MGKomik, Shinigami; novel: Sakuranovel).</p>
    <div class="prow"><label for="baseIn" class="lb">Alamat API<small>Kosong = lewat proxy aman di domain ini (API key disimpan di server). Lokal biasanya <code>http://localhost:3000</code></small></label><div style="display:flex;gap:8px;flex:1;min-width:260px"><input class="txt" id="baseIn" value="${esc(S.api)}" placeholder="(domain yang sama)" spellcheck="false"><button class="btn" data-act="saveapi">Simpan</button></div></div>
    <div class="prow"><span class="lb">Gambar lewat proxy API<small>Disarankan. Dipakai buat melewati anti-hotlink situs sumber</small></span>${toggle('net.imgProxy')}</div>
    <div class="prow"><span class="lb">Tes koneksi<small>Memanggil /api/sites dan /api/novels</small></span><div class="acts" style="margin:0"><button class="btn" data-act="testapi">${ico('refresh', 16)} Tes sekarang</button><a class="btn" href="#/diag">Diagnosa</a></div></div><div class="status" id="apistatus"></div></section>
  <section class="panel"><h2>Batas request</h2><p>API kamu membatasi request per menit per IP. Lembar punya antrian sendiri supaya tidak kena blokir.</p>
    <div class="prow"><span class="lb">Batas per menit<small>Bawaan API: 120 (RATE_LIMIT di .env). Disarankan sedikit di bawahnya</small></span><div style="display:flex;gap:10px;align-items:center">${range('net.limit', 10, 120, 1)}<b id="limOut" style="min-width:30px">${S.net.limit}</b></div></div>
    <div class="prow" style="display:block"><span class="lb">Pemakaian sekarang</span><div class="meter" id="meter"><b></b></div><div class="status" id="meterTxt"></div></div>
    <div class="prow" style="display:block"><span class="lb">Apa maksudnya?</span><p style="margin:6px 0 0;color:var(--muted);font-size:14px">Kalau kebanyakan request dalam satu menit, API membalas error 429 sampai jendela waktunya lewat. Satu halaman biasanya cuma 1–4 request. Gambar chapter lewat <code>/api/image</code> tidak dihitung. Hasil pencarian dan detail disimpan sementara oleh API (TTL + stale-while-revalidate), jadi membuka halaman yang sama berulang tidak memakan kuota. Kalau satu sumber komik sedang bermasalah, API otomatis mencoba sumber lain.</p></div></section>
  <section class="panel"><h2>Pembaca komik</h2><p>Bawaan untuk semua chapter, bisa diubah juga pas lagi baca.</p>
    <div class="prow"><span class="lb">Mode baca</span>${seg('rd.mode', [['scroll', 'Webtoon'], ['rtl', 'Manga ←'], ['ltr', 'Halaman →']])}</div>
    <div class="prow"><span class="lb">Lebar gambar</span>${seg('rd.width', [['s', 'Sempit'], ['m', 'Sedang'], ['l', 'Lebar'], ['f', 'Penuh']])}</div>
    <div class="prow"><span class="lb">Jarak antar halaman</span>${seg('rd.gap', [['0', 'Rapat'], ['s', 'Tipis'], ['m', 'Lega']])}</div>
    <div class="prow"><span class="lb">Latar</span>${seg('rd.bg', [['black', 'Hitam'], ['gray', 'Abu'], ['theme', 'Ikut tema']])}</div>
    <div class="prow"><span class="lb">Kecerahan</span>${range('rd.bright', 40, 120, 5)}</div>
    <div class="prow"><span class="lb">Kecepatan gulir otomatis</span>${range('rd.speed', 1, 10, 1)}</div>
    <div class="prow"><span class="lb">Sembunyikan bilah saat menggulir</span>${toggle('rd.autoHide')}</div>
    <div class="prow"><span class="lb">Muat chapter berikutnya duluan<small>Lebih mulus, tapi pakai 1 request tambahan</small></span>${toggle('rd.prefetch')}</div></section>
  <section class="panel"><h2>Pembaca novel</h2><p>Atur tipografi dan latar biar teks chapter terasa enak dibaca lama.</p>
    <div class="prow"><span class="lb">Jenis huruf</span>${seg('nrd.font', [['serif', 'Serif'], ['sans', 'Sans']])}</div>
    <div class="prow"><span class="lb">Ukuran huruf</span><div style="display:flex;gap:10px;align-items:center">${range('nrd.size', 16, 24, 1)}<b id="nvsizeOut" style="min-width:30px">${S.nrd.size}</b></div></div>
    <div class="prow"><span class="lb">Tinggi baris</span>${range('nrd.lh', 1.4, 2.2, 0.05)}</div>
    <div class="prow"><span class="lb">Jarak antar paragraf</span>${range('nrd.gap', 0.6, 1.6, 0.1)}</div>
    <div class="prow"><span class="lb">Lebar kolom</span>${seg('nrd.width', [['s', 'Sempit'], ['m', 'Sedang'], ['l', 'Lebar'], ['f', 'Penuh']])}</div>
    <div class="prow"><span class="lb">Latar baca</span>${seg('nrd.paper', [['white', 'Putih'], ['sepia', 'Sepia'], ['gray', 'Abu'], ['black', 'Gelap']])}</div>
    <div class="prow"><span class="lb">Rata teks</span>${seg('nrd.align', [['left', 'Kiri'], ['justify', 'Rata kanan-kiri']])}</div></section>
  <section class="panel"><h2>Target baca</h2><p>Pasang target kecil yang realistis. Progres dan streak bisa dilihat di <a href="#/library/stats">Pustaka → Statistik</a>.</p>
    <div class="prow"><span class="lb">Chapter per hari<small>Dihitung saat chapter ditandai selesai</small></span><div style="display:flex;gap:10px;align-items:center">${range('goal', 1, 20, 1)}<b id="goalOut" style="min-width:30px">${S.goal}</b></div></div></section>
  <section class="panel"><h2>Data</h2><p>Cadangkan atau pindahkan pustaka dan setelan ke perangkat lain.</p>
    <div class="acts" style="margin:0"><button class="btn" data-act="export">Ekspor cadangan</button><label class="btn" style="cursor:pointer">Impor cadangan<input type="file" id="impfile" accept="application/json" hidden></label><button class="btn" data-act="clear-hist">Hapus riwayat</button><button class="btn" data-act="clear-all">Hapus semua data</button></div></section>
  <section class="panel"><h2>Pintasan keyboard</h2><p>Berlaku pas lagi baca.</p><div class="kbd"><span><kbd>N</kbd> / <kbd>P</kbd> chapter berikutnya / sebelumnya</span><span><kbd>←</kbd> <kbd>→</kbd> pindah halaman</span><span><kbd>J</kbd> / <kbd>K</kbd> gulir turun / naik</span><span><kbd>A</kbd> gulir otomatis</span><span><kbd>B</kbd> penanda</span><span><kbd>C</kbd> daftar chapter</span><span><kbd>S</kbd> setelan baca</span><span><kbd>F</kbd> layar penuh</span><span><kbd>Esc</kbd> kembali</span><span><kbd>/</kbd> fokus ke pencarian</span></div></section></div>`);
  updateMeter(); meterTimer = setInterval(updateMeter, 1000);
}
async function testApi() {
  const st = $('#apistatus'); st.className = 'status'; st.textContent = 'Lagi ngetes…';
  const t = performance.now();
  const [sites, novels] = await Promise.allSettled([api.sites(), nApi.list({ limit: 1, sort: 'popular' })]);
  const ms = Math.round(performance.now() - t);
  const ready = sites.status === 'fulfilled' ? (sites.value || []).filter(x => x.status === 'ready') : [];
  const novelTotal = novels.status === 'fulfilled' ? (novels.value.pagination && novels.value.pagination.total) : null;
  const ok = ready.length || novels.status === 'fulfilled';
  const bits = [];
  if (sites.status === 'fulfilled') bits.push(`komik: ${ready.map(x => x.id).join(', ') || 'tidak ada'}`);
  if (novels.status === 'fulfilled') bits.push(`novel: ${novelTotal == null ? 'siap' : novelTotal + ' judul'}`);
  st.className = 'status ' + (ok ? 'ok' : 'err');
  st.textContent = (ok ? '✓' : '✗') + ` Nyambung ke ${base() || 'domain yang sama'} (${ms} ms) · ` + (bits.join(' · ') || (sites.reason && sites.reason.message) || 'gagal');
}

/* ============================================================
   Diagnosa (#/diag)
   Halaman kecil buat melihat antrian request dan waktu tiap endpoint.
   ============================================================ */
async function diagFetch(path) {
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), 15000);
  const t0 = performance.now();
  try {
    const r = await fetch(proxyUrl(path), { cache: 'no-store', signal: ctl.signal });
    const text = await r.text();
    let j = null;
    try { j = JSON.parse(text); } catch (_) { /* bukan JSON */ }
    return {
      ms: Math.round(performance.now() - t0), status: r.status, bytes: text.length,
      json: Boolean(j && typeof j === 'object' && 'success' in j),
      code: j && j.code, error: j && j.error, data: j && j.data,
    };
  } catch (e) {
    return { ms: Math.round(performance.now() - t0), error: e && e.name === 'AbortError' ? 'timeout 15 dtk' : String(e && e.message) };
  } finally { clearTimeout(to); }
}
const diagLine = (name, r) => r.error
  ? `${name}\n  GAGAL setelah ${r.ms} ms · ${r.error}`
  : `${name}\n  HTTP ${r.status} · ${r.ms} ms · ${r.bytes} byte · JSON ${r.json ? 'ya' : 'TIDAK'}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;
async function viewDiag() {
  navToken++;
  setApp(`<div class="page-h"><div><h1>Diagnosa</h1><p class="sub">Cek antrian request dan waktu tiap endpoint.</p></div></div>
    <div class="set"><section class="panel"><h2>Hasil</h2><p>Halaman ini memanggil API langsung (tanpa antrian) lalu lewat antrian aplikasi.</p>
    <pre id="diagOut" style="white-space:pre-wrap;word-break:break-word;font:13px/1.65 ui-monospace,SFMono-Regular,Menlo,monospace;margin:0">Menjalankan…</pre>
    <div class="acts" style="margin-top:14px"><button class="btn" data-act="diagrun">Jalankan ulang</button><a class="btn" href="#/settings">Ke Setelan</a></div></section></div>`);
  await runDiag();
}
async function runDiag() {
  const el = $('#diagOut'); if (!el) return;
  const lines = [];
  const sw = ('serviceWorker' in navigator && navigator.serviceWorker.controller) ? 'aktif' : 'tidak aktif';
  const cool = Math.max(0, cooldownUntil - Date.now());
  lines.push(`alamat API   : ${base() || '(domain sendiri, lewat proxy)'}`);
  lines.push(`batas/menit  : ${limitN()} · terpakai ${winUsed()} · cooldown ${cool ? Math.round(cool / 1000) + ' dtk' : '-'}`);
  lines.push(`service work : ${sw} · online ${navigator.onLine ? 'ya' : 'tidak'}`);
  el.textContent = lines.join('\n') + '\n\nMengukur…';

  const cache = await diagFetch('/cache');
  lines.push('');
  if (cache.error) {
    lines.push(`[langsung] cache (/cache)\n  GAGAL setelah ${cache.ms} ms · ${cache.error}`);
  } else if (cache.json && cache.data) {
    const fmt = (name, s) => {
      if (!s) return `  ${name.padEnd(5)}: -`;
      const hr = s.hitRate == null ? '' : ` · hit ${Math.round(s.hitRate * 100)}%`;
      return `  ${name.padEnd(5)}: ${s.size}/${s.max || '?'} entri · hit ${s.hits} · stale ${s.staleHits || 0} · miss ${s.misses}${hr}`;
    };
    lines.push('[langsung] cache (/cache)');
    lines.push(fmt('http', cache.data.http));
    lines.push(fmt('komik', cache.data.comics));
    lines.push(fmt('novel', cache.data.novel));
  } else {
    lines.push(`[langsung] cache (/cache)\n  HTTP ${cache.status} · JSON ${cache.json ? 'ya' : 'TIDAK'}${cache.code ? ' · ' + cache.code : ''}`);
  }
  el.textContent = lines.join('\n');

  const endpoints = [
    ['/sites', 'sites'],
    ['/search?q=solo&type=all&limit=1', 'advanced search'],
    ['/novels?limit=1&sort=popular', 'novels list'],
    ['/novels/release-that-witch', 'novel detail'],
    ['/novels/release-that-witch/chapters?page=1&limit=50&order=desc', 'novel chapters'],
  ];

  for (const [path, label] of endpoints) {
    const direct = await diagFetch(path);
    lines.push('');
    lines.push(diagLine(`[langsung] ${label} (${path})`, direct));

    const t0 = performance.now();
    const usedBefore = winUsed();
    const cap = limitN();
    let viaApp;
    try {
      viaApp = await Promise.race([
        get(path, 0).then(() => ({ ms: Math.round(performance.now() - t0), status: 200, ok: true })),
        new Promise(resolve => setTimeout(
          () => resolve({ ms: Math.round(performance.now() - t0), error: 'tidak selesai dalam 20 dtk' }),
          20000,
        )),
      ]);
    } catch (e) {
      viaApp = { ms: Math.round(performance.now() - t0), error: (e && e.message) || 'gagal' };
    }
    const queueNote = usedBefore >= cap ? 'antrian penuh' : `antrian ${usedBefore}/${cap}`;
    lines.push(`[aplikasi] ${label} · ${queueNote}`);
    lines.push(viaApp.error
      ? `  GAGAL setelah ${viaApp.ms} ms · ${viaApp.error}`
      : `  selesai ${viaApp.ms} ms`);
    el.textContent = lines.join('\n');
  }

  // Resource yang lambat, kalau ada.
  try {
    const slow = performance.getEntriesByType('resource')
      .filter(e => /\/api\//.test(e.name) && e.duration > 2000)
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 5);
    lines.push('');
    lines.push(slow.length
      ? 'Request /api yang lambat:\n' + slow.map(e => `  ${Math.round(e.duration)} ms · ${e.name.replace(location.origin, '')}`).join('\n')
      : 'Tidak ada request /api yang lebih dari 2 detik.');
  } catch (_) { /* ignore */ }
  el.textContent = lines.join('\n');
}

/* ============================================================
   Pembaca
   ============================================================ */
const R = { on: false };
let rafAuto = 0, io = null, sheetOpen = false;
// Elemen pemicu sheet, supaya fokus bisa dikembalikan saat sheet ditutup.
let sheetTrigger = null;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function stopReader() {
  if (R.on) { saveProgress(true); saveLNow(); }
  R.on = false; R.auto = false;
  cancelAnimationFrame(rafAuto);
  if (io) { io.disconnect(); io = null; }
  document.removeEventListener('keydown', onKey);
  sheetOpen = false;
  sheetTrigger = null;
  setSheetBackgroundInert(false);
}
const readerSkeleton = () => `<div class="rd" data-bg="${S.rd.bg}"><div class="rd-top"><a class="ib" href="#/home" aria-label="Kembali">${ico('left')}</a><div class="rd-ttl"><b>Memuat…</b></div></div><div class="rd-view" style="display:grid;place-items:center"><div class="sk" style="width:min(520px,90%);height:60vh"></div></div></div>`;
async function viewRead(slug, chapterId, q) {
  const my = ++navToken;
  document.body.classList.add('reading');
  const el = $('#reader');
  el.innerHTML = readerSkeleton();
  const [pr, dr] = await Promise.allSettled([api.pages(chapterId, slug), api.comic(slug)]);
  if (my !== navToken) return;
  if (pr.status === 'rejected') {
    el.innerHTML = `<div class="rd" data-bg="theme"><div class="rd-top"><a class="ib" href="${hrefTitle(slug)}" aria-label="Kembali">${ico('left')}</a><div class="rd-ttl"><b>Gagal memuat chapter</b></div></div><div class="rd-view" style="display:grid;place-items:center;padding:20px"><div style="max-width:560px">${errorBlock(pr.reason)}</div></div></div>`;
    return;
  }
  const pg = pr.value;
  const det = dr.status === 'fulfilled' ? dr.value : null;
  const asc = det ? ascChapters(det.chapters) : [];
  const idx = asc.findIndex(c => c.id === chapterId);
  const hh = L.hist[slug];
  Object.assign(R, {
    on: true, slug, chapterId, pg, det, asc, idx,
    imgs: pg.imgs, alt: pg.alt,
    next: idx >= 0 && idx < asc.length - 1 ? asc[idx + 1].id : '',
    prev: idx > 0 ? asc[idx - 1].id : '',
    chTitle: (idx >= 0 && asc[idx].title) || pg.title || 'Chapter',
    item: det ? { slug, title: det.title, image: det.image } : (hh && hh.item) || { slug, title: slug, image: '' },
    page: 0, progress: 0, auto: false, prefetched: false, lastSave: 0
  });
  let resumeP = parseFloat(q.get('p')), resumePg = parseInt(q.get('pg'), 10);
  if (isNaN(resumeP) && hh && hh.chapterId === chapterId && hh.progress < 0.97) { resumeP = hh.progress; resumePg = hh.page; }
  R.resume = { p: isNaN(resumeP) ? 0 : resumeP, pg: isNaN(resumePg) ? 0 : resumePg };
  renderReader();
  saveProgress(true);
  document.addEventListener('keydown', onKey);
}
const isBm = () => L.marks.some(m => m.id === R.slug + '|' + R.chapterId);
function renderReader() {
  $('#reader').innerHTML = `<div class="rd" data-bg="${S.rd.bg}" data-w="${S.rd.width}" data-gap="${S.rd.gap}">
    <div class="rd-line" id="rdLine"></div>
    <div class="rd-top"><a class="ib" href="${hrefTitle(R.slug)}" aria-label="Kembali ke detail">${ico('left')}</a>
      <div class="rd-ttl"><b>${esc(R.item.title)}</b><span>${esc(R.chTitle)}</span></div>
      <button class="ib ${isBm() ? 'on' : ''}" id="bmBtn" data-act="bm" aria-label="Penanda">${ico('bookmark')}</button>
      <button class="ib" data-act="chsheet" aria-label="Daftar chapter">${ico('list')}</button>
      <button class="ib" data-act="rdsheet" aria-label="Setelan baca">${ico('sliders')}</button></div>
    <div class="rd-view" id="rdv" tabindex="0"></div>
    <div class="rd-bot"><button class="ib" data-act="prevch" ${R.prev ? '' : 'disabled'} aria-label="Sebelumnya">${ico('left')}</button>
      <div class="rd-prog"><input type="range" id="rdSlider" min="0" max="1000" value="0" aria-label="Posisi baca"><span id="rdLabel"></span></div>
      <button class="ib" data-act="nextch" ${R.next ? '' : 'disabled'} aria-label="Berikutnya">${ico('right')}</button></div>
    <div class="sheet" id="sheet" hidden></div></div>`;
  applyReaderPrefs();
  renderBody();
  $('#rdSlider').addEventListener('input', onSlider);
  $('#rdv').focus({ preventScroll: true });
}
function applyReaderPrefs(p) {
  const rd = $('.rd'); if (!rd) return;
  rd.dataset.bg = S.rd.bg; rd.dataset.w = S.rd.width; rd.dataset.gap = S.rd.gap;
  rd.style.setProperty('--rb', S.rd.bright / 100);
  if (p === 'rd.mode') renderBody(true);
}
function renderBody(keepPos) {
  const v = $('#rdv'); if (!v) return;
  if (io) { io.disconnect(); io = null; }
  R.auto = false; cancelAnimationFrame(rafAuto);
  const rd = $('.rd');
  const startPage = keepPos ? R.page : R.resume.pg;
  const startP = keepPos ? R.progress : R.resume.p;
  v.onscroll = null; v.onclick = null;
  if (S.rd.mode === 'scroll') {
    const imgs = R.imgs;
    v.innerHTML = `<div class="strip">${imgs.map((u, i) => `<img class="pg" data-i="${i}" src="${esc(u)}" data-alt="${esc((R.alt && R.alt[i]) || '')}" alt="Halaman ${i + 1}" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer">`).join('')}</div>${endCard()}`;
    v.addEventListener('load', imgEvt, true); v.addEventListener('error', imgEvt, true);
    v.onscroll = onScroll; v.onclick = onTap;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { R.page = +e.target.dataset.i; updateLabel(); } }, { root: v, rootMargin: '-45% 0px -54% 0px' });
      $$('.pg', v).forEach(im => io.observe(im));
    }
    if (startPage > 0 || startP > 0) requestAnimationFrame(() => { const t = $(`.pg[data-i="${Math.min(startPage, imgs.length - 1)}"]`, v); if (t && startPage > 0) t.scrollIntoView(); else v.scrollTop = startP * (v.scrollHeight - v.clientHeight); onScroll(); });
  } else {
    const rtl = S.rd.mode === 'rtl';
    v.innerHTML = `<div class="pager"><img id="pimg" alt="" referrerpolicy="no-referrer"><div class="zone zl" data-act="${rtl ? 'pgnext' : 'pgprev'}"></div><div class="zone zr" data-act="${rtl ? 'pgprev' : 'pgnext'}"></div></div>`;
    v.onclick = e => { if (!e.target.closest('.zone')) toggleBars(); };
    showPage(Math.min(Math.max(startPage, 0), R.imgs.length - 1));
  }
  rd.classList.remove('hide');
  updateLabel();
}
function imgEvt(e) {
  const t = e.target;
  if (!t.classList || !t.classList.contains('pg')) return;
  if (e.type === 'load') { t.classList.add('ok'); return; }
  // gagal: coba sekali lewat jalur lain (proxy <-> URL asli), baru tandai error
  if (t.dataset.alt && !t.dataset.fb) { t.dataset.fb = '1'; t.src = t.dataset.alt; return; }
  t.classList.add('err'); t.alt = 'Halaman ' + (+t.dataset.i + 1) + ' gagal dimuat. Ketuk buat coba lagi';
}
function endCard() {
  return `<div class="endcard"><div class="big">${R.next ? 'Chapter kelar!' : 'Udah paling baru'}</div><h3>${esc(R.chTitle)}</h3><p>${R.next ? 'Lanjut ke chapter berikutnya, atau balik ke daftar dulu.' : 'Belum ada chapter lanjutan. Cek lagi nanti ya.'}</p><div class="acts">${R.next ? `<button class="btn pri" data-act="nextch">Lanjut ${ico('right', 18)}</button>` : ''}<a class="btn" href="${hrefTitle(R.slug)}">Daftar chapter</a></div></div>`;
}
function showPage(i) {
  const imgs = R.imgs; i = Math.max(0, Math.min(i, imgs.length - 1));
  R.page = i; R.progress = imgs.length > 1 ? i / (imgs.length - 1) : 1;
  const im = $('#pimg');
  if (im) {
    im.dataset.fb = '';
    im.onerror = () => { const a = R.alt && R.alt[i]; if (a && !im.dataset.fb) { im.dataset.fb = '1'; im.src = a; } };
    im.src = imgs[i];
  }
  [i + 1, i + 2].forEach(j => { if (imgs[j]) { const p = new Image(); p.referrerPolicy = 'no-referrer'; p.src = imgs[j]; } });
  updateLabel(); afterProgress();
}
function pageStep(d) {
  const n = R.imgs.length, t = R.page + d;
  if (t < 0) return R.prev ? goChapter(R.prev) : toast('Ini halaman pertama');
  if (t >= n) { markRead(R.slug, R.chapterId); return R.next ? goChapter(R.next) : toast('Udah sampai chapter terbaru'); }
  showPage(t);
}
function onSlider(e) {
  const v = $('#rdv'); const val = +e.target.value;
  if (S.rd.mode !== 'scroll') showPage(Math.round(val / 1000 * (R.imgs.length - 1)));
  else v.scrollTop = val / 1000 * (v.scrollHeight - v.clientHeight);
}
let lastTop = 0, ticking = false;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const v = $('#rdv'); if (!v) return;
    const max = v.scrollHeight - v.clientHeight;
    R.progress = max > 0 ? Math.min(1, v.scrollTop / max) : 1;
    const d = v.scrollTop - lastTop; lastTop = v.scrollTop;
    const rd = $('.rd');
    if (rd && S.rd.autoHide) { if (d > 14 && v.scrollTop > 120) rd.classList.add('hide'); else if (d < -14 || max - v.scrollTop < 200) rd.classList.remove('hide'); }
    updateLabel(); afterProgress();
  });
}
function afterProgress() {
  const s = $('#rdSlider');
  if (s && document.activeElement !== s) s.value = Math.round(R.progress * 1000);
  if (R.progress > 0.88) markRead(R.slug, R.chapterId);
  if (R.progress > 0.6 && !R.prefetched && S.rd.prefetch && R.next && winUsed() < limitN() - 20) {
    R.prefetched = true;
    api.pages(R.next, R.slug).then(c => c.imgs.slice(0, 3).forEach(u => { const p = new Image(); p.referrerPolicy = 'no-referrer'; p.src = u; })).catch(() => {});
  }
  if (Date.now() - R.lastSave > 1500) saveProgress();
}
function updateLabel() {
  const l = $('#rdLabel'); if (!l) return;
  l.textContent = `Hal. ${R.page + 1}/${R.imgs.length}`;
  const ln = $('#rdLine'); if (ln) ln.style.width = (R.progress * 100) + '%';
}
function saveProgress(force) {
  if (!R.on) return;
  R.lastSave = Date.now();
  L.hist[R.slug] = { item: R.item, chapterId: R.chapterId, chapterTitle: R.chTitle, ts: Date.now(), progress: R.progress, page: R.page };
  if (force) saveLNow(); else saveL();
}
function toggleBars() { const rd = $('.rd'); if (rd) rd.classList.toggle('hide'); }
function onTap(e) { if (e.target.closest('a,button,.endcard')) return; toggleBars(); }
function goChapter(id) {
  if (!id) return;
  markRead(R.slug, R.chapterId);
  location.replace(hrefRead(R.slug, id));
}
function leave() { location.hash = hrefTitle(R.slug).slice(1); }
function toggleBookmark() {
  const id = R.slug + '|' + R.chapterId;
  const i = L.marks.findIndex(m => m.id === id);
  if (i >= 0) { L.marks.splice(i, 1); toast('Penanda dihapus'); }
  else { L.marks.push({ id, slug: R.slug, title: R.item.title, image: R.item.image, chapterId: R.chapterId, chapterTitle: R.chTitle, progress: R.progress, page: R.page, ts: Date.now() }); toast('Penanda disimpan'); }
  saveLNow();
  const b = $('#bmBtn'); if (b) b.classList.toggle('on', isBm());
}
function toggleAuto() {
  if (S.rd.mode !== 'scroll') return toast('Gulir otomatis cuma buat mode Webtoon');
  R.auto = !R.auto;
  const rd = $('.rd'); if (R.auto && rd) rd.classList.add('hide');
  toast(R.auto ? 'Gulir otomatis nyala' : 'Gulir otomatis berhenti');
  if (!R.auto) return cancelAnimationFrame(rafAuto);
  const v = $('#rdv'); let last = performance.now(), acc = 0;
  const stop = () => { R.auto = false; };
  v.addEventListener('wheel', stop, { once: true, passive: true });
  v.addEventListener('touchstart', stop, { once: true, passive: true });
  const step = t => {
    if (!R.auto) return;
    acc += S.rd.speed * 40 * (t - last) / 1000; last = t;
    const px = Math.floor(acc);
    if (px >= 1) { v.scrollTop += px; acc -= px; }
    if (v.scrollTop + v.clientHeight >= v.scrollHeight - 2) { R.auto = false; return; }
    rafAuto = requestAnimationFrame(step);
  };
  rafAuto = requestAnimationFrame(step);
}
function sheetFocusables(sh) {
  return Array.from(sh.querySelectorAll(FOCUSABLE))
    .filter(el => !el.disabled && el.getClientRects().length > 0);
}
function setSheetBackgroundInert(on) {
  document.querySelectorAll('.rd > .rd-top, .rd > .rd-view, .rd > .rd-bot, .rd > .rd-line').forEach(el => {
    if (on) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  });
}
function prepareSheet(sh, trigger) {
  sheetTrigger = trigger || document.activeElement;
  sh.hidden = false;
  sh.setAttribute('role', 'dialog');
  sh.setAttribute('aria-modal', 'true');
  const title = sh.querySelector('.sheet-h h3');
  if (title) {
    title.id = 'sheet-title';
    sh.setAttribute('aria-labelledby', title.id);
  }
  setSheetBackgroundInert(true);
  const close = sh.querySelector('[data-act="closesheet"]');
  const target = close || sheetFocusables(sh)[0] || sh;
  target.focus({ preventScroll: true });
}
function trapSheetFocus(e) {
  if (!sheetOpen || e.key !== 'Tab') return;
  const sh = $('#sheet');
  if (!sh || sh.hidden) return;
  const items = sheetFocusables(sh);
  if (!items.length) { e.preventDefault(); return; }
  const first = items[0], last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey) {
    if (active === first || !sh.contains(active)) { e.preventDefault(); last.focus({ preventScroll: true }); }
  } else if (active === last || !sh.contains(active)) {
    e.preventDefault(); first.focus({ preventScroll: true });
  }
}
document.addEventListener('keydown', trapSheetFocus);
// Jaga fokus tetap di dalam sheet walaupun ada yang mencoba memindahkannya.
document.addEventListener('focusin', e => {
  if (!sheetOpen) return;
  const sh = $('#sheet');
  if (sh && !sh.hidden && !sh.contains(e.target)) {
    const f = sheetFocusables(sh)[0];
    if (f) f.focus({ preventScroll: true });
  }
});
function openSheet(type, trigger) {
  const sh = $('#sheet'); if (!sh) return;
  sheetOpen = true;
  if (type === 'chapters') {
    const read = L.read[R.slug] || {};
    const list = R.asc.slice().reverse();
    sh.innerHTML = `<div class="sheet-in"><div class="sheet-h"><h3>Daftar chapter</h3><button class="iconbtn" data-act="closesheet" aria-label="Tutup">${ico('x', 18)}</button></div>
      ${list.length ? `<div class="chlist">${list.map(c => `<a class="chrow ${read[c.id] ? 'read' : ''} ${c.id === R.chapterId ? 'cur' : ''}" href="${hrefRead(R.slug, c.id)}" ${c.id === R.chapterId ? 'id="curch"' : ''}><span class="n">${esc(c.title)}</span><span class="ck">${ico('check', 16)}</span></a>`).join('')}</div>` : '<p class="muted">Daftar chapter nggak tersedia buat judul ini.</p>'}</div>`;
    prepareSheet(sh, trigger);
    const c = $('#curch'); if (c) c.scrollIntoView({ block: 'center' });
  } else {
    sh.innerHTML = `<div class="sheet-in"><div class="sheet-h"><h3>Setelan baca</h3><button class="iconbtn" data-act="closesheet" aria-label="Tutup">${ico('x', 18)}</button></div>
      <div class="prow"><span class="lb">Mode</span>${seg('rd.mode', [['scroll', 'Webtoon'], ['rtl', 'Manga ←'], ['ltr', 'Halaman →']])}</div>
      <div class="prow"><span class="lb">Lebar</span>${seg('rd.width', [['s', 'Sempit'], ['m', 'Sedang'], ['l', 'Lebar'], ['f', 'Penuh']])}</div>
      <div class="prow"><span class="lb">Jarak</span>${seg('rd.gap', [['0', 'Rapat'], ['s', 'Tipis'], ['m', 'Lega']])}</div>
      <div class="prow"><span class="lb">Latar</span>${seg('rd.bg', [['black', 'Hitam'], ['gray', 'Abu'], ['theme', 'Tema']])}</div>
      <div class="prow"><span class="lb">Kecerahan</span>${range('rd.bright', 40, 120, 5)}</div>
      <div class="prow"><span class="lb">Gulir otomatis</span><div style="display:flex;gap:10px;align-items:center">${range('rd.speed', 1, 10, 1)}<button class="btn sm" data-act="auto">${ico('play', 14)} Mulai</button></div></div>
      <div class="prow"><span class="lb">Sembunyikan bilah saat menggulir</span>${toggle('rd.autoHide')}</div></div>`;
    prepareSheet(sh, trigger);
  }
}
function closeSheet() {
  const sh = $('#sheet'); if (!sh) return;
  sh.hidden = true;
  sheetOpen = false;
  setSheetBackgroundInert(false);
  const trigger = sheetTrigger;
  sheetTrigger = null;
  if (trigger && document.contains(trigger) && typeof trigger.focus === 'function') {
    trigger.focus({ preventScroll: true });
    return;
  }
  const v = $('#rdv') || $('#nrv'); if (v) v.focus({ preventScroll: true });
}
function onKey(e) {
  if (!R.on || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key, v = $('#rdv');
  const paged = S.rd.mode !== 'scroll';
  if (k === 'Escape') {
    e.preventDefault();
    if (sheetOpen) closeSheet(); else leave();
    return;
  }
  if (e.target.matches('input,textarea,select')) return;
  if (sheetOpen) return;
  if (k === 'n' || k === 'N') goChapter(R.next);
  else if (k === 'p' || k === 'P') goChapter(R.prev);
  else if (k === 'b' || k === 'B') toggleBookmark();
  else if (k === 'c' || k === 'C') openSheet('chapters', $('[data-act="chsheet"]'));
  else if (k === 's' || k === 'S') openSheet('settings', $('[data-act="rdsheet"]'));
  else if (k === 'a' || k === 'A') toggleAuto();
  else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }
  else if (paged && (k === 'ArrowRight' || k === 'ArrowLeft' || k === ' ')) { e.preventDefault(); const rtl = S.rd.mode === 'rtl'; pageStep(k === ' ' ? 1 : (k === 'ArrowRight') === !rtl ? 1 : -1); }
  else if (k === 'j' || k === 'J') v.scrollBy({ top: v.clientHeight * 0.8, behavior: 'smooth' });
  else if (k === 'k' || k === 'K') v.scrollBy({ top: -v.clientHeight * 0.8, behavior: 'smooth' });
}

/* ============================================================
   Pembaca novel
   ============================================================ */
let NR = { on: false };
const NV_W = { s: '560px', m: '680px', l: '820px', f: '100%' };
function stopNovelReader() {
  if (NR.on) { saveNovelProgress(); saveLNow(); }
  NR.on = false;
  document.removeEventListener('keydown', onNovelKey);
  sheetOpen = false;
  sheetTrigger = null;
  setSheetBackgroundInert(false);
}
async function findNovelNeighbors(slug, ch) {
  if (!slug) return { prev: null, next: null, list: [] };
  // Chapter bisa berada di ujung halaman, jadi tetangganya kadang ada di halaman sebelah.
  // Halaman lain baru diambil kalau memang diperlukan, supaya request tetap hemat.
  const map = new Map();
  const add = items => items.forEach(x => map.set(String(x.id), x));
  const fetchPage = async (page, order = 'asc') => {
    try { add((await nApi.chapters(slug, { page, limit: 100, order })).items); return true; }
    catch (e) { return false; }
  };
  const sorted = () => Array.from(map.values()).sort((a, b) => {
    const da = a.date ? new Date(a.date).getTime() : 0;
    const db = b.date ? new Date(b.date).getTime() : 0;
    return da === db ? Number(a.id) - Number(b.id) : da - db;
  });
  const pageOf = ch.number ? Math.max(1, Math.ceil(ch.number / 100)) : 1;
  await fetchPage(pageOf);
  let list = sorted();
  let i = list.findIndex(x => String(x.id) === String(ch.id));
  if (i < 0) {
    await fetchPage(1, 'asc');
    await fetchPage(1, 'desc');
    list = sorted();
    i = list.findIndex(x => String(x.id) === String(ch.id));
  }
  if (i < 0) return { prev: null, next: null, list: [] };
  if (i === 0) {
    await fetchPage(pageOf - 1);
    list = sorted();
    i = list.findIndex(x => String(x.id) === String(ch.id));
  }
  if (i === list.length - 1) {
    await fetchPage(pageOf + 1);
    list = sorted();
    i = list.findIndex(x => String(x.id) === String(ch.id));
  }
  return { prev: list[i - 1] || null, next: list[i + 1] || null, list };
}
async function viewNovelRead(rawSlug, chapterId, q) {
  const my = ++navToken;
  document.body.classList.add('reading');
  const el = $('#reader');
  el.innerHTML = `<div class="rd nrd" data-paper="sepia"><div class="rd-top"><a class="ib" href="#/novels" aria-label="Kembali">${ico('left')}</a><div class="rd-ttl"><b>Memuat chapter…</b></div></div><div class="rd-view" style="display:grid;place-items:center"><div class="sk" style="width:min(560px,88%);height:60vh"></div></div></div>`;
  const [cr, dr] = await Promise.allSettled([withDeadline(nApi.chapter(chapterId), 25000), withDeadline(nApi.detail(rawSlug), 20000)]);
  if (my !== navToken) return;
  if (cr.status === 'rejected') {
    el.innerHTML = `<div class="rd nrd" data-paper="sepia"><div class="rd-top"><a class="ib" href="#/novels" aria-label="Kembali">${ico('left')}</a><div class="rd-ttl"><b>Gagal memuat chapter</b></div></div><div class="rd-view" style="display:grid;place-items:center;padding:20px"><div style="max-width:560px">${errorBlock(cr.reason)}</div></div></div>`;
    return;
  }
  const ch = cr.value;
  const got = dr.status === 'fulfilled' ? dr.value : null;
  const slug = (ch.series && ch.series.slug) || rawSlug;
  // Detail cuma dipakai kalau memang novel yang sama; jangan sampai jumlah chapter
  // dari novel lain kepakai gara-gara slug di URL keliru.
  const det = got && (!ch.series || !ch.series.slug || got.rawSlug === ch.series.slug) ? got : null;
  const nb = await withDeadline(findNovelNeighbors(slug, ch), 20000).catch(() => ({ prev: null, next: null, list: [] }));
  if (my !== navToken) return;
  NR = {
    on: true, slug, key: nk(slug), ch, det,
    prev: nb.prev, next: nb.next, list: nb.list,
    chTitle: cleanChapterTitle(ch.title, (ch.series && ch.series.title) || (det && det.title) || slug)
  };
  renderNovelReader();
  markRead(NR.key, ch.id);
  saveNovelProgress();
  document.addEventListener('keydown', onNovelKey);
}
const novelSeriesTitle = () => (NR.ch.series && NR.ch.series.title) || (NR.det && NR.det.title) || NR.slug;
const isNovelBm = () => NR.on && L.marks.some(m => m.id === NR.key + '|' + NR.ch.id);
function renderNovelReader() {
  const ch = NR.ch, det = NR.det;
  const seriesTitle = novelSeriesTitle();
  const label = cleanChapterTitle(ch.title, seriesTitle);
  const kicker = `Sakuranovel${ch.number ? ' · Chapter ' + ch.number : ''}`;
  const readUrl = ch.readAt || ch.url;
  const full = ch.paragraphs && ch.paragraphs.length > 0 && !ch.contentPartial;
  const paras = full
    ? ch.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')
    : ch.excerpt
      ? ch.excerpt.split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join('')
      : '<p class="nv-lead">Teks chapter ini belum tersedia dari sumber. Kamu tetap bisa membukanya lewat tombol di bawah.</p>';
  const metaBits = [
    seriesTitle,
    ch.date ? shortDate(ch.date) : '',
    full && ch.wordCount ? Number(ch.wordCount).toLocaleString('id-ID') + ' kata' : '',
    full && ch.readingMinutes ? ch.readingMinutes + ' menit baca' : (full ? '' : 'Cuplikan')
  ].filter(Boolean);
  $('#reader').innerHTML = `<div class="rd nrd" id="nrd" data-paper="${S.nrd.paper}">
    <div class="rd-line"></div>
    <div class="rd-top"><a class="ib" href="${hrefTitle(NR.key)}" aria-label="Kembali ke detail">${ico('left')}</a>
      <div class="rd-ttl"><b>${esc(seriesTitle)}</b><span>${esc(label)}</span></div>
      ${readUrl ? `<a class="ib" href="${esc(readUrl)}" target="_blank" rel="noopener" aria-label="Buka di sumber" title="Buka di sumber">${ico('link')}</a>` : ''}
      <button class="ib ${isNovelBm() ? 'on' : ''}" id="nbmBtn" data-act="nbm" aria-label="Penanda">${ico('bookmark')}</button>
      <button class="ib" data-act="ntoc" aria-label="Daftar chapter">${ico('list')}</button>
      <button class="ib" data-act="nsettings" aria-label="Setelan baca">${ico('sliders')}</button></div>
    <div class="rd-view" id="nrv" tabindex="0"><article class="nv">
      <div class="nv-kick">${esc(kicker)}</div>
      <h1 class="nv-h">${esc(label)}</h1>
      <p class="nv-sub">${metaBits.map(esc).join(' · ')}</p>
      ${paras}
      ${full ? '<div class="nv-end" aria-hidden="true">• • •</div>' : ''}
      <aside class="${full ? 'nv-source' : 'nv-preview'}"><span class="k">${full ? 'Sumber teks' : 'Cuplikan singkat'}</span>
        <p>${full
          ? `Teks chapter ini diambil dari Sakuranovel${ch.contentSource === 'mgnovel' ? ' lewat mirror MGNovel' : ''}. Kalau mau baca di situs aslinya, buka sumbernya. Hak cipta teks tetap milik penulis dan penerjemahnya.`
          : 'Cuplikan ini diambil dari Sakuranovel. Teks lengkap chapter belum berhasil dimuat otomatis. Coba muat ulang dulu supaya teksnya tampil langsung di sini.'}</p>
        <div class="acts">${full
          ? (readUrl ? `<a class="btn pri" href="${esc(readUrl)}" target="_blank" rel="noopener">${ico('book', 18)} Buka di Sakuranovel</a>` : '')
          : `<button class="btn pri" data-act="nretry">${ico('refresh', 18)} Muat ulang chapter</button>${readUrl ? `<a class="btn" href="${esc(readUrl)}" target="_blank" rel="noopener">Buka sumber</a>` : ''}`}<a class="btn" href="${hrefTitle(NR.key)}">Daftar chapter</a></div>
      </aside>
      <nav class="nv-nav">
        ${NR.prev ? `<a href="${hrefRead(NR.key, NR.prev.id)}"><span>Chapter sebelumnya</span><b>${esc(cleanChapterTitle(NR.prev.title, seriesTitle))}</b></a>` : '<span></span>'}
        ${NR.next ? `<a class="next" href="${hrefRead(NR.key, NR.next.id)}"><span>Chapter berikutnya</span><b>${esc(cleanChapterTitle(NR.next.title, seriesTitle))}</b></a>` : '<span></span>'}
      </nav>
    </article></div>
    <div class="rd-bot"><button class="ib" data-act="nprev" ${NR.prev ? '' : 'disabled'} aria-label="Chapter sebelumnya">${ico('left')}</button>
      <div class="rd-prog"><span class="nrd-cnum">${esc(ch.number ? 'Chapter ' + ch.number : label)}</span><span class="muted">${det && det.chapterCount ? 'dari ' + Number(det.chapterCount).toLocaleString('id-ID') + ' chapter' : ''}</span></div>
      <button class="ib" data-act="nnext" ${NR.next ? '' : 'disabled'} aria-label="Chapter berikutnya">${ico('right')}</button></div>
    <div class="sheet" id="sheet" hidden></div></div>`;
  applyNovelPrefs();
  const v = $('#nrv');
  if (v) {
    let last = 0;
    v.onscroll = () => {
      const max = v.scrollHeight - v.clientHeight;
      const p = max > 0 ? Math.min(1, v.scrollTop / max) : 1;
      const ln = $('#nrd .rd-line'); if (ln) ln.style.width = (p * 100) + '%';
      const d = v.scrollTop - last; last = v.scrollTop;
      if (S.rd.autoHide && d > 14 && v.scrollTop > 120) $('#nrd').classList.add('hide');
      else if (!S.rd.autoHide || d < -14 || v.scrollTop < 80) $('#nrd').classList.remove('hide');
    };
    v.onscroll();
    v.focus({ preventScroll: true });
  }
}
async function reloadNovelChapter(btn) {
  if (!NR.on || !NR.ch || !btn || btn.disabled) return;
  const old = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = ico('refresh', 18) + ' Memuat ulang…';
  try {
    const raw = await withDeadline(request(`/novels/chapters/${enc(NR.ch.id)}?content=1&_r=${Date.now()}`), 25000);
    if (!NR.on) return;
    const ch = normNovelChapter(raw);
    if (!ch || !ch.id) throw new Error('Chapter tidak tersedia');
    NR.ch = ch;
    renderNovelReader();
    saveNovelProgress();
    toast(ch.paragraphs.length && !ch.contentPartial ? 'Teks lengkap berhasil dimuat' : 'Teks lengkap masih belum tersedia');
  } catch (e) {
    toast(e.message || 'Gagal memuat ulang chapter');
    if (btn.isConnected) { btn.disabled = false; btn.innerHTML = old; }
  }
}
function applyNovelPrefs() {
  const rd = $('#nrd'); if (!rd) return;
  rd.dataset.paper = S.nrd.paper;
  const nv = $('.nv', rd); if (!nv) return;
  nv.style.setProperty('--nvsize', (+S.nrd.size || 19) + 'px');
  nv.style.setProperty('--nvlh', +S.nrd.lh || 1.8);
  nv.style.setProperty('--nvgap', (+S.nrd.gap || 1) + 'em');
  nv.style.setProperty('--nvalign', S.nrd.align || 'left');
  nv.style.setProperty('--nvfont', S.nrd.font === 'sans' ? 'var(--f-body)' : 'var(--f-serif)');
  nv.style.setProperty('--nvw', NV_W[S.nrd.width] || '680px');
}
function novelReaderCover() {
  if (!NR) return '';
  const rawCover = (NR.det && NR.det.image) ||
    (NR.ch && NR.ch.series && NR.ch.series.cover
      ? novelCoverUrl(NR.ch.series.cover, NR.ch.series.title)
      : '');
  if (rawCover) return rawCover;
  return NR.slug ? novelCoverUrl('/api/novels/cover/' + enc(NR.slug), novelSeriesTitle()) : '';
}
function saveNovelProgress() {
  if (!NR.on) return;
  const seriesTitle = novelSeriesTitle();
  L.hist[NR.key] = {
    item: { slug: NR.key, title: seriesTitle, image: novelReaderCover(), type: 'novel', chapterCount: (NR.det && NR.det.chapterCount) || 0, genres: (NR.det && NR.det.genres) || [] },
    chapterId: NR.ch.id, chapterTitle: NR.chTitle || cleanChapterTitle(NR.ch.title, seriesTitle),
    ts: Date.now(), progress: 1, page: 0
  };
  saveL();
}
function goNovelChapter(id) { if (!id) return; markRead(NR.key, NR.ch.id); location.replace(hrefRead(NR.key, id)); }
function leaveNovel() { if (NR.on) location.hash = hrefTitle(NR.key).slice(1); }
function toggleNovelBookmark() {
  const id = NR.key + '|' + NR.ch.id;
  const i = L.marks.findIndex(m => m.id === id);
  const seriesTitle = novelSeriesTitle();
  if (i >= 0) { L.marks.splice(i, 1); toast('Penanda dihapus'); }
  else {
    L.marks.push({ id, slug: NR.key, title: seriesTitle, image: novelReaderCover(), type: 'novel', chapterId: NR.ch.id, chapterTitle: cleanChapterTitle(NR.ch.title, seriesTitle), progress: 1, page: 0, ts: Date.now() });
    toast('Penanda disimpan');
  }
  saveLNow();
  const b = $('#nbmBtn'); if (b) b.classList.toggle('on', isNovelBm());
}
function openNovelSheet(type, trigger) {
  const sh = $('#sheet'); if (!sh) return;
  sheetOpen = true;
  const seriesTitle = novelSeriesTitle();
  if (type === 'chapters') {
    const read = L.read[NR.key] || {};
    const list = (NR.list || []).slice().reverse();
    sh.innerHTML = `<div class="sheet-in"><div class="sheet-h"><h3>Daftar chapter</h3><button class="iconbtn" data-act="closesheet" aria-label="Tutup">${ico('x', 18)}</button></div>
      ${list.length ? `<div class="chlist">${list.map(c => `<a class="chrow ${read[c.id] ? 'read' : ''} ${String(c.id) === String(NR.ch.id) ? 'cur' : ''}" href="${hrefRead(NR.key, c.id)}"><span class="n">${esc(cleanChapterTitle(c.title, seriesTitle))}</span><span class="ck">${ico('check', 16)}</span></a>`).join('')}</div>` : '<p class="muted">Daftar chapter singkat belum tersedia.</p>'}
      <div style="margin-top:14px"><a class="btn" href="${hrefTitle(NR.key)}">Lihat semua chapter</a></div></div>`;
  } else {
    sh.innerHTML = `<div class="sheet-in"><div class="sheet-h"><h3>Setelan baca</h3><button class="iconbtn" data-act="closesheet" aria-label="Tutup">${ico('x', 18)}</button></div>
      <div class="prow"><span class="lb">Jenis huruf</span>${seg('nrd.font', [['serif', 'Serif'], ['sans', 'Sans']])}</div>
      <div class="prow"><span class="lb">Ukuran</span>${range('nrd.size', 16, 24, 1)}</div>
      <div class="prow"><span class="lb">Tinggi baris</span>${range('nrd.lh', 1.4, 2.2, 0.05)}</div>
      <div class="prow"><span class="lb">Jarak paragraf</span>${range('nrd.gap', 0.6, 1.6, 0.1)}</div>
      <div class="prow"><span class="lb">Lebar kolom</span>${seg('nrd.width', [['s', 'Sempit'], ['m', 'Sedang'], ['l', 'Lebar'], ['f', 'Penuh']])}</div>
      <div class="prow"><span class="lb">Latar</span>${seg('nrd.paper', [['white', 'Putih'], ['sepia', 'Sepia'], ['gray', 'Abu'], ['black', 'Gelap']])}</div>
      <div class="prow"><span class="lb">Rata teks</span>${seg('nrd.align', [['left', 'Kiri'], ['justify', 'Rata']])}</div></div>`;
  }
  prepareSheet(sh, trigger);
  const cur = $('.chrow.cur', sh); if (cur) cur.scrollIntoView({ block: 'center' });
}
function onNovelKey(e) {
  if (!NR.on || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key, v = $('#nrv');
  if (k === 'Escape') {
    e.preventDefault();
    if (sheetOpen) closeSheet(); else leaveNovel();
    return;
  }
  if (e.target.matches('input,textarea,select')) return;
  if (sheetOpen) return;
  if (k === 'n' || k === 'N') goNovelChapter(NR.next && NR.next.id);
  else if (k === 'p' || k === 'P') goNovelChapter(NR.prev && NR.prev.id);
  else if (k === 'b' || k === 'B') toggleNovelBookmark();
  else if (k === 'c' || k === 'C') openNovelSheet('chapters', $('[data-act="ntoc"]'));
  else if (k === 's' || k === 'S') openNovelSheet('settings', $('[data-act="nsettings"]'));
  else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }
  else if (k === 'j' || k === 'J') v.scrollBy({ top: v.clientHeight * 0.8, behavior: 'smooth' });
  else if (k === 'k' || k === 'K') v.scrollBy({ top: -v.clientHeight * 0.8, behavior: 'smooth' });
}

/* ============================================================
   Saran pencarian sebelum Enter (#gq, #bq, #nq)
   ============================================================ */
const SUG = { input: null, panel: null, items: [], index: -1, seq: 0, timer: 0, q: '' };
const sugFold = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const sugTokens = q => sugFold(q).split(' ').filter(Boolean);
function sugScore(title, q) {
  const t = sugFold(title);
  const tokens = sugTokens(q);
  if (!t || !tokens.length) return 0;
  const qs = tokens.join(' ');
  let score = 0;
  if (t === qs) score += 100;
  else if (t.startsWith(qs)) score += 65;
  else if (t.includes(qs)) score += 45;
  let matched = 0;
  const titleTokens = t.split(' ');
  for (const tok of tokens) {
    if (t.includes(tok)) { matched += 1; score += 18; continue; }
    if (titleTokens.some(tt => tt.startsWith(tok) || (tok.length >= 3 && tt.includes(tok)))) { matched += 0.8; score += 12; continue; }
    // kemiripan huruf: sebagian besar huruf kata kunci muncul berurutan di judul
    if (tok.length >= 4) {
      let i = 0;
      for (const ch of t) if (ch === tok[i]) i += 1;
      if (i >= Math.ceil(tok.length * 0.75)) { matched += 0.5; score += 6; }
    }
  }
  return score + Math.round((matched / tokens.length) * 20);
}
function sugHighlight(title, q) {
  const words = [...new Set(sugTokens(q))].filter(w => w.length >= 2).sort((a, b) => b.length - a.length);
  if (!words.length) return esc(title);
  const rx = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  return String(title || '').split(rx).map((part, i) => i % 2 ? `<mark>${esc(part)}</mark>` : esc(part)).join('');
}
function sugQueryFor(input, q) {
  if (input.id === 'nq') return { type: 'novel', site: 'all', limit: 8 };
  if (input.id === 'bq') return { type: (B && B.type) || 'comic', site: (B && B.site) || 'all', limit: 8, quick: true };
  return { type: 'all', site: 'all', limit: 8, quick: true };
}
function sugMount(input) {
  const field = input.closest('.field') || input.closest('.gsearch');
  if (!field) return null;
  let panel = field.querySelector('.sug');
  if (!panel) {
    panel = document.createElement('div');
    panel.className = 'sug';
    panel.id = 'sug-' + input.id;
    panel.hidden = true;
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-label', 'Saran pencarian');
    field.appendChild(panel);
  }
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', panel.id);
  return panel;
}
function sugShow(input, html) {
  const panel = sugMount(input);
  if (!panel) return;
  SUG.input = input; SUG.panel = panel;
  panel.innerHTML = html;
  panel.hidden = false;
  input.setAttribute('aria-expanded', 'true');
}
function closeSug() {
  clearTimeout(SUG.timer);
  SUG.timer = 0;
  SUG.seq += 1;
  if (SUG.panel) SUG.panel.hidden = true;
  if (SUG.input) {
    SUG.input.setAttribute('aria-expanded', 'false');
    SUG.input.removeAttribute('aria-activedescendant');
  }
  SUG.items = []; SUG.index = -1; SUG.q = '';
}
function sugRowHTML(it, i, q) {
  const novel = it.type === 'novel';
  const img = it.image ? `<img src="${esc(it.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '';
  const sub = novel
    ? `Novel · ${Number(it.chapterCount || 0).toLocaleString('id-ID')} chapter`
    : `Komik · ${siteName(siteOf(it))}`;
  const active = i === SUG.index;
  return `<a class="sug-item${active ? ' on' : ''}" role="option" id="sug-${(SUG.input && SUG.input.id) || 'q'}-${i}" aria-selected="${active}" href="${hrefTitle(it.slug)}" data-sug-i="${i}">
    <span class="sug-art" style="--h:${hueOf(it.title || it.slug)}"><span class="ph">${esc(initialOf(it.title))}</span>${img}</span>
    <span class="sug-tx"><b>${sugHighlight(it.title, q)}</b><small>${esc(sub)}</small></span>
    <span class="sug-go">${ico('right', 16)}</span></a>`;
}
function sugPaint(input, q) {
  const panel = SUG.panel && SUG.input === input ? SUG.panel : input.closest('.field, .gsearch')?.querySelector('.sug');
  if (!panel) return;
  $$('.sug-item', panel).forEach((el, i) => {
    const on = i === SUG.index;
    el.classList.toggle('on', on);
    el.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on) {
      el.scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', el.id);
    }
  });
  if (SUG.index < 0) input.removeAttribute('aria-activedescendant');
}
async function sugLoad(input, q) {
  const seq = ++SUG.seq;
  const cfg = sugQueryFor(input, q);
  sugShow(input, `<div class="sug-head"><span>Mencari yang mirip…</span></div><div class="sug-state"><i class="sug-sk"></i><i class="sug-sk"></i><i class="sug-sk"></i></div>`);
  SUG.items = []; SUG.index = -1; SUG.q = q;
  try {
    const r = await api.search(q, 1, cfg);
    if (seq !== SUG.seq || SUG.input !== input) return;
    const items = (r.items || []).slice(0, 8).map((it, i) => ({ it, i, score: sugScore(it.title, q) }));
    items.sort((a, b) => b.score - a.score || a.i - b.i);
    SUG.items = items.map(x => x.it);
    if (!SUG.items.length) {
      sugShow(input, `<div class="sug-head"><span>Saran pencarian</span></div><div class="sug-empty">Belum ada yang mirip “${esc(q)}”. Tekan Enter buat cari tetap.</div><div class="sug-foot"><span>Enter cari</span><span>Esc tutup</span></div>`);
      return;
    }
    sugShow(input, `<div class="sug-head"><span>Saran pencarian</span><em>${SUG.items.length}</em></div><div class="sug-list">${SUG.items.map((it, i) => sugRowHTML(it, i, q)).join('')}</div><div class="sug-foot"><span>↑↓ pilih</span><span>Enter buka</span><span>Esc tutup</span></div>`);
  } catch (err) {
    if (seq !== SUG.seq || SUG.input !== input) return;
    SUG.items = []; SUG.index = -1;
    sugShow(input, `<div class="sug-head"><span>Saran pencarian</span></div><div class="sug-empty">Saran belum bisa dimuat. Tekan Enter buat cari tetap.</div>`);
  }
}
function sugInput(t) {
  if (!t || !['gq', 'bq', 'nq'].includes(t.id)) return;
  const q = t.value.trim().slice(0, 120);
  SUG.seq += 1;
  clearTimeout(SUG.timer);
  SUG.timer = 0;
  if (q.length < 2) { closeSug(); return; }
  if (SUG.input && SUG.input !== t) closeSug();
  SUG.input = t; SUG.q = q; SUG.items = []; SUG.index = -1;
  if (SUG.panel && !SUG.panel.hidden) sugPaint(t, q);
  SUG.timer = setTimeout(() => { sugLoad(t, q); }, 180);
}
function sugMove(dir) {
  if (!SUG.items.length) return;
  SUG.index = SUG.index < 0
    ? (dir > 0 ? 0 : SUG.items.length - 1)
    : (SUG.index + dir + SUG.items.length) % SUG.items.length;
  sugPaint(SUG.input, SUG.q);
}
function selectSug(it) {
  if (!it) return;
  const input = SUG.input;
  const href = hrefTitle(it.slug);
  closeSug();
  if (input) { input.value = it.title || input.value; input.blur(); }
  location.hash = href;
}
document.addEventListener('input', e => {
  const t = e.target;
  if (t && ['gq', 'bq', 'nq'].includes(t.id)) sugInput(t);
});
document.addEventListener('focusin', e => {
  const t = e.target;
  if (!t || !['gq', 'bq', 'nq'].includes(t.id)) return;
  sugMount(t);
  if (SUG.input && SUG.input !== t) closeSug();
  if (t.value.trim().length >= 2) sugInput(t);
});
document.addEventListener('click', e => {
  if (e.target.closest('.sug-item')) { closeSug(); return; }
  if (!e.target.closest('.sug') && !e.target.closest('#gq, #bq, #nq')) closeSug();
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (!t || !['gq', 'bq', 'nq'].includes(t.id)) return;
  if (!SUG.panel || SUG.panel.hidden || SUG.input !== t) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    if (!SUG.items.length) return;
    e.preventDefault();
    sugMove(e.key === 'ArrowDown' ? 1 : -1);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    closeSug();
  } else if (e.key === 'Enter') {
    if (SUG.index >= 0 && SUG.items[SUG.index]) {
      e.preventDefault();
      selectSug(SUG.items[SUG.index]);
    } else {
      closeSug();
    }
  } else if (e.key === 'Tab') {
    closeSug();
  }
});

/* ============================================================
   Event global
   ============================================================ */
function prefChanged(p) {
  if (/^(theme|accent|density)$/.test(p)) applyTheme();
  if (p === 'site') { mc.clear(); route(); }
  if (R.on && /^rd\./.test(p)) applyReaderPrefs(p);
  if (NR.on && /^nrd\./.test(p)) applyNovelPrefs();
}
document.addEventListener('click', e => {
  const sb = e.target.closest('.seg[data-set] button[data-v]');
  if (sb) {
    const p = sb.parentElement.dataset.set, cur = getPath(S, p);
    setPath(S, p, typeof cur === 'number' ? Number(sb.dataset.v) : sb.dataset.v);
    saveS();
    $$('.seg[data-set="' + p + '"] button').forEach(x => x.classList.toggle('on', x.dataset.v === sb.dataset.v));
    prefChanged(p); return;
  }
  const a = e.target.closest('[data-act]');
  if (a && a.tagName !== 'SELECT') act(a);
  const img = e.target.closest('.pg.err');
  if (img) { const u = img.getAttribute('src'); img.classList.remove('err'); img.removeAttribute('src'); img.dataset.fb = ''; img.src = u + (u.includes('?') ? '&' : '?') + 'r=' + Date.now(); }
  const sh = $('#sheet');
  if (sh && !sh.hidden && e.target === sh) closeSheet();
  if (e.target.closest('#sheet .chrow')) sheetOpen = false;
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('[data-toggle]')) { setPath(S, t.dataset.toggle, t.checked); saveS(); prefChanged(t.dataset.toggle); }
  else if (t.matches('[data-act="shelf"]')) {
    const target = t.dataset.novel === '1' ? (N ? { key: N.key, item: novelItem() } : null) : (D ? { key: D.slug, item: D.item } : null);
    if (!target) return;
    if (t.value) L.shelf[target.key] = { status: t.value, item: target.item }; else delete L.shelf[target.key];
    saveLNow(); toast(t.value ? 'Masuk rak' : 'Keluar dari rak');
  }
  else if (t.id === 'bsort') {
    if (B) {
      B.sort = t.value; renderBrowse();
      // Simpan urutan di URL tanpa memuat ulang halaman.
      const { seg, q } = parseHash();
      if (seg[0] === 'browse') {
        if (t.value === 'relevance') q.delete('sort'); else q.set('sort', t.value);
        history.replaceState(null, '', hashUrl(seg, q));
      }
    }
  }
  else if (t.id === 'nsort') {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    params.set('sort', t.value);
    location.hash = '#/novels?' + params.toString();
  }
  else if (t.id === 'impfile') importData(t.files[0]);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.matches('[data-range]')) {
    setPath(S, t.dataset.range, parseFloat(t.value)); saveS(); prefChanged(t.dataset.range);
    if (t.dataset.range === 'net.limit') { const o = $('#limOut'); if (o) o.textContent = t.value; updateMeter(); }
    if (t.dataset.range === 'goal') { const o = $('#goalOut'); if (o) o.textContent = t.value; }
  }
  else if (t.id === 'chq' && D) { D.filter = t.value.trim(); D.limit = 100; renderChapters(); }
  else if (t.id === 'nchq' && N) { N.filter = t.value.trim(); renderNovelChapters(); }
  else if (t.dataset.range === 'nrd.size') { const o = $('#nvsizeOut'); if (o) o.textContent = t.value; }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'gs') { e.preventDefault(); const q = $('#gq').value.trim(); if (q) { location.hash = `#/browse?q=${enc(q)}`; $('#gq').blur(); } }
  else if (e.target.id === 'bform') {
    e.preventDefault();
    const q = $('#bq').value.trim();
    const qs = buildBrowseParams({
      q,
      type: (B && B.type) || 'comic',
      site: (B && B.site) || 'all',
      genres: (B && B.genres) || [],
      genreMode: (B && B.genreMode) || 'any',
      sort: (B && B.sort) || 'relevance',
    });
    location.hash = '#/browse' + (qs ? '?' + qs : '');
  }
  else if (e.target.id === 'nform') {
    e.preventDefault();
    const q = $('#nq').value.trim();
    const cur = parseHash().q;
    const rawSort = cur.get('sort') || 'popular';
    const qs = buildNovelParams({
      q,
      genres: parseGenreListParam(cur.get('genres') || cur.get('genre')),
      genreMode: parseGenreModeParam(cur),
      sort: ['popular', 'newest', 'title'].includes(rawSort) ? rawSort : 'popular',
    });
    location.hash = '#/novels' + (qs ? '?' + qs : '');
  }
});
function pushSearch(q) { L.searches = [q, ...L.searches.filter(x => x !== q)].slice(0, 12); saveL(); }
document.addEventListener('keydown', e => {
  if (e.key === '/' && !R.on && !NR.on && !e.target.matches('input,textarea,select')) { e.preventDefault(); $('#gq').focus(); }
});
function saveApiFrom(sel) {
  const v = $(sel).value.trim().replace(/\/+$/, '');
  if (v && !/^https?:\/\//.test(v)) return toast('Alamat harus diawali http:// atau https://');
  S.api = v; saveS(); mc.clear();
  try { Object.keys(sessionStorage).filter(k => k.startsWith('lc3:')).forEach(k => sessionStorage.removeItem(k)); } catch (e) { /* ignore */ }
  toast('Alamat API disimpan');
  return true;
}
function act(a) {
  const n = a.dataset.act;
  switch (n) {
    case 'retry': route(); break;
    case 'more': loadBrowse(false); break;
    case 'bsite': {
      const { seg, q } = parseHash();
      if (seg[0] !== 'browse') break;
      const v = a.dataset.v || 'all';
      if (v === 'all') q.set('site', 'all'); else q.set('site', v);
      location.hash = hashUrl(seg, q);
      break;
    }
    case 'gpick': {
      const box = a.closest('#genreBox');
      if (!box) break;
      if (!a.classList.contains('on') && $$('.chip.on', box).length >= 20) {
        toast('Maksimal 20 genre sekali cari');
        break;
      }
      a.classList.toggle('on');
      const c = $('#gcount', box);
      if (c) {
        const n = $$('.chip.on', box).length;
        c.textContent = n ? n + ' dipilih' : '(bisa pilih banyak)';
      }
      break;
    }
    case 'gmode': {
      const box = a.closest('#genreBox');
      if (!box) break;
      $$('[data-act="gmode"]', box).forEach(x => x.classList.toggle('on', x === a));
      break;
    }
    case 'gapply': {
      const box = $('#genreBox');
      if (!box) break;
      const picked = selectedGenresFromBox(box);
      const modeBtn = $('[data-act="gmode"].on', box) || $('[data-act="gmode"]', box);
      const mode = modeBtn && modeBtn.dataset.v === 'all' ? 'all' : 'any';
      applyGenrePick(picked, mode);
      break;
    }
    case 'gclear': {
      applyGenrePick([], 'any');
      break;
    }
    case 'hero': { const h = $('#hero'); if (h && h._go) h._go(+a.dataset.i); clearInterval(heroTimer); break; }
    case 'syn': { const s = $('#syn'); s.classList.toggle('clamp'); a.textContent = s.classList.contains('clamp') ? 'Baca selengkapnya' : 'Ringkas'; break; }
    case 'chsort': D.dir = D.dir === 'desc' ? 'asc' : 'desc'; $('#chdir').textContent = D.dir === 'desc' ? 'Terbaru dulu' : 'Terlama dulu'; renderChapters(); break;
    case 'chmore': D.limit += 150; renderChapters(); break;
    case 'markall': {
      const m = (L.read[D.slug] = L.read[D.slug] || {});
      const all = D.asc.every(c => m[c.id]);
      if (all) { L.read[D.slug] = {}; toast('Tanda terbaca direset'); } else { D.asc.forEach(c => { m[c.id] = 1; }); toast('Semua chapter ditandai udah dibaca'); }
      saveLNow(); renderChapters(); renderActions(); break;
    }
    case 'fav':
      if (isFav(D.slug)) { delete L.favs[D.slug]; toast('Dihapus dari favorit'); } else { L.favs[D.slug] = { item: D.item, ts: Date.now() }; toast('Masuk favorit'); }
      saveLNow(); renderActions(); break;
    case 'copylink': copyText(location.href); break;
    case 'rm-hist': delete L.hist[a.dataset.key]; saveLNow(); route(); break;
    case 'rm-fav': delete L.favs[a.dataset.key]; saveLNow(); route(); break;
    case 'rm-mark': L.marks = L.marks.filter(m => m.id !== a.dataset.id); saveLNow(); route(); break;
    case 'accent': S.accent = a.dataset.v; saveS(); applyTheme(); $$('.swatch').forEach(x => x.classList.toggle('on', x === a)); break;
    case 'saveapi': saveApiFrom('#baseIn'); break;
    case 'setapi': if (saveApiFrom('#apiIn')) route(); break;
    case 'testapi': testApi(); break;
    case 'diagrun': runDiag(); break;
    case 'export': exportData(); break;
    case 'clear-hist': L.hist = {}; saveLNow(); toast('Riwayat dihapus'); break;
    case 'reset-activity':
      if (!a.dataset.sure) {
        a.dataset.sure = '1';
        a.textContent = 'Ketuk lagi buat yakin';
        setTimeout(() => { delete a.dataset.sure; a.textContent = 'Reset statistik'; }, 3500);
      } else {
        L.activity = {};
        saveLNow();
        toast('Statistik baca direset');
        route();
      }
      break;
    case 'clear-all':
      if (!a.dataset.sure) { a.dataset.sure = '1'; a.textContent = 'Ketuk lagi buat yakin'; setTimeout(() => { delete a.dataset.sure; a.textContent = 'Hapus semua data'; }, 3500); }
      else { L = clone(LDEF); S = clone(DEF); saveS(); saveLNow(); applyTheme(); viewSettings(); toast('Semua data dihapus'); }
      break;
    case 'bm': toggleBookmark(); break;
    case 'chsheet': openSheet('chapters', a); break;
    case 'rdsheet': openSheet('settings', a); break;
    case 'closesheet': closeSheet(); break;
    case 'prevch': goChapter(R.prev); break;
    case 'nextch': goChapter(R.next); break;
    case 'pgprev': pageStep(-1); break;
    case 'pgnext': pageStep(1); break;
    case 'auto': closeSheet(); toggleAuto(); break;
    case 'nchsort': {
      if (!N) break;
      N.order = N.order === 'desc' ? 'asc' : 'desc';
      const d = $('#nchdir'); if (d) d.textContent = N.order === 'desc' ? 'Terbaru dulu' : 'Terlama dulu';
      loadNovelChapters(true);
      break;
    }
    case 'nchmore': loadNovelChapters(false); break;
    case 'nrandom': {
      if (!N || a.disabled) break;
      a.disabled = true;
      const old = a.innerHTML;
      a.innerHTML = ico('refresh', 18) + ' Mencari…';
      (async () => {
        try {
          const r = await withDeadline(nApi.randomChapter(N.d.rawSlug), 20000);
          if (!r.chapter || !r.chapter.id) throw new Error('Chapter acak tidak tersedia');
          location.hash = hrefRead(N.key, r.chapter.id);
        } catch (e) {
          toast(e.message || 'Gagal mengambil chapter acak');
          a.disabled = false;
          a.innerHTML = old;
        }
      })();
      break;
    }
    case 'nfav':
      if (!N) break;
      if (isFav(N.key)) { delete L.favs[N.key]; toast('Dihapus dari favorit'); }
      else { L.favs[N.key] = { item: novelItem(), ts: Date.now() }; toast('Masuk favorit'); }
      saveLNow(); renderNovelActions(); break;
    case 'ncopy': copyText(location.href); break;
    case 'nbm': toggleNovelBookmark(); break;
    case 'ntoc': openNovelSheet('chapters', a); break;
    case 'nsettings': openNovelSheet('settings', a); break;
    case 'nprev': goNovelChapter(NR.prev && NR.prev.id); break;
    case 'nnext': goNovelChapter(NR.next && NR.next.id); break;
    case 'nretry': reloadNovelChapter(a); break;
    default: break;
  }
}
function exportData() {
  const blob = new Blob([JSON.stringify({ app: 'lembar', v: 2, settings: S, library: L }, null, 1)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'lembar-cadangan-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function importData(file) {
  if (!file) return;
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const j = JSON.parse(fr.result);
      if (!j || j.app !== 'lembar' || j.v !== 2) throw new Error('bukan cadangan Lembar versi ini');
      S = merge(clone(DEF), j.settings || {}); L = merge(clone(LDEF), j.library || {});
      saveS(); saveLNow(); applyTheme(); viewSettings(); toast('Cadangan berhasil dipulihkan');
    } catch (e) { toast('File nggak valid: ' + e.message); }
  };
  fr.readAsText(file);
}
document.addEventListener('error', e => {
  const t = e.target;
  if (t.tagName === 'IMG' && (t.classList.contains('cimg') || t.closest('.hc,.dcover,.th,.sug-art,.art'))) {
    t.classList.add('img-failed');
    t.style.display = 'none';
  }
}, true);

/* ============================================================
   Mulai
   ============================================================ */
// Buang cache metadata PWA lama yang mungkin masih menyimpan sampul novel
// generatif (SVG huruf) dari sebelum resolusi cover asli diperbaiki.
if ('caches' in window) {
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k === 'lembar-api').map(k => caches.delete(k))))
    .catch(() => {});
}
function updateOffline() {
  const el = $('#offline');
  if (el) el.hidden = navigator.onLine;
}
window.addEventListener('online', updateOffline);
window.addEventListener('offline', updateOffline);
updateOffline();
$('#themeBtn').addEventListener('click', () => {
  S.theme = { auto: 'light', light: 'dark', dark: 'auto' }[S.theme] || 'auto';
  saveS(); applyTheme(); toast('Tema: ' + { auto: 'ikut sistem', light: 'terang', dark: 'gelap' }[S.theme]);
});
window.addEventListener('hashchange', route);
applyTheme();
route();
