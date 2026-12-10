import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Eraser,
  Lock,
  PaintBucket,
  PenTool,
  RotateCcw,
  ShoppingCart,
  ZoomIn,
} from 'lucide-react';

const SIZES = {
  round: [
    { id: '4"', label: '4"', serves: 'serves 1–3', price: 518, scale: 0.78 },
    { id: '5"', label: '5"', serves: 'serves 4–8', price: 628, scale: 0.86 },
    { id: '6"', label: '6"', serves: 'serves 8–12', price: 738, scale: 0.94 },
    { id: '8"', label: '8"', serves: 'serves 12–20', price: 1228, scale: 1.03 },
  ],
  heart: [
    { id: '6"', label: '6"', serves: 'serves 6–10', price: 698, scale: 0.92 },
    { id: '8"', label: '8"', serves: 'serves 10–14', price: 938, scale: 1.02 },
  ],
};

const FLAVOURS = [
  { id: 'earl-grey', name: 'Earl Grey', desc: 'Earl Grey Chiffon Cake with Earl Grey Buttercream' },
  { id: 'truffle-raspberry', name: 'Truffle Raspberry', desc: 'Chocolate Chiffon Cake with Raspberry Buttercream' },
  { id: 'cookie-cream', name: 'Cookie and cream', desc: 'Vanilla Chiffon Cake with Vanilla Oreo Crumbs Buttercream' },
];

const BORDER_STYLES = [
  { id: 'shell', name: 'Shell', nozzle: '#21 Open Star' },
  { id: 'rope', name: 'Rope', nozzle: '#17 Open Star' },
  { id: 'drop', name: 'Drop', nozzle: '#10 Round' },
  { id: 'swag', name: 'Swag', nozzle: '#32 Closed Star' },
  { id: 'ruffle', name: 'Ruffle', nozzle: '#125 Petal' },
  { id: 'closed28', name: 'Star #28', nozzle: '#28 Closed Star' },
  { id: 'closedE08', name: 'Star E08', nozzle: 'E08 Closed Star' },
  { id: 'tiny3', name: 'String #3', nozzle: '#3 Tiny Nozzle' },
];

// All Style A designs (Single & Multi-Color) use Shell (#21 Open Star) for all piping layers
const STYLE_A_FIXED_NOZZLES = {
  crownStyle: 'shell',
  middleStyle: 'shell',
  rimStyle: 'shell',
  bottomBorderStyle: 'shell',
};

// Style B default Lambeth nozzle set matching reference photo
const STYLE_B_DEFAULT_NOZZLES = {
  crownStyle: 'closed28',
  middleStyle: 'closedE08',
  rimStyle: 'closed28',
  bottomBorderStyle: 'closedE08',
};

const STYLE_A_EXTRA_COLOR_PRICE = 20;

// Stacked vertical layer names (Upper Crown -> Middle Piping -> Lower Rim) + Bottom Border
const BORDER_LAYER_TABS = [
  { key: 'crownStyle', zoneId: 'crown', label: 'Crown Piping', sub: 'Top layer' },
  { key: 'middleStyle', zoneId: 'middle', label: 'Middle Piping', sub: 'Mid stack' },
  { key: 'rimStyle', zoneId: 'rim', label: 'Rim Piping', sub: 'Lower stack' },
  { key: 'bottomBorderStyle', zoneId: 'bottom', label: 'Bottom Border', sub: 'Cake base' },
];

const CURATED_FONTS = [
  { name: 'Great Vibes', label: 'Great Vibes (Calligraphy)' },
  { name: 'Dancing Script', label: 'Dancing Script (Romantic)' },
  { name: 'Playfair Display', label: 'Playfair Display (Editorial)' },
  { name: 'Pacifico', label: 'Pacifico (Retro Brush)' },
  { name: 'Sacramento', label: 'Sacramento (Monoline)' },
  { name: 'Caveat', label: 'Caveat (Handwritten)' },
  { name: 'Fredoka', label: 'Fredoka (Playful Rounded)' },
  { name: 'Quicksand', label: 'Quicksand (Clean Modern)' },
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const WHITE_HEX = '#FFFDF7';

const BUTTERCREAM_PALETTE = [
  { name: 'Pure Ivory', hex: '#FFFDF7' },
  { name: 'Vanilla Cream', hex: '#F7ECD5' },
  { name: 'Baby Pink', hex: '#F7C8D6' },
  { name: 'Dusty Rose', hex: '#D98FA0' },
  { name: 'Blush Peach', hex: '#F9C6B0' },
  { name: 'Butter Yellow', hex: '#F9E596' },
  { name: 'Lemon Cream', hex: '#F6D55C' },
  { name: 'Pistachio', hex: '#C8DFB4' },
  { name: 'Sage Mist', hex: '#9BB899' },
  { name: 'Mint Frost', hex: '#BFE7D8' },
  { name: 'Baby Blue', hex: '#B5DCFA' },
  { name: 'Periwinkle', hex: '#8EB6E6' },
  { name: 'Lilac Dream', hex: '#D8C4EC' },
  { name: 'Lavender', hex: '#B39CD0' },
  { name: 'Champagne', hex: '#E7D0B5' },
  { name: 'Earl Grey', hex: '#C8B4A0' },
  { name: 'Warm Mocha', hex: '#8F6D56' },
  { name: 'Berry Rose', hex: '#C94C5A' },
  { name: 'Burgundy', hex: '#82314A' },
  { name: 'Espresso', hex: '#3B3430' },
];

const TEXT_SWATCHES = ['#3B312C', '#C86D51', '#C94C5A', '#D67D94', '#5A7CA8', '#5E7C64', '#8A63A8', '#B8893A'];
const HEART_SWATCHES = ['#E05A73', '#C94C5A', '#E88DA1', '#C86D51', '#7FA8D9', '#A87CC9'];
const BOW_SWATCHES = ['#D98FA0', '#F7C8D6', '#B5DCFA', '#C94C5A', '#E7D0B5', '#3B3430'];

// Fixed non-editable cake board colour
const FIXED_BOARD_COLOR = '#EFE7DC';

// Editable zones (Cake Board remains locked)
const ZONES = [
  { id: 'base', label: 'Cake Base' },
  { id: 'crown', label: 'Crown Piping' },
  { id: 'middle', label: 'Middle Piping' },
  { id: 'rim', label: 'Rim Piping' },
  { id: 'bottom', label: 'Bottom Border' },
  { id: 'swags', label: 'Side Swags' },
];

const ALLOWED_ZONE_IDS = new Set(ZONES.map((z) => z.id));
const STYLE_A_SINGLE_GROUPED_IDS = new Set(['crown', 'rim', 'bottom']);
const STYLE_A_SINGLE_LOCKED_WHITE_IDS = new Set(['middle', 'swags']);
const MAGNIFIER_ZOOM_LEVELS = [2, 3, 4];

const FONT_LINK_HREF =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Dancing+Script:wght@600;700&family=Fredoka:wght@500;600&family=Great+Vibes&family=Pacifico&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Quicksand:wght@500;600;700&family=Sacramento&display=swap';

const EXTRA_COLOR_NAMES = {
  '#5a463f': 'Warm Cocoa',
  '#2b2623': 'Espresso Ink',
  '#3b312c': 'Dark Espresso',
  '#c86d51': 'Terracotta',
  '#d67d94': 'Dusty Blush',
  '#5a7ca8': 'Slate Blue',
  '#5e7c64': 'Sage Green',
  '#8a63a8': 'Plum Lilac',
  '#b8893a': 'Antique Gold',
  '#e05a73': 'Rose Red',
  '#e88da1': 'Blush Rose',
  '#7fa8d9': 'Sky Blue',
  '#a87cc9': 'Orchid Lilac',
};

const GOOGLE_FONT_SPECS = {
  'Great Vibes': 'Great+Vibes',
  'Dancing Script': 'Dancing+Script:wght@600;700',
  'Playfair Display': 'Playfair+Display:ital,wght@0,500;0,600;0,700;1,500',
  Pacifico: 'Pacifico',
  Sacramento: 'Sacramento',
  Caveat: 'Caveat:wght@600;700',
  Fredoka: 'Fredoka:wght@500;600',
  Quicksand: 'Quicksand:wght@500;600;700',
};

const embeddedFontCssCache = new Map();

/** Blends a hex colour toward white to produce a soft pale buttercream tint */
function tintWithWhite(hex, ratio = 0.68) {
  let c = String(hex || '#FFFFFF').replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  if (Number.isNaN(num)) return WHITE_HEX;
  const r = Math.round(((num >> 16) & 255) * (1 - ratio) + 255 * ratio);
  const g = Math.round(((num >> 8) & 255) * (1 - ratio) + 255 * ratio);
  const b = Math.round((num & 255) * (1 - ratio) + 255 * ratio);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`.toUpperCase();
}

/** Auto pale base colour derived from the chosen piping colour for Style A Single Color */
function getPaleBaseColor(pipingHex) {
  const lower = String(pipingHex || '').trim().toLowerCase();
  if (!lower || lower === WHITE_HEX.toLowerCase() || lower === '#ffffff') {
    return WHITE_HEX;
  }
  return tintWithWhite(pipingHex, 0.68);
}

/** Prefixes internal SVG defs IDs so the magnifier loupe SVG never collides with main viewer gradients/masks */
function prefixSvgIds(markup, prefix) {
  const ids = Array.from(
    new Set(Array.from(String(markup || '').matchAll(/\bid="([^"]+)"/g), (m) => m[1]))
  );
  let out = String(markup || '');
  for (const id of ids) {
    const next = `${prefix}${id}`;
    out = out
      .split(`id="${id}"`)
      .join(`id="${next}"`)
      .split(`url(#${id})`)
      .join(`url(#${next})`)
      .split(`href="#${id}"`)
      .join(`href="#${next}"`);
  }
  return out;
}

const PALE_PALETTE_NAMES = Object.fromEntries(
  BUTTERCREAM_PALETTE.filter((p) => p.hex.toLowerCase() !== WHITE_HEX.toLowerCase()).map((p) => [
    getPaleBaseColor(p.hex).toLowerCase(),
    `Pale ${p.name}`,
  ])
);

function createDefaultState() {
  const now = new Date();
  const year = Math.min(2030, Math.max(2024, now.getFullYear()));
  const defaultPiping = '#F7C8D6';
  return {
    viewMode: 'dual',
    tool: 'fill',
    shape: 'round',
    size: '6"',
    flavour: 'earl-grey',
    pipingStyle: 'A',
    styleAColorOption: 'single', // 'single' (Single Color & Fixed Shell Nozzle) | 'multi' (Multi-Color +$20 each)
    ...STYLE_A_FIXED_NOZZLES,
    activeColor: defaultPiping,
    activeColorName: 'Baby Pink',
    zones: {
      base: getPaleBaseColor(defaultPiping),
      crown: defaultPiping,
      middle: WHITE_HEX,
      rim: defaultPiping,
      bottom: defaultPiping,
      swags: WHITE_HEX,
    },
    topMode: 'calendar',
    calendar: {
      year,
      month: now.getMonth(),
      day: now.getDate(),
      heartEnabled: true,
      heartColor: '#E05A73',
      font: 'Great Vibes',
      color: '#5A463F',
    },
    topMsg: {
      text: 'Make a Wish!\nLight to Reveal ✨',
      font: 'Dancing Script',
      color: '#5A463F',
      size: 18,
    },
    topImage: null,
    topImageName: '',
    revealMode: 'message',
    revealMsg: {
      text: 'Happy Birthday!\nLove You Always ♥',
      font: 'Great Vibes',
      color: '#C86D51',
      size: 20,
    },
    revealImage: null,
    revealImageName: '',
    burnPct: 0,
    addons: {
      flower: false,
      bow: false,
      bowColor: '#D98FA0',
      plaque: false,
      plaqueText: 'Happy Birthday',
      plaqueFont: 'Playfair Display',
      plaqueColor: '#2B2623',
      alphabet: false,
      alphabetText: 'HAPPY BDAY',
      alphabetColor: '#C86D51',
      caramel: false,
      ganache: false,
    },
  };
}

// ---------- Utility Helpers ----------

/** Returns unique tinted (non-white) buttercream colours used across the 6 cake zones */
function getDistinctTintedColors(zones) {
  const seen = new Map();
  for (const z of ZONES) {
    const raw = String(zones[z.id] || '').trim();
    const lower = raw.toLowerCase();
    if (!lower || lower === WHITE_HEX.toLowerCase() || lower === '#ffffff') continue;
    if (!seen.has(lower)) seen.set(lower, raw);
  }
  return Array.from(seen.values());
}

function isMultiColorZones(zones) {
  const tinted = getDistinctTintedColors(zones);
  return tinted.length > 1;
}

function getBorderMeta(id) {
  return BORDER_STYLES.find((b) => b.id === id) || BORDER_STYLES[0];
}

function shadeHex(hex, percent) {
  let c = String(hex || '#FFFFFF').replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  if (Number.isNaN(num)) return '#FFFFFF';
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 255) + Math.round(2.55 * percent)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function getColorName(hex) {
  const target = String(hex || '').toLowerCase();
  const found = BUTTERCREAM_PALETTE.find((p) => p.hex.toLowerCase() === target);
  if (found) return found.name;
  if (PALE_PALETTE_NAMES[target]) return PALE_PALETTE_NAMES[target];
  return target.toUpperCase();
}

function formatColorLabel(hex) {
  const raw = String(hex || '').trim();
  if (!raw) return '—';
  const upper = raw.toUpperCase();
  const lower = raw.toLowerCase();
  const fromPalette = BUTTERCREAM_PALETTE.find((p) => p.hex.toLowerCase() === lower);
  const name = fromPalette?.name || PALE_PALETTE_NAMES[lower] || EXTRA_COLOR_NAMES[lower];
  return name ? `${name} (${upper})` : `Custom (${upper})`;
}

/** Fetches & base64-inlines only the Google Fonts used on the cake so SVG-to-PNG renders exact typography */
async function buildEmbeddedFontCss(fontNames) {
  const unique = Array.from(new Set(fontNames.filter((f) => GOOGLE_FONT_SPECS[f]))).sort();
  if (unique.length === 0) return '';
  const cacheKey = unique.join('|');
  if (embeddedFontCssCache.has(cacheKey)) return embeddedFontCssCache.get(cacheKey);

  try {
    const query = unique.map((f) => `family=${GOOGLE_FONT_SPECS[f]}`).join('&');
    const cssRes = await fetch(`https://fonts.googleapis.com/css2?${query}&display=swap`);
    if (!cssRes.ok) return '';
    let cssText = await cssRes.text();

    const urls = Array.from(
      new Set(Array.from(cssText.matchAll(/url\((https:\/\/[^)]+)\)/g), (m) => m[1]))
    );
    const dataUrls = await Promise.all(
      urls.map(async (u) => {
        try {
          const r = await fetch(u);
          if (!r.ok) return [u, null];
          const blob = await r.blob();
          const dataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(blob);
          });
          return [u, dataUrl || null];
        } catch {
          return [u, null];
        }
      })
    );

    for (const [origUrl, dataUrl] of dataUrls) {
      if (dataUrl) cssText = cssText.split(origUrl).join(dataUrl);
    }

    embeddedFontCssCache.set(cacheKey, cssText);
    return cssText;
  } catch {
    return '';
  }
}

function getSideSwagsPatternDesc(shape, pipingStyle) {
  if (shape === 'heart') return 'Fixed Double-Tier #32 Closed Star Swags';
  return pipingStyle === 'B'
    ? 'Tall Lambeth Upper Ribbon Garland + #3 Tiny Stringwork Swags & E08 Shell Drops'
    : 'Upper #32 Closed Star Fluted Swags + Star Rosettes';
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

function toIsoDate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function ordinalSuffix(d) {
  const n = Number(d);
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`;
  if (n % 10 === 1) return `${n}st`;
  if (n % 10 === 2) return `${n}nd`;
  if (n % 10 === 3) return `${n}rd`;
  return `${n}th`;
}

// ---------- Parametric Geometry & Arc-Length Samplers ----------

function heartPoint(t, cx, cy, scale) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = -(
    13 * Math.cos(t) -
    4.2 * Math.cos(2 * t) -
    1.6 * Math.cos(3 * t) -
    0.6 * Math.cos(4 * t)
  );
  return { x: cx + x * scale, y: cy + y * scale };
}

function buildHeartPath(cx, cy, scale, steps = 80) {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const p = heartPoint(t, cx, cy, scale);
    d += i === 0 ? `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}` : ` L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

function sampleCirclePath(cx, cy, radius, count) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    const deg = ((a + Math.PI / 2) * 180) / Math.PI;
    pts.push({ x, y, deg });
  }
  return pts;
}

/** Uniform arc-length sampling along Heart contour so piping units stay evenly spaced */
function sampleHeartPath(cx, cy, scale, count) {
  const denseN = 360;
  const dense = [];
  const cumLen = [0];
  for (let i = 0; i <= denseN; i++) {
    const t = (i / denseN) * Math.PI * 2;
    const p = heartPoint(t, cx, cy, scale);
    dense.push(p);
    if (i > 0) {
      const prev = dense[i - 1];
      cumLen.push(cumLen[i - 1] + Math.hypot(p.x - prev.x, p.y - prev.y));
    }
  }
  const totalLen = cumLen[denseN];
  const pts = [];
  let cursor = 0;

  for (let i = 0; i < count; i++) {
    const target = (i / count) * totalLen;
    while (cursor < denseN - 1 && cumLen[cursor + 1] < target) cursor++;
    const segLen = Math.max(0.0001, cumLen[cursor + 1] - cumLen[cursor]);
    const f = (target - cumLen[cursor]) / segLen;
    const p0 = dense[cursor];
    const p1 = dense[cursor + 1];
    const x = p0.x + (p1.x - p0.x) * f;
    const y = p0.y + (p1.y - p0.y) * f;
    const deg = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
    pts.push({ x, y, deg });
  }
  return pts;
}

function sampleSideArc(leftX, rightX, baseY, sag, count) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0.5 : i / (count - 1);
    const x = leftX + u * (rightX - leftX);
    const y = baseY + Math.sin(u * Math.PI) * sag;
    const dyDu = Math.cos(u * Math.PI) * Math.PI * sag;
    const dxDu = rightX - leftX;
    const deg = (Math.atan2(dyDu, dxDu) * 180) / Math.PI;
    pts.push({ x, y, deg });
  }
  return pts;
}

function buildBurnPath(cx, cy, radius, steps = 56) {
  if (radius <= 0.5) return '';
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const wobble =
      1 +
      0.065 * Math.sin(5 * t + 0.4) +
      0.045 * Math.cos(8 * t - 0.8) +
      0.025 * Math.sin(13 * t);
    const r = radius * wobble;
    const x = cx + Math.cos(t) * r;
    const y = cy + Math.sin(t) * r;
    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} Z`;
}

// ---------- 8 Specific Piped Border Renderers ----------

/** Tiny 6-point piped star rosette (#32 Closed Star Nozzle) */
function renderStarRosette(x, y, r, color) {
  const dark = shadeHex(color, -22);
  const light = shadeHex(color, 18);
  let d = '';
  const spikes = 6;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.46;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    d += i === 0 ? `M ${px.toFixed(1)} ${py.toFixed(1)}` : ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ' Z';
  return `
    <g>
      <path d="${d}" fill="${color}" stroke="${dark}" stroke-width="0.72" stroke-linejoin="round"/>
      <circle cx="${(x - r * 0.14).toFixed(1)}" cy="${(y - r * 0.14).toFixed(1)}" r="${(r * 0.24).toFixed(1)}" fill="${light}"/>
    </g>`;
}

/** Vertical fanned E08 Closed Star shell drop (used at swag joints on Style B side wall) */
function renderVerticalE08Drop(x, y, scale, color) {
  const dark = shadeHex(color, -23);
  const light = shadeHex(color, 18);
  const deep = shadeHex(color, -32);
  const s = 12 * scale;
  return `
    <g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
      <circle cx="0" cy="${(s * 0.55).toFixed(1)}" r="${(s * 1.1).toFixed(1)}" fill="transparent"/>
      <path d="M 0 ${(-s * 0.42).toFixed(1)}
               C ${(s * 0.72).toFixed(1)} ${(-s * 0.32).toFixed(1)}, ${(s * 0.96).toFixed(1)} ${(s * 0.34).toFixed(1)}, ${(s * 0.42).toFixed(1)} ${(s * 0.88).toFixed(1)}
               L 0 ${(s * 1.48).toFixed(1)}
               L ${(-s * 0.42).toFixed(1)} ${(s * 0.88).toFixed(1)}
               C ${(-s * 0.96).toFixed(1)} ${(s * 0.34).toFixed(1)}, ${(-s * 0.72).toFixed(1)} ${(-s * 0.32).toFixed(1)}, 0 ${(-s * 0.42).toFixed(1)} Z"
        fill="${color}" stroke="${dark}" stroke-width="0.88" stroke-linejoin="round"/>
      <path d="M ${(-s * 0.46).toFixed(1)} ${(s * 0.04).toFixed(1)} Q ${(-s * 0.34).toFixed(1)} ${(s * 0.66).toFixed(1)} ${(-s * 0.08).toFixed(1)} ${(s * 1.24).toFixed(1)}"
        fill="none" stroke="${dark}" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M ${(s * 0.46).toFixed(1)} ${(s * 0.04).toFixed(1)} Q ${(s * 0.34).toFixed(1)} ${(s * 0.66).toFixed(1)} ${(s * 0.08).toFixed(1)} ${(s * 1.24).toFixed(1)}"
        fill="none" stroke="${dark}" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M 0 ${(-s * 0.24).toFixed(1)} L 0 ${(s * 1.32).toFixed(1)}"
        fill="none" stroke="${deep}" stroke-width="0.85" stroke-linecap="round" opacity="0.8"/>
      <path d="M ${(-s * 0.24).toFixed(1)} ${(-s * 0.14).toFixed(1)} Q ${(-s * 0.22).toFixed(1)} ${(s * 0.46).toFixed(1)} ${(-s * 0.04).toFixed(1)} ${(s * 1.05).toFixed(1)}"
        fill="none" stroke="${light}" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M ${(s * 0.24).toFixed(1)} ${(-s * 0.14).toFixed(1)} Q ${(s * 0.22).toFixed(1)} ${(s * 0.46).toFixed(1)} ${(s * 0.04).toFixed(1)} ${(s * 1.05).toFixed(1)}"
        fill="none" stroke="${light}" stroke-width="1.05" stroke-linecap="round"/>
    </g>`;
}

/** 1. Shell Border (#21 Open Star Nozzle) */
function renderShellUnits(pts, size, color) {
  const dark = shadeHex(color, -20);
  const deep = shadeHex(color, -30);
  const light = shadeHex(color, 16);
  const s = size;

  return pts
    .map(
      (p) => `
      <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
        <path d="M ${(-s * 0.92).toFixed(1)} ${(s * 0.22).toFixed(1)}
                 C ${(-s * 0.96).toFixed(1)} ${(-s * 0.72).toFixed(1)}, ${(-s * 0.12).toFixed(1)} ${(-s * 0.92).toFixed(1)}, ${(s * 0.42).toFixed(1)} ${(-s * 0.36).toFixed(1)}
                 C ${(s * 0.78).toFixed(1)} ${(s * 0.02).toFixed(1)}, ${(s * 1.02).toFixed(1)} ${(s * 0.22).toFixed(1)}, ${(s * 0.92).toFixed(1)} ${(s * 0.44).toFixed(1)}
                 C ${(s * 0.34).toFixed(1)} ${(s * 0.56).toFixed(1)}, ${(-s * 0.68).toFixed(1)} ${(s * 0.54).toFixed(1)}, ${(-s * 0.92).toFixed(1)} ${(s * 0.22).toFixed(1)} Z"
          fill="${color}" stroke="${dark}" stroke-width="0.82" stroke-linejoin="round"/>
        <path d="M ${(-s * 0.68).toFixed(1)} ${(-s * 0.12).toFixed(1)} C ${(-s * 0.18).toFixed(1)} ${(-s * 0.62).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(-s * 0.28).toFixed(1)}, ${(s * 0.74).toFixed(1)} ${(s * 0.24).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M ${(-s * 0.66).toFixed(1)} ${(s * 0.08).toFixed(1)} C ${(-s * 0.14).toFixed(1)} ${(-s * 0.34).toFixed(1)}, ${(s * 0.34).toFixed(1)} ${(-s * 0.06).toFixed(1)}, ${(s * 0.76).toFixed(1)} ${(s * 0.32).toFixed(1)}"
          fill="none" stroke="${dark}" stroke-width="0.9" stroke-linecap="round"/>
        <path d="M ${(-s * 0.56).toFixed(1)} ${(s * 0.28).toFixed(1)} C ${(-s * 0.08).toFixed(1)} ${(-s * 0.04).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(s * 0.14).toFixed(1)}, ${(s * 0.68).toFixed(1)} ${(s * 0.38).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="0.85" stroke-linecap="round"/>
        <path d="M ${(-s * 0.36).toFixed(1)} ${(s * 0.38).toFixed(1)} Q ${(s * 0.12).toFixed(1)} ${(s * 0.24).toFixed(1)} ${(s * 0.56).toFixed(1)} ${(s * 0.42).toFixed(1)}"
          fill="none" stroke="${deep}" stroke-width="0.65" opacity="0.7" stroke-linecap="round"/>
      </g>`
    )
    .join('');
}
/** 2. Rope Border (#17 Open Star Nozzle) */
function renderRopeUnits(pts, size, color) {
  const dark = shadeHex(color, -22);
  const light = shadeHex(color, 18);
  const s = size;

  return pts
    .map(
      (p) => `
      <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
        <path d="M ${(-s * 0.86).toFixed(1)} ${(s * 0.42).toFixed(1)}
                 C ${(-s * 0.56).toFixed(1)} ${(-s * 0.66).toFixed(1)}, ${(s * 0.18).toFixed(1)} ${(-s * 0.74).toFixed(1)}, ${(s * 0.88).toFixed(1)} ${(-s * 0.34).toFixed(1)}
                 C ${(s * 0.58).toFixed(1)} ${(s * 0.58).toFixed(1)}, ${(-s * 0.18).toFixed(1)} ${(s * 0.68).toFixed(1)}, ${(-s * 0.86).toFixed(1)} ${(s * 0.42).toFixed(1)} Z"
          fill="${color}" stroke="${dark}" stroke-width="0.82" stroke-linejoin="round"/>
        <path d="M ${(-s * 0.64).toFixed(1)} ${(s * 0.22).toFixed(1)} C ${(-s * 0.28).toFixed(1)} ${(-s * 0.42).toFixed(1)}, ${(s * 0.22).toFixed(1)} ${(-s * 0.46).toFixed(1)}, ${(s * 0.64).toFixed(1)} ${(-s * 0.18).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M ${(-s * 0.56).toFixed(1)} ${(s * 0.36).toFixed(1)} C ${(-s * 0.18).toFixed(1)} ${(-s * 0.18).toFixed(1)}, ${(s * 0.26).toFixed(1)} ${(-s * 0.22).toFixed(1)}, ${(s * 0.62).toFixed(1)} ${(s * 0.02).toFixed(1)}"
          fill="none" stroke="${dark}" stroke-width="0.9" stroke-linecap="round"/>
        <path d="M ${(-s * 0.34).toFixed(1)} ${(s * 0.46).toFixed(1)} C 0 ${(s * 0.08).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(s * 0.04).toFixed(1)}, ${(s * 0.52).toFixed(1)} ${(s * 0.18).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="0.8" stroke-linecap="round"/>
      </g>`
    )
    .join('');
}

/** 3. Drop Border (#10 Round Nozzle) */
function renderDropUnits(pts, size, color) {
  const dark = shadeHex(color, -18);
  const softShadow = shadeHex(color, -11);
  const light = shadeHex(color, 20);
  const r = size * 0.72;
  const h = size * 1.15;

  return pts
    .map(
      (p) => `
      <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
        <path d="M 0 ${(-h).toFixed(1)}
                 C ${(r * 0.28).toFixed(1)} ${(-h * 0.44).toFixed(1)}, ${(r * 1.06).toFixed(1)} ${(-r * 0.12).toFixed(1)}, ${(r * 0.94).toFixed(1)} ${(r * 0.48).toFixed(1)}
                 C ${(r * 0.82).toFixed(1)} ${(r * 0.98).toFixed(1)}, ${(-r * 0.82).toFixed(1)} ${(r * 0.98).toFixed(1)}, ${(-r * 0.94).toFixed(1)} ${(r * 0.48).toFixed(1)}
                 C ${(-r * 1.06).toFixed(1)} ${(-r * 0.12).toFixed(1)}, ${(-r * 0.28).toFixed(1)} ${(-h * 0.44).toFixed(1)}, 0 ${(-h).toFixed(1)} Z"
          fill="${color}" stroke="${dark}" stroke-width="0.82" stroke-linejoin="round"/>
        <path d="M ${(-r * 0.62).toFixed(1)} ${(r * 0.58).toFixed(1)} Q 0 ${(r * 0.96).toFixed(1)} ${(r * 0.72).toFixed(1)} ${(r * 0.44).toFixed(1)}"
          fill="none" stroke="${softShadow}" stroke-width="1.45" stroke-linecap="round" opacity="0.7"/>
        <path d="M ${(-r * 0.36).toFixed(1)} ${(r * 0.32).toFixed(1)} C ${(-r * 0.46).toFixed(1)} ${(-r * 0.08).toFixed(1)}, ${(-r * 0.18).toFixed(1)} ${(-h * 0.46).toFixed(1)}, ${(-r * 0.04).toFixed(1)} ${(-h * 0.68).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.3" stroke-linecap="round" opacity="0.9"/>
      </g>`
    )
    .join('');
}

/** 4. Swag Border (#32 Closed Star Nozzle) */
function renderSwagBorder(anchors, depth, drapeSign, closed, color, scale = 1) {
  const dark = shadeHex(color, -21);
  const light = shadeHex(color, 17);
  const segCount = closed ? anchors.length : anchors.length - 1;
  const swDark = (9.0 * scale).toFixed(2);
  const swFill = (7.2 * scale).toFixed(2);
  const swLight = (1.3 * scale).toFixed(2);
  const swGroove = (1.0 * scale).toFixed(2);
  const offset = 2.3 * scale;
  let arches = '';
  let rosettes = '';

  for (let i = 0; i < segCount; i++) {
    const p0 = anchors[i];
    const p1 = anchors[(i + 1) % anchors.length];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = dy / len;
    const ny = -dx / len;
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;

    const cxMain = mx + nx * depth * drapeSign;
    const cyMain = my + ny * depth * drapeSign;
    const cxOut = mx + nx * (depth + offset) * drapeSign;
    const cyOut = my + ny * (depth + offset) * drapeSign;
    const cxIn = mx + nx * (depth - offset) * drapeSign;
    const cyIn = my + ny * (depth - offset) * drapeSign;

    const dMain = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${cxMain.toFixed(1)} ${cyMain.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    const dOut = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${cxOut.toFixed(1)} ${cyOut.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    const dIn = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${cxIn.toFixed(1)} ${cyIn.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;

    arches += `
      <path d="${dMain}" fill="none" stroke="transparent" stroke-width="${(16 * scale).toFixed(1)}" stroke-linecap="round"/>
      <path d="${dMain}" fill="none" stroke="${dark}" stroke-width="${swDark}" stroke-linecap="round"/>
      <path d="${dMain}" fill="none" stroke="${color}" stroke-width="${swFill}" stroke-linecap="round"/>
      <path d="${dOut}" fill="none" stroke="${light}" stroke-width="${swLight}" stroke-linecap="round"/>
      <path d="${dMain}" fill="none" stroke="${dark}" stroke-width="${swGroove}" stroke-linecap="round" opacity="0.85"/>
      <path d="${dIn}" fill="none" stroke="${light}" stroke-width="${swLight}" stroke-linecap="round"/>`;
  }

  anchors.forEach((p) => {
    rosettes += renderStarRosette(p.x, p.y, 5.8 * scale, color);
  });

  return arches + rosettes;
}

/** 5. Ruffle Border (#125 Petal Nozzle) */
function renderRuffleUnits(pts, size, color) {
  const dark = shadeHex(color, -24);
  const midShadow = shadeHex(color, -12);
  const light = shadeHex(color, 16);
  const rim = shadeHex(color, 26);
  const s = size;

  return pts
    .map((p, idx) => {
      const wave = idx % 2 === 0 ? 1 : -1;
      return `
        <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
          <path d="M ${(-s * 0.72).toFixed(1)} ${(s * 0.56).toFixed(1)}
                   C ${(-s * 0.88).toFixed(1)} ${(-s * 0.18).toFixed(1)}, ${(-s * 0.28).toFixed(1)} ${(-s * 0.92).toFixed(1)}, ${(s * 0.14 * wave).toFixed(1)} ${(-s * 0.84).toFixed(1)}
                   C ${(s * 0.62).toFixed(1)} ${(-s * 0.72).toFixed(1)}, ${(s * 0.82).toFixed(1)} ${(s * 0.08).toFixed(1)}, ${(s * 0.62).toFixed(1)} ${(s * 0.56).toFixed(1)} Z"
            fill="${midShadow}" stroke="${dark}" stroke-width="0.72"/>
          <path d="M ${(-s * 0.52).toFixed(1)} ${(s * 0.52).toFixed(1)}
                   C ${(-s * 0.62).toFixed(1)} ${(-s * 0.22).toFixed(1)}, ${(-s * 0.14).toFixed(1)} ${(-s * 0.84).toFixed(1)}, ${(s * 0.24).toFixed(1)} ${(-s * 0.76).toFixed(1)}
                   C ${(s * 0.66).toFixed(1)} ${(-s * 0.66).toFixed(1)}, ${(s * 0.42).toFixed(1)} ${(s * 0.14).toFixed(1)}, ${(s * 0.34).toFixed(1)} ${(s * 0.54).toFixed(1)} Z"
            fill="${color}" stroke="${dark}" stroke-width="0.72"/>
          <path d="M ${(-s * 0.46).toFixed(1)} ${(-s * 0.18).toFixed(1)}
                   C ${(-s * 0.22).toFixed(1)} ${(-s * 0.82).toFixed(1)}, ${(s * 0.22).toFixed(1)} ${(-s * 0.82).toFixed(1)}, ${(s * 0.48).toFixed(1)} ${(-s * 0.28).toFixed(1)}"
            fill="none" stroke="${rim}" stroke-width="1.35" stroke-linecap="round"/>
          <path d="M ${(s * 0.04).toFixed(1)} ${(-s * 0.48).toFixed(1)} Q ${(s * 0.22).toFixed(1)} 0 ${(s * 0.12).toFixed(1)} ${(s * 0.48).toFixed(1)}"
            fill="none" stroke="${light}" stroke-width="0.85" stroke-linecap="round" opacity="0.85"/>
        </g>`;
    })
    .join('');
}

/** 6. #28 Closed Star Nozzle: Tight deeply grooved 8-point rosette stars with crisp radial swirl ridges */
function renderClosedStar28Units(pts, size, color) {
  const dark = shadeHex(color, -25);
  const deep = shadeHex(color, -34);
  const light = shadeHex(color, 19);
  const rOuter = size * 0.88;
  const rInner = size * 0.5;
  const teeth = 8;

  return pts
    .map((p) => {
      let starPath = '';
      let groovePaths = '';
      let ridgePaths = '';

      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? rOuter : rInner;
        const vx = Math.cos(a) * rad;
        const vy = Math.sin(a) * rad;
        starPath += i === 0 ? `M ${vx.toFixed(1)} ${vy.toFixed(1)}` : ` L ${vx.toFixed(1)} ${vy.toFixed(1)}`;
        if (i % 2 === 1) {
          groovePaths += `<path d="M ${(vx * 0.26).toFixed(1)} ${(vy * 0.26).toFixed(1)} Q ${(vx * 0.64).toFixed(1)} ${(vy * 0.48).toFixed(1)} ${(vx * 1.02).toFixed(1)} ${(vy * 1.02).toFixed(1)}" fill="none" stroke="${deep}" stroke-width="0.72" stroke-linecap="round" opacity="0.75"/>`;
        } else {
          ridgePaths += `<path d="M ${(vx * 0.2).toFixed(1)} ${(vy * 0.2).toFixed(1)} L ${(vx * 0.78).toFixed(1)} ${(vy * 0.78).toFixed(1)}" fill="none" stroke="${light}" stroke-width="0.95" stroke-linecap="round" opacity="0.88"/>`;
        }
      }
      starPath += ' Z';

      return `
        <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
          <path d="${starPath}" fill="${color}" stroke="${dark}" stroke-width="0.82" stroke-linejoin="round"/>
          ${groovePaths}
          ${ridgePaths}
          <circle cx="0" cy="0" r="${(size * 0.2).toFixed(1)}" fill="${light}" stroke="${dark}" stroke-width="0.5"/>
        </g>`;
    })
    .join('');
}

/** 7. E08 Closed Star Nozzle: Jumbo sculptural wide-fluted Lambeth closed-star shells */
function renderClosedStarE08Units(pts, size, color) {
  const dark = shadeHex(color, -24);
  const deep = shadeHex(color, -34);
  const light = shadeHex(color, 19);
  const s = size * 1.06;

  return pts
    .map(
      (p) => `
      <g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})">
        <path d="M ${(-s * 0.94).toFixed(1)} ${(s * 0.28).toFixed(1)}
                 C ${(-s * 1.05).toFixed(1)} ${(-s * 0.62).toFixed(1)}, ${(-s * 0.34).toFixed(1)} ${(-s * 0.98).toFixed(1)}, ${(s * 0.24).toFixed(1)} ${(-s * 0.72).toFixed(1)}
                 C ${(s * 0.78).toFixed(1)} ${(-s * 0.46).toFixed(1)}, ${(s * 1.06).toFixed(1)} ${(s * 0.08).toFixed(1)}, ${(s * 0.94).toFixed(1)} ${(s * 0.48).toFixed(1)}
                 C ${(s * 0.42).toFixed(1)} ${(s * 0.64).toFixed(1)}, ${(-s * 0.62).toFixed(1)} ${(s * 0.62).toFixed(1)}, ${(-s * 0.94).toFixed(1)} ${(s * 0.28).toFixed(1)} Z"
          fill="${color}" stroke="${dark}" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M ${(-s * 0.76).toFixed(1)} ${(-s * 0.08).toFixed(1)} C ${(-s * 0.32).toFixed(1)} ${(-s * 0.76).toFixed(1)}, ${(s * 0.28).toFixed(1)} ${(-s * 0.56).toFixed(1)}, ${(s * 0.76).toFixed(1)} ${(s * 0.14).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M ${(-s * 0.72).toFixed(1)} ${(s * 0.12).toFixed(1)} C ${(-s * 0.24).toFixed(1)} ${(-s * 0.52).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(-s * 0.32).toFixed(1)}, ${(s * 0.8).toFixed(1)} ${(s * 0.26).toFixed(1)}"
          fill="none" stroke="${deep}" stroke-width="1.05" stroke-linecap="round"/>
        <path d="M ${(-s * 0.62).toFixed(1)} ${(s * 0.26).toFixed(1)} C ${(-s * 0.16).toFixed(1)} ${(-s * 0.26).toFixed(1)}, ${(s * 0.34).toFixed(1)} ${(-s * 0.08).toFixed(1)}, ${(s * 0.76).toFixed(1)} ${(s * 0.36).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M ${(-s * 0.48).toFixed(1)} ${(s * 0.4).toFixed(1)} C ${(-s * 0.08).toFixed(1)} ${(-s * 0.04).toFixed(1)}, ${(s * 0.32).toFixed(1)} ${(s * 0.12).toFixed(1)}, ${(s * 0.68).toFixed(1)} ${(s * 0.44).toFixed(1)}"
          fill="none" stroke="${dark}" stroke-width="0.95" stroke-linecap="round"/>
        <path d="M ${(-s * 0.24).toFixed(1)} ${(s * 0.48).toFixed(1)} Q ${(s * 0.16).toFixed(1)} ${(s * 0.28).toFixed(1)} ${(s * 0.56).toFixed(1)} ${(s * 0.48).toFixed(1)}"
          fill="none" stroke="${light}" stroke-width="0.9" stroke-linecap="round"/>
      </g>`
    )
    .join('');
}

/** 8. #3 Tiny Nozzle: Delicate fine-gauge double-strand piped stringwork & micro-dots */
function renderTinyNozzle3Border(anchors, depth, drapeSign, closed, color, scale = 1) {
  const dark = shadeHex(color, -20);
  const light = shadeHex(color, 18);
  const segCount = closed ? anchors.length : anchors.length - 1;
  const thinOuter = (2.6 * scale).toFixed(2);
  const thinFill = (1.85 * scale).toFixed(2);
  const thinLight = (0.7 * scale).toFixed(2);
  const dotR = (2.1 * scale).toFixed(2);
  let strands = '';
  let dots = '';

  for (let i = 0; i < segCount; i++) {
    const p0 = anchors[i];
    const p1 = anchors[(i + 1) % anchors.length];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = dy / len;
    const ny = -dx / len;
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;

    const d1 = depth * 0.68;
    const d2 = depth * 1.24;

    const c1x = mx + nx * d1 * drapeSign;
    const c1y = my + ny * d1 * drapeSign;
    const c2x = mx + nx * d2 * drapeSign;
    const c2y = my + ny * d2 * drapeSign;

    const path1 = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    const path2 = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;

    strands += `
      <path d="${path1}" fill="none" stroke="transparent" stroke-width="14" stroke-linecap="round"/>
      <path d="${path2}" fill="none" stroke="transparent" stroke-width="14" stroke-linecap="round"/>
      <path d="${path1}" fill="none" stroke="${dark}" stroke-width="${thinOuter}" stroke-linecap="round"/>
      <path d="${path1}" fill="none" stroke="${color}" stroke-width="${thinFill}" stroke-linecap="round"/>
      <path d="${path2}" fill="none" stroke="${dark}" stroke-width="${thinOuter}" stroke-linecap="round"/>
      <path d="${path2}" fill="none" stroke="${color}" stroke-width="${thinFill}" stroke-linecap="round"/>
      <path d="${path2}" fill="none" stroke="${light}" stroke-width="${thinLight}" stroke-linecap="round" opacity="0.85"/>`;

    const bx = 0.25 * p0.x + 0.5 * c2x + 0.25 * p1.x;
    const by = 0.25 * p0.y + 0.5 * c2y + 0.25 * p1.y;
    dots += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${(1.5 * scale).toFixed(2)}" fill="${color}" stroke="${dark}" stroke-width="0.55"/>`;
  }

  anchors.forEach((p) => {
    dots += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${dotR}" fill="${color}" stroke="${dark}" stroke-width="0.65"/>`;
  });

  return strands + dots;
}

/** Master Border Dispatcher for Round Top, Heart Top, and uniform-size/length Side Elevation layers */
function renderStyledBorder({
  style,
  placement,
  color,
  zoneId,
  interactive = true,
  cx = 180,
  cy = 176,
  leftX = 78,
  rightX = 282,
  y = 136,
  sag = 0,
  unitScale = 1,
}) {
  let inner = '';

  if (placement === 'round-top') {
    if (style === 'shell') {
      inner = renderShellUnits(sampleCirclePath(cx, cy, 108, 22), 14.5 * unitScale, color);
    } else if (style === 'rope') {
      inner = renderRopeUnits(sampleCirclePath(cx, cy, 108, 28), 13.5 * unitScale, color);
    } else if (style === 'drop') {
      inner = renderDropUnits(sampleCirclePath(cx, cy, 104, 24), 13.5 * unitScale, color);
    } else if (style === 'swag') {
      inner = renderSwagBorder(sampleCirclePath(cx, cy, 100, 12), 20 * unitScale, 1, true, color, unitScale);
    } else if (style === 'closed28') {
      inner = renderClosedStar28Units(sampleCirclePath(cx, cy, 107, 22), 14.5 * unitScale, color);
    } else if (style === 'closedE08') {
      inner = renderClosedStarE08Units(sampleCirclePath(cx, cy, 108, 19), 15.2 * unitScale, color);
    } else if (style === 'tiny3') {
      inner = renderTinyNozzle3Border(sampleCirclePath(cx, cy, 100, 14), 15 * unitScale, 1, true, color, unitScale);
    } else {
      inner = renderRuffleUnits(sampleCirclePath(cx, cy, 107, 32), 13.5 * unitScale, color);
    }
  } else if (placement === 'heart-top') {
    if (style === 'shell') {
      inner = renderShellUnits(sampleHeartPath(cx, cy + 4, 6.72, 26), 13.2 * unitScale, color);
    } else if (style === 'rope') {
      inner = renderRopeUnits(sampleHeartPath(cx, cy + 4, 6.72, 32), 12.2 * unitScale, color);
    } else if (style === 'drop') {
      inner = renderDropUnits(sampleHeartPath(cx, cy + 4, 6.45, 28), 12.2 * unitScale, color);
    } else if (style === 'swag') {
      inner = renderSwagBorder(sampleHeartPath(cx, cy + 4, 6.25, 14), 18 * unitScale, 1, true, color, unitScale);
    } else if (style === 'closed28') {
      inner = renderClosedStar28Units(sampleHeartPath(cx, cy + 4, 6.66, 26), 13.0 * unitScale, color);
    } else if (style === 'closedE08') {
      inner = renderClosedStarE08Units(sampleHeartPath(cx, cy + 4, 6.7, 22), 13.8 * unitScale, color);
    } else if (style === 'tiny3') {
      inner = renderTinyNozzle3Border(sampleHeartPath(cx, cy + 4, 6.25, 16), 13 * unitScale, 1, true, color, unitScale);
    } else {
      inner = renderRuffleUnits(sampleHeartPath(cx, cy + 4, 6.68, 36), 12.4 * unitScale, color);
    }
  } else if (placement === 'side-top' || placement === 'side-bottom') {
    const isBottom = placement === 'side-bottom';
    const xStart = leftX + 4;
    const xEnd = rightX - 4;
    const spanRatio = Math.max(0.8, (xEnd - xStart) / 196);
    if (style === 'shell') {
      inner = renderShellUnits(sampleSideArc(xStart, xEnd, y, sag, Math.round(12 * spanRatio)), 12.6 * unitScale, color);
    } else if (style === 'rope') {
      inner = renderRopeUnits(sampleSideArc(xStart, xEnd, y, sag, Math.round(15 * spanRatio)), 11.8 * unitScale, color);
    } else if (style === 'drop') {
      inner = renderDropUnits(
        sampleSideArc(xStart, xEnd, y + (isBottom ? 0 : 1.5), sag, Math.round(13 * spanRatio)),
        11.4 * unitScale,
        color
      );
    } else if (style === 'swag') {
      inner = renderSwagBorder(
        sampleSideArc(leftX + 2, rightX - 2, y - (isBottom ? 6 : 3), sag, 6),
        14 * unitScale,
        -1,
        false,
        color,
        unitScale * 0.9
      );
    } else if (style === 'closed28') {
      inner = renderClosedStar28Units(
        sampleSideArc(xStart, xEnd, y, sag, Math.round(12 * spanRatio)),
        12.4 * unitScale,
        color
      );
    } else if (style === 'closedE08') {
      inner = renderClosedStarE08Units(
        sampleSideArc(xStart, xEnd, y, sag, Math.round(10 * spanRatio)),
        13.2 * unitScale,
        color
      );
    } else if (style === 'tiny3') {
      inner = renderTinyNozzle3Border(
        sampleSideArc(leftX + 3, rightX - 3, y - (isBottom ? 5 : 2), sag, 7),
        12 * unitScale,
        -1,
        false,
        color,
        unitScale * 0.95
      );
    } else {
      inner = renderRuffleUnits(sampleSideArc(xStart, xEnd, y, sag, Math.round(17 * spanRatio)), 11.8 * unitScale, color);
    }
  }

  return interactive
    ? `<g class="paint-zone" data-zone="${zoneId}">${inner}</g>`
    : `<g>${inner}</g>`;
}

function renderBow(x, y, scale, color) {
  const dark = shadeHex(color, -20);
  const light = shadeHex(color, 14);
  return `
    <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${scale})">
      <path d="M 0 0 C -14 -13, -24 5, -4 6.5 Z" fill="${color}" stroke="${dark}" stroke-width="1"/>
      <path d="M 0 0 C 14 -13, 24 5, 4 6.5 Z" fill="${color}" stroke="${dark}" stroke-width="1"/>
      <path d="M -2 4.5 L -12 22 L -5.5 19.5 L 0 6.5 Z" fill="${color}" stroke="${dark}" stroke-width="0.9"/>
      <path d="M 2 4.5 L 12 22 L 5.5 19.5 L 0 6.5 Z" fill="${color}" stroke="${dark}" stroke-width="0.9"/>
      <circle cx="0" cy="3.2" r="3.8" fill="${light}" stroke="${dark}" stroke-width="0.9"/>
    </g>`;
}

function renderFlower(x, y, r, color) {
  const dark = shadeHex(color, -16);
  let petals = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    petals += `<circle cx="${(Math.cos(a) * r * 0.72).toFixed(1)}" cy="${(Math.sin(a) * r * 0.72).toFixed(1)}" r="${(r * 0.64).toFixed(1)}" fill="${color}" stroke="${dark}" stroke-width="0.6"/>`;
  }
  return `
    <g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
      <ellipse cx="${(-r * 1.15).toFixed(1)}" cy="${(r * 0.45).toFixed(1)}" rx="${(r * 0.68).toFixed(1)}" ry="${(r * 0.34).toFixed(1)}" fill="#9BB899" transform="rotate(-24)"/>
      <ellipse cx="${(r * 1.15).toFixed(1)}" cy="${(r * 0.45).toFixed(1)}" rx="${(r * 0.68).toFixed(1)}" ry="${(r * 0.34).toFixed(1)}" fill="#9BB899" transform="rotate(24)"/>
      ${petals}
      <circle cx="0" cy="0" r="${(r * 0.4).toFixed(1)}" fill="#F6D55C" stroke="#D9A938" stroke-width="0.4"/>
    </g>`;
}

function renderCalendarSvg(calendar, cx, cy, isHeart) {
  const { year, month, day, heartEnabled, heartColor, font, color } = calendar;
  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getFirstDayOfMonth(year, month);
  const totalCells = startDay + daysInMonth;
  const numRows = Math.ceil(totalCells / 7);
  const monthTitle = `${MONTH_NAMES[month]} ${year}`;

  const colStep = isHeart ? 12.6 : 15.2;
  const startX = cx - colStep * 3;
  const titleY = isHeart ? cy - 22 : cy - 35;
  const titleSize = isHeart ? 14 : 16.5;
  const ruleY = titleY + 5.5;
  const weekY = titleY + 14.5;
  const firstRowY = weekY + (numRows >= 6 ? 10.2 : 11.5);
  const rowStep = isHeart ? (numRows >= 6 ? 9.6 : 11) : numRows >= 6 ? 11.4 : 12.8;
  const dayFontSize = isHeart ? 6.8 : 8;
  const weekFontSize = isHeart ? 5.2 : 6;

  let out = '<g data-wafer-calendar="true">';
  out += `
    <text x="${cx}" y="${titleY.toFixed(1)}" text-anchor="middle"
      font-family="'${font}', cursive, serif" font-size="${titleSize}" font-weight="600"
      fill="${color}">${escapeXml(monthTitle)}</text>
    <line x1="${(cx - colStep * 2.8).toFixed(1)}" y1="${ruleY.toFixed(1)}" x2="${(cx + colStep * 2.8).toFixed(1)}" y2="${ruleY.toFixed(1)}"
      stroke="${color}" stroke-width="0.6" opacity="0.32"/>`;

  WEEKDAY_LABELS.forEach((wd, i) => {
    const x = startX + i * colStep;
    out += `
      <text x="${x.toFixed(1)}" y="${weekY.toFixed(1)}" text-anchor="middle"
        font-family="'Quicksand', 'DM Sans', sans-serif" font-size="${weekFontSize}" font-weight="700"
        fill="${color}" opacity="0.72">${wd}</text>`;
  });

  for (let d = 1; d <= daysInMonth; d++) {
    const cellIdx = startDay + (d - 1);
    const col = cellIdx % 7;
    const row = Math.floor(cellIdx / 7);
    const x = startX + col * colStep;
    const y = firstRowY + row * rowStep;
    const isSpecial = d === day;

    if (isSpecial && heartEnabled) {
      const hs = isHeart ? 0.56 : 0.66;
      out += `
        <g transform="translate(${x.toFixed(1)},${(y - 2.1).toFixed(1)}) rotate(-5) scale(${hs})">
          <path d="M 0 -5 C -3 -11, -12 -9, -11 -1 C -10 5, -3 8.5, 0 11.5 C 3 8.5, 10 5, 11 -1 C 12 -9, 3 -11, 0 -5 Z"
            fill="${heartColor}" fill-opacity="0.14" stroke="${heartColor}" stroke-width="1.9"
            stroke-linecap="round" stroke-linejoin="round"/>
        </g>`;
    }

    out += `
      <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle"
        font-family="'Quicksand', 'DM Sans', sans-serif" font-size="${dayFontSize}"
        font-weight="${isSpecial && heartEnabled ? '700' : '600'}"
        fill="${isSpecial && heartEnabled ? heartColor : color}">${d}</text>`;
  }

  out += '</g>';
  return out;
}

function renderMultilineSvgText(cx, cy, text, font, color, size, isHeart) {
  const lines = String(text || '').split(/\r?\n/).slice(0, 4);
  const effectiveSize = isHeart ? Math.max(10, size * 0.86) : size;
  const lineHeight = effectiveSize * 1.28;
  const startY = cy - ((lines.length - 1) * lineHeight) / 2 + effectiveSize * 0.34 + (isHeart ? 6 : 0);

  return lines
    .map(
      (line, i) => `
      <text x="${cx}" y="${(startY + i * lineHeight).toFixed(1)}" text-anchor="middle"
        font-family="'${font}', cursive, serif" font-size="${effectiveSize.toFixed(1)}" font-weight="600"
        fill="${color}">${escapeXml(line)}</text>`
    )
    .join('');
}

/** TOP VIEW: Only the topmost Crown Piping is visible from above (no default pearls) */
function buildTopViewInnerSvg(state) {
  const sizeObj = SIZES[state.shape].find((s) => s.id === state.size) || SIZES[state.shape][0];
  const sc = sizeObj.scale;
  const z = state.zones;
  const cx = 180;
  const cy = 176;
  const isHeart = state.shape === 'heart';
  const isRoundA = !isHeart && state.pipingStyle === 'A';
  const isStyleASingle = isRoundA && state.styleAColorOption === 'single';

  const baseColor = isStyleASingle ? getPaleBaseColor(z.crown) : z.base;
  const crownStyle = isRoundA ? 'shell' : state.crownStyle;

  const boardDark = shadeHex(FIXED_BOARD_COLOR, -13);
  const baseDark = shadeHex(baseColor, -11);

  const burnCenterY = isHeart ? cy + 8 : cy;
  const maxBurnR = isHeart ? 82 : 88;
  const burnR = (state.burnPct / 100) * maxBurnR;
  const burnPathOuter = burnR > 0.5 ? buildBurnPath(cx, burnCenterY, burnR + 2.8) : '';
  const burnPathMid = burnR > 0.5 ? buildBurnPath(cx, burnCenterY, burnR + 0.8) : '';
  const burnPathInner = burnR > 0.5 ? buildBurnPath(cx, burnCenterY, Math.max(1, burnR - 1.2)) : '';

  let content = `
    <defs>
      <radialGradient id="topBoardGrad" cx="42%" cy="38%" r="68%">
        <stop offset="0%" stop-color="${shadeHex(FIXED_BOARD_COLOR, 9)}"/>
        <stop offset="100%" stop-color="${FIXED_BOARD_COLOR}"/>
      </radialGradient>
      <radialGradient id="topBaseGrad" cx="44%" cy="40%" r="65%">
        <stop offset="0%" stop-color="${shadeHex(baseColor, 5)}"/>
        <stop offset="100%" stop-color="${shadeHex(baseColor, -4)}"/>
      </radialGradient>
      <filter id="cakeDropShadow" x="-18%" y="-18%" width="136%" height="136%">
        <feDropShadow dx="0" dy="7" stdDeviation="6.5" flood-color="#2B2623" flood-opacity="0.15"/>
      </filter>
      <clipPath id="waferClipTop">
        ${isHeart ? `<path d="${buildHeartPath(cx, cy + 4, 5.1)}"/>` : `<circle cx="${cx}" cy="${cy}" r="82"/>`}
      </clipPath>
      <mask id="burnHoleMask">
        <rect x="0" y="0" width="360" height="360" fill="white"/>
        ${burnR > 0.5 ? `<path d="${burnPathMid}" fill="black"/>` : ''}
      </mask>
    </defs>

    <!-- Fixed Cake Board (non-editable) -->
    <g>
      <circle cx="180" cy="180" r="165" fill="url(#topBoardGrad)" stroke="${boardDark}" stroke-width="2.4"/>
      <circle cx="180" cy="180" r="158" fill="none" stroke="${shadeHex(FIXED_BOARD_COLOR, -7)}" stroke-width="0.9" stroke-dasharray="3 3"/>
    </g>

    <g transform="translate(180,176) scale(${sc}) translate(-180,-176)" filter="url(#cakeDropShadow)">
  `;

  if (!isHeart) {
    content += `<circle ${
      isStyleASingle ? '' : 'class="paint-zone" data-zone="base"'
    } cx="${cx}" cy="${cy}" r="118" fill="url(#topBaseGrad)" stroke="${baseDark}" stroke-width="1.8"/>`;

    content += renderStyledBorder({
      style: crownStyle,
      placement: 'round-top',
      color: z.crown,
      zoneId: 'crown',
      cx,
      cy,
    });
  } else {
    content += `<path class="paint-zone" data-zone="base" d="${buildHeartPath(cx, cy + 4, 7.25)}" fill="url(#topBaseGrad)" stroke="${baseDark}" stroke-width="1.8"/>`;

    content += renderStyledBorder({
      style: crownStyle,
      placement: 'heart-top',
      color: z.crown,
      zoneId: 'crown',
      cx,
      cy,
    });
  }

  // Burn Away Wafer & Hidden Reveal
  content += '<g clip-path="url(#waferClipTop)">';
  content += `<rect x="${cx - 94}" y="${cy - 94}" width="188" height="188" fill="#FFF8EE"/>`;
  if (state.revealMode === 'photo' && state.revealImage) {
    content += `<image href="${state.revealImage}" x="${cx - 84}" y="${cy - 84}" width="168" height="168" preserveAspectRatio="xMidYMid slice"/>`;
  } else {
    content += renderMultilineSvgText(
      cx,
      cy,
      state.revealMsg.text || 'Hidden Reveal',
      state.revealMsg.font,
      state.revealMsg.color,
      state.revealMsg.size,
      isHeart
    );
  }

  content += '<g mask="url(#burnHoleMask)">';
  content += `<rect x="${cx - 94}" y="${cy - 94}" width="188" height="188" fill="#FFFDF9"/>`;
  if (state.topMode === 'calendar') {
    content += renderCalendarSvg(state.calendar, cx, cy, isHeart);
  } else if (state.topMode === 'message') {
    content += renderMultilineSvgText(
      cx,
      cy,
      state.topMsg.text || 'Make a Wish!',
      state.topMsg.font,
      state.topMsg.color,
      state.topMsg.size,
      isHeart
    );
  } else if (state.topMode === 'photo') {
    if (state.topImage) {
      content += `<image href="${state.topImage}" x="${cx - 84}" y="${cy - 84}" width="168" height="168" preserveAspectRatio="xMidYMid slice"/>`;
    } else {
      content += `
        <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-family="'DM Sans', sans-serif" font-size="11" font-weight="600" fill="#9B8F87">Upload Top Photo</text>
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="'DM Sans', sans-serif" font-size="9" fill="#B5AAA2">in Step 4</text>`;
    }
  }
  content += '</g>';

  if (state.burnPct > 0 && state.burnPct < 100) {
    content += `
      <path d="${burnPathOuter}" fill="none" stroke="#361E10" stroke-width="4.4" stroke-dasharray="6 2.5" opacity="0.88"/>
      <path d="${burnPathMid}" fill="none" stroke="#EA580C" stroke-width="3.2" opacity="0.95"/>
      <path d="${burnPathInner}" fill="none" stroke="#FDE047" stroke-width="1.5"/>`;
  }
  content += '</g>';

  if (state.addons.flower) {
    const fCol = shadeHex(z.crown, -7);
    content += renderFlower(cx - 72, cy - 68, 8.8, fCol);
    content += renderFlower(cx + 76, cy - 60, 7.6, '#FFFDF7');
    content += renderFlower(cx + 68, cy + 72, 8.8, fCol);
    content += renderFlower(cx - 74, cy + 68, 7.2, '#FCE5EC');
  }
  if (state.addons.bow) {
    content += renderBow(cx, cy + (isHeart ? 98 : 110), 0.95, state.addons.bowColor);
  }
  if (state.addons.plaque) {
    const py = isHeart ? cy + 70 : cy + 64;
    content += `
      <g transform="translate(${cx},${py})">
        <rect x="-50" y="-13" width="100" height="26" rx="13" fill="#FFFDF8" stroke="#D5C6B4" stroke-width="1.4"/>
        <rect x="-47" y="-10" width="94" height="20" rx="10" fill="none" stroke="#E8DCCB" stroke-width="0.7"/>
        <text x="0" y="3.8" text-anchor="middle" font-family="'${state.addons.plaqueFont}', serif" font-size="10.5" font-weight="600" fill="${state.addons.plaqueColor}">${escapeXml(state.addons.plaqueText || 'Plaque')}</text>
      </g>`;
  }

  content += '</g>';

  if (state.addons.alphabet && state.addons.alphabetText.trim()) {
    const txt = state.addons.alphabetText.toUpperCase();
    content += `
      <defs>
        <path id="topBoardArc" d="M 46 218 A 140 140 0 0 0 314 218" />
      </defs>
      <text font-family="'Fredoka', 'DM Sans', sans-serif" font-size="13.5" font-weight="600" letter-spacing="3" fill="${state.addons.alphabetColor}">
        <textPath href="#topBoardArc" startOffset="50%" text-anchor="middle">${escapeXml(txt)}</textPath>
      </text>`;
  }

  return content;
}

/** SIDE ELEVATION: Style B reshaped into tall Lambeth vintage silhouette matching reference photo */
function buildSideViewInnerSvg(state) {
  const sizeObj = SIZES[state.shape].find((s) => s.id === state.size) || SIZES[state.shape][0];
  const sc = sizeObj.scale;
  const z = state.zones;
  const isHeart = state.shape === 'heart';
  const isRoundA = !isHeart && state.pipingStyle === 'A';
  const isRoundB = !isHeart && state.pipingStyle === 'B';
  const isStyleASingle = isRoundA && state.styleAColorOption === 'single';

  const baseColor = isStyleASingle ? getPaleBaseColor(z.crown) : z.base;
  const swagColor = isStyleASingle ? WHITE_HEX : z.swags;
  const middleColor = isStyleASingle ? WHITE_HEX : z.middle;

  const crownStyle = isRoundA ? 'shell' : state.crownStyle;
  const middleStyle = isRoundA ? 'shell' : state.middleStyle;
  const rimStyle = isRoundA ? 'shell' : state.rimStyle;
  const bottomBorderStyle = isRoundA ? 'shell' : state.bottomBorderStyle;

  const boardDark = shadeHex(FIXED_BOARD_COLOR, -14);
  const baseDark = shadeHex(baseColor, -11);

  const cakeW = isRoundB ? 184 : 204;
  const cakeH = isRoundB ? 136 : 120;
  const leftX = 180 - cakeW / 2;
  const rightX = 180 + cakeW / 2;
  const topY = isRoundB ? 122 : 136;
  const botY = topY + cakeH;
  const stackStep = isRoundB ? 14 : 13;

  let content = `
    <defs>
      <linearGradient id="sideBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${shadeHex(baseColor, -8)}"/>
        <stop offset="22%" stop-color="${baseColor}"/>
        <stop offset="76%" stop-color="${baseColor}"/>
        <stop offset="100%" stop-color="${shadeHex(baseColor, -10)}"/>
      </linearGradient>
      <filter id="sideDropShadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="5" stdDeviation="4.5" flood-color="#2B2623" flood-opacity="0.13"/>
      </filter>
    </defs>

    <!-- Fixed Cake Board (non-editable) -->
    <g>
      <ellipse cx="180" cy="274" rx="154" ry="20" fill="${shadeHex(FIXED_BOARD_COLOR, -9)}" stroke="${boardDark}" stroke-width="1.8"/>
      <ellipse cx="180" cy="267" rx="154" ry="18" fill="${FIXED_BOARD_COLOR}" stroke="${boardDark}" stroke-width="1.5"/>
    </g>

    <g transform="translate(180,264) scale(${sc}) translate(-180,-264)" filter="url(#sideDropShadow)">
  `;

  if (isHeart) {
    content += `
      <g class="paint-zone" data-zone="base">
        <path d="M ${leftX} ${topY} L ${rightX} ${topY} L ${rightX} ${botY} Q 180 ${botY + 14} ${leftX} ${botY} Z"
          fill="url(#sideBodyGrad)" stroke="${baseDark}" stroke-width="1.5"/>
        <path d="M 180 ${topY + 4} L 180 ${botY + 6}" stroke="${shadeHex(baseColor, -12)}" stroke-width="2" opacity="0.5"/>
      </g>`;
  } else {
    content += `
      <path ${isStyleASingle ? '' : 'class="paint-zone" data-zone="base"'}
        d="M ${leftX} ${topY} L ${rightX} ${topY} L ${rightX} ${botY} Q 180 ${botY + 11} ${leftX} ${botY} Z"
        fill="url(#sideBodyGrad)" stroke="${baseDark}" stroke-width="1.5"/>`;
  }

  content += isStyleASingle ? '<g>' : '<g class="paint-zone" data-zone="swags">';
  if (isRoundA) {
    const upperAnchors = sampleSideArc(leftX + 2, rightX - 2, topY + 22, 2, 5);
    content += renderSwagBorder(upperAnchors, 28, -1, false, swagColor);
    [104, 142, 180, 218, 256].forEach((bx) => {
      if (!isStyleASingle) {
        content += `<circle cx="${bx}" cy="${topY + 80}" r="11" fill="transparent"/>`;
      }
      content += renderStarRosette(bx, topY + 80, 6.2, swagColor);
    });
  } else if (isRoundB) {
    const upperRibbonColor = tintWithWhite(swagColor, 0.35);
    const upperRibbonDark = shadeHex(upperRibbonColor, -18);
    const upperRibbonLight = shadeHex(upperRibbonColor, 14);
    const ribbonAnchors = sampleSideArc(leftX + 2, rightX - 2, topY + 15, 2, 4);
    for (let i = 0; i < ribbonAnchors.length - 1; i++) {
      const p0 = ribbonAnchors[i];
      const p1 = ribbonAnchors[i + 1];
      const mx = (p0.x + p1.x) / 2;
      const my = (p0.y + p1.y) / 2 + 12;
      const dRib = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      content += `
        <path d="${dRib}" fill="none" stroke="transparent" stroke-width="16" stroke-linecap="round"/>
        <path d="${dRib}" fill="none" stroke="${upperRibbonDark}" stroke-width="9.5" stroke-linecap="round"/>
        <path d="${dRib}" fill="none" stroke="${upperRibbonColor}" stroke-width="7.8" stroke-linecap="round"/>
        <path d="${dRib}" fill="none" stroke="${upperRibbonLight}" stroke-width="1.6" stroke-linecap="round"/>`;
    }

    const stringAnchors = [
      { x: leftX + 3, y: topY + 52 },
      { x: leftX + cakeW * 0.31, y: topY + 56 },
      { x: leftX + cakeW * 0.69, y: topY + 56 },
      { x: rightX - 3, y: topY + 52 },
    ];
    content += renderTinyNozzle3Border(stringAnchors, 32, -1, false, swagColor, 1.05);

    const dropColor = tintWithWhite(swagColor, 0.42);
    content += renderVerticalE08Drop(leftX + 6, topY + 52, 0.88, dropColor);
    content += renderVerticalE08Drop(leftX + cakeW * 0.31, topY + 56, 1.0, dropColor);
    content += renderVerticalE08Drop(leftX + cakeW * 0.69, topY + 56, 1.0, dropColor);
    content += renderVerticalE08Drop(rightX - 6, topY + 52, 0.88, dropColor);
  } else {
    const tier1 = [
      { x: leftX + 2, y: topY + 20 },
      { x: 180, y: topY + 24 },
      { x: rightX - 2, y: topY + 20 },
    ];
    const tier2 = [
      { x: leftX + 2, y: topY + 60 },
      { x: 180, y: topY + 64 },
      { x: rightX - 2, y: topY + 60 },
    ];
    content += renderSwagBorder(tier1, 30, -1, false, swagColor);
    content += renderSwagBorder(tier2, 30, -1, false, swagColor);
  }
  content += '</g>';

  const layerScale = isRoundB ? 0.98 : 0.95;

  content += renderStyledBorder({
    style: rimStyle,
    placement: 'side-top',
    color: z.rim,
    zoneId: 'rim',
    interactive: true,
    leftX,
    rightX,
    y: topY + 2,
    sag: 0,
    unitScale: layerScale,
  });

  content += renderStyledBorder({
    style: middleStyle,
    placement: 'side-top',
    color: middleColor,
    zoneId: 'middle',
    interactive: !isStyleASingle,
    leftX,
    rightX,
    y: topY + 2 - stackStep,
    sag: 0,
    unitScale: layerScale,
  });

  content += renderStyledBorder({
    style: crownStyle,
    placement: 'side-top',
    color: z.crown,
    zoneId: 'crown',
    interactive: true,
    leftX,
    rightX,
    y: topY + 2 - stackStep * 2,
    sag: 0,
    unitScale: layerScale,
  });

  content += renderStyledBorder({
    style: bottomBorderStyle,
    placement: 'side-bottom',
    color: z.bottom,
    zoneId: 'bottom',
    interactive: true,
    leftX,
    rightX,
    y: botY + 2,
    sag: isRoundB ? 5 : 6,
    unitScale: layerScale,
  });

  if (state.addons.bow) {
    content += renderBow(leftX + cakeW * 0.25, topY + 46, 0.9, state.addons.bowColor);
    content += renderBow(rightX - cakeW * 0.25, topY + 46, 0.9, state.addons.bowColor);
  }
  if (state.addons.flower) {
    content += renderFlower(leftX + 14, topY - stackStep * 2 - 4, 7.4, shadeHex(z.crown, -7));
    content += renderFlower(rightX - 14, topY - stackStep * 2 - 4, 7.4, '#FFFDF7');
  }
  if (state.addons.plaque) {
    content += `
      <g transform="translate(180,${topY + cakeH * 0.62})">
        <rect x="-50" y="-13" width="100" height="26" rx="13" fill="#FFFDF8" stroke="#D5C6B4" stroke-width="1.4"/>
        <text x="0" y="3.8" text-anchor="middle" font-family="'${state.addons.plaqueFont}', serif" font-size="10.5" font-weight="600" fill="${state.addons.plaqueColor}">${escapeXml(state.addons.plaqueText || 'Plaque')}</text>
      </g>`;
  }

  content += '</g>';

  if (state.addons.alphabet && state.addons.alphabetText.trim()) {
    content += `
      <text x="180" y="282" text-anchor="middle" font-family="'Fredoka', 'DM Sans', sans-serif" font-size="12" font-weight="600" letter-spacing="2.5" fill="${state.addons.alphabetColor}">
        ${escapeXml(state.addons.alphabetText.toUpperCase())}
      </text>`;
  }

  return content;
}

function BorderStyleThumbnail({ style, color }) {
  const inner = useMemo(() => {
    const fill = color || '#F7C8D6';
    if (style === 'shell') {
      return renderShellUnits(sampleSideArc(14, 86, 19, 0, 5), 11, fill);
    }
    if (style === 'rope') {
      return renderRopeUnits(sampleSideArc(12, 88, 17, 0, 7), 10.5, fill);
    }
    if (style === 'drop') {
      return renderDropUnits(sampleSideArc(14, 86, 20, 0, 6), 10.5, fill);
    }
    if (style === 'swag') {
      return renderSwagBorder(sampleSideArc(10, 90, 10, 0, 4), 18, -1, false, fill, 0.9);
    }
    if (style === 'closed28') {
      return renderClosedStar28Units(sampleSideArc(14, 86, 17, 0, 5), 11.2, fill);
    }
    if (style === 'closedE08') {
      return renderClosedStarE08Units(sampleSideArc(15, 85, 19, 0, 4), 12.2, fill);
    }
    if (style === 'tiny3') {
      return renderTinyNozzle3Border(sampleSideArc(10, 90, 9, 0, 4), 17, -1, false, fill, 0.95);
    }
    return renderRuffleUnits(sampleSideArc(12, 88, 19, 0, 8), 10.5, fill);
  }, [style, color]);

  return (
    <svg
      viewBox="0 0 100 32"
      aria-hidden="true"
      className="w-full h-7 rounded-lg bg-cream/75 border border-sand/70 overflow-hidden mb-1"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}

function MiniColorControl({ swatches, value, onChange }) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {swatches.map((hex) => {
        const active = hex.toLowerCase() === String(value).toLowerCase();
        return (
          <button
            key={hex}
            type="button"
            title={hex}
            onClick={() => onChange(hex)}
            className={`w-5 h-5 rounded-full border transition ${
              active
                ? 'ring-2 ring-terracotta ring-offset-1 border-espresso/30 scale-105'
                : 'border-espresso/20 hover:scale-110'
            }`}
            style={{ background: hex }}
          />
        );
      })}
      <input
        type="color"
        value={value}
        title="Custom colour"
        onChange={(e) => onChange(e.target.value)}
        className="w-6 h-6 rounded-md border border-sand cursor-pointer p-0 bg-transparent ml-0.5"
      />
    </div>
  );
}

function loadSvgImage(svgMarkup) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = encoded;
  });
}

export default function BurnAwayBoard() {
  const [state, setState] = useState(createDefaultState);
  const [activeBorderTab, setActiveBorderTab] = useState('crownStyle');
  const [priceOpen, setPriceOpen] = useState(false);
  const [hoverZoneLabel, setHoverZoneLabel] = useState('');
  const [brushSize, setBrushSize] = useState(4);
  const [sketchColor, setSketchColor] = useState('#C86D51');
  const [strokeCount, setStrokeCount] = useState(0);
  const [isBurning, setIsBurning] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Vector Magnifier Loupe State
  const [magnifierEnabled, setMagnifierEnabled] = useState(false);
  const [magnifierZoom, setMagnifierZoom] = useState(2);
  const [magnifier, setMagnifier] = useState(null);

  const priceWrapRef = useRef(null);
  const boardStageRef = useRef(null);
  const canvasRef = useRef(null);
  const strokesRef = useRef([]);
  const drawingRef = useRef(false);
  const burnAnimRef = useRef(null);

  const isRoundA = state.shape === 'round' && state.pipingStyle === 'A';
  const isStyleASingle = isRoundA && state.styleAColorOption === 'single';
  const isStyleAMulti = isRoundA && state.styleAColorOption === 'multi';
  const isNozzleLocked = isRoundA;

  const effectiveBaseColor = isStyleASingle ? getPaleBaseColor(state.zones.crown) : state.zones.base;
  const effectiveMiddleColor = isStyleASingle ? WHITE_HEX : state.zones.middle;
  const effectiveSwagColor = isStyleASingle ? WHITE_HEX : state.zones.swags;

  const tintedColors = useMemo(() => getDistinctTintedColors(state.zones), [state.zones]);
  const extraColorCount = isStyleAMulti ? Math.max(0, tintedColors.length - 1) : 0;
  const extraColorCost = extraColorCount * STYLE_A_EXTRA_COLOR_PRICE;
  const isMultiColor = useMemo(() => {
    if (isStyleASingle) return false;
    if (isStyleAMulti) return true;
    return isMultiColorZones(state.zones);
  }, [isStyleASingle, isStyleAMulti, state.zones]);

  const pushToast = useCallback((text) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  useEffect(() => {
    const linkId = 'burnaway-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = FONT_LINK_HREF;
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (!priceOpen) return undefined;
    const onOutside = (e) => {
      if (priceWrapRef.current && !priceWrapRef.current.contains(e.target)) {
        setPriceOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setPriceOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [priceOpen]);

  useEffect(() => {
    return () => {
      if (burnAnimRef.current) cancelAnimationFrame(burnAnimRef.current);
    };
  }, []);

  // ---------- Canvas Sketch Redraw & Resize ----------

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const stage = boardStageRef.current;
    if (!canvas || !stage) return;

    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    for (const stroke of strokesRef.current) {
      if (!stroke.points || stroke.points.length === 0) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = stroke.tool === 'eraser' ? stroke.size * 2.2 : stroke.size;
      ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = stroke.color;

      ctx.beginPath();
      const first = stroke.points[0];
      ctx.moveTo(first.x * w, first.y * h);
      if (stroke.points.length === 1) {
        ctx.lineTo(first.x * w + 0.1, first.y * h + 0.1);
      } else {
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    redrawCanvas();
    const stage = boardStageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => redrawCanvas());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [redrawCanvas, state.viewMode]);

  const getNormalizedPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handleCanvasPointerDown = (e) => {
    if (state.tool === 'fill') return;
    e.preventDefault();
    canvasRef.current?.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const pt = getNormalizedPoint(e);
    strokesRef.current.push({
      tool: state.tool,
      color: sketchColor,
      size: brushSize,
      points: [pt],
    });
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleCanvasPointerMove = (e) => {
    if (!drawingRef.current || state.tool === 'fill') return;
    e.preventDefault();
    const current = strokesRef.current[strokesRef.current.length - 1];
    if (!current) return;
    current.points.push(getNormalizedPoint(e));
    redrawCanvas();
  };

  const handleCanvasPointerUp = () => {
    drawingRef.current = false;
  };

  const handleUndoSketch = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current.pop();
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleClearSketch = () => {
    strokesRef.current = [];
    setStrokeCount(0);
    redrawCanvas();
  };

  // ---------- Pricing & Summaries ----------

  const pricing = useMemo(() => {
    const sizeObj = SIZES[state.shape].find((s) => s.id === state.size) || SIZES[state.shape][0];
    let total = sizeObj.price;
    const shapeTitle = state.shape === 'heart' ? 'Heart' : 'Round';
    const items = [
      { label: `${shapeTitle} ${sizeObj.label} Burn Away Cake (${sizeObj.serves})`, amount: sizeObj.price },
    ];
    const addonLabels = [];

    if (extraColorCount > 0) {
      total += extraColorCost;
      items.push({
        label: `Style A Multi-Color (${extraColorCount} extra colour${extraColorCount === 1 ? '' : 's'} × HK$${STYLE_A_EXTRA_COLOR_PRICE})`,
        amount: extraColorCost,
      });
      addonLabels.push(
        `Style A Multi-Color: ${tintedColors.length} colours (${extraColorCount} extra × HK$${STYLE_A_EXTRA_COLOR_PRICE} = +HK$${extraColorCost})`
      );
    }

    if (state.addons.flower) {
      total += 60;
      items.push({ label: 'Flower decoration', amount: 60 });
      addonLabels.push('Flower decoration (+HK$60)');
    }
    if (state.addons.bow) {
      total += 40;
      items.push({ label: `Bow / Ribbon (${formatColorLabel(state.addons.bowColor)})`, amount: 40 });
      addonLabels.push(`Bow / Ribbon — ${formatColorLabel(state.addons.bowColor)} (+HK$40)`);
    }
    if (state.addons.plaque) {
      total += 50;
      items.push({ label: `Fondant plaque ("${state.addons.plaqueText || 'Plaque'}")`, amount: 50 });
      addonLabels.push(
        `Fondant plaque: "${state.addons.plaqueText}" (${state.addons.plaqueFont}, ${formatColorLabel(
          state.addons.plaqueColor
        )}) (+HK$50)`
      );
    }

    let letterCount = 0;
    if (state.addons.alphabet) {
      letterCount = (state.addons.alphabetText || '').replace(/\s+/g, '').length;
      const cost = letterCount * 12;
      total += cost;
      items.push({ label: `Fondant alphabet (${letterCount} × $12)`, amount: cost });
      addonLabels.push(
        `Fondant alphabet: "${state.addons.alphabetText.toUpperCase()}" (${letterCount} letters, Fredoka, ${formatColorLabel(
          state.addons.alphabetColor
        )}) (+HK$${cost})`
      );
    }

    if (state.addons.caramel) {
      total += 20;
      items.push({ label: 'Salty Caramel Sauce', amount: 20 });
      addonLabels.push('Salty Caramel Sauce (+HK$20)');
    }
    if (state.addons.ganache) {
      total += 20;
      items.push({ label: 'Chocolate Ganache', amount: 20 });
      addonLabels.push('Chocolate Ganache (+HK$20)');
    }

    return {
      basePrice: sizeObj.price,
      sizeObj,
      total,
      letterCount,
      extraColorCount,
      extraColorCost,
      items,
      addonLabels,
    };
  }, [state.shape, state.size, state.addons, extraColorCount, extraColorCost, tintedColors.length]);

  const shapeTitle = state.shape === 'heart' ? 'Heart' : 'Round';
  const styleLabel =
    state.shape === 'heart'
      ? 'Fixed Heart Piping'
      : isStyleASingle
        ? 'Style A (Single Color & Fixed Shell Nozzle)'
        : isStyleAMulti
          ? 'Style A (Multi-Color & Fixed Shell Nozzle)'
          : 'Style B (Tall Lambeth)';
  const activeFlavour = FLAVOURS.find((f) => f.id === state.flavour) || FLAVOURS[0];
  const crownMeta = getBorderMeta(isRoundA ? 'shell' : state.crownStyle);
  const middleMeta = getBorderMeta(isRoundA ? 'shell' : state.middleStyle);
  const rimMeta = getBorderMeta(isRoundA ? 'shell' : state.rimStyle);
  const bottomBorderMeta = getBorderMeta(isRoundA ? 'shell' : state.bottomBorderStyle);
  const activeLayerMeta =
    BORDER_LAYER_TABS.find((t) => t.key === activeBorderTab) || BORDER_LAYER_TABS[0];

  const colorModeBadgeText = isStyleASingle
    ? 'Single Color • Fixed Shell'
    : isStyleAMulti
      ? extraColorCost > 0
        ? `Multi-Color (+HK$${extraColorCost}) • Fixed Shell`
        : 'Multi-Color (+$20/extra) • Fixed Shell'
      : isMultiColor
        ? 'Multi-Color (Inquire)'
        : '1-Color Standard';

  const topLayerSummary = useMemo(() => {
    if (state.topMode === 'calendar') {
      const monthName = MONTH_NAMES[state.calendar.month];
      return `${monthName} ${state.calendar.year} Calendar (${state.calendar.font}${
        state.calendar.heartEnabled ? `, Heart on ${ordinalSuffix(state.calendar.day)}` : ''
      })`;
    }
    if (state.topMode === 'message') {
      return `Message: "${state.topMsg.text.replace(/\n/g, ' / ')}" (${state.topMsg.font}, ${state.topMsg.size}px)`;
    }
    return `Uploaded Top Photo${state.topImageName ? ` (${state.topImageName})` : ''}`;
  }, [state.topMode, state.calendar, state.topMsg, state.topImageName]);

  // ---------- Color Fill & Style A/B Option Handlers ----------

  const paintZone = useCallback((zoneId) => {
    if (!ALLOWED_ZONE_IDS.has(zoneId)) return;
    setState((prev) => {
      const singleA = prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';

      if (singleA) {
        if (zoneId === 'base' || STYLE_A_SINGLE_LOCKED_WHITE_IDS.has(zoneId)) {
          return prev;
        }
        if (STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
          return {
            ...prev,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(prev.activeColor),
              crown: prev.activeColor,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
      }

      return {
        ...prev,
        zones: {
          ...prev.zones,
          [zoneId]: prev.activeColor,
        },
      };
    });
  }, []);

  const selectSwatch = (hex, name) => {
    setState((prev) => ({
      ...prev,
      tool: 'fill',
      activeColor: hex,
      activeColorName: name || getColorName(hex),
    }));
  };

  const applySingleColorPreset = () => {
    setState((prev) => {
      const singleA = prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';
      return {
        ...prev,
        zones: singleA
          ? {
              base: getPaleBaseColor(prev.activeColor),
              crown: prev.activeColor,
              middle: WHITE_HEX,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              swags: WHITE_HEX,
            }
          : {
              base: WHITE_HEX,
              crown: prev.activeColor,
              middle: prev.activeColor,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              swags: prev.activeColor,
            },
      };
    });
    pushToast(
      isStyleASingle
        ? `Applied ${state.activeColorName} to Crown, Rim & Bottom (Pale base auto-matched; Middle & Swags white)`
        : `Applied ${state.activeColorName} to all piping`
    );
  };

  const handleStyleAColorOption = (option) => {
    setState((prev) => {
      if (option === 'single') {
        const groupedColor =
          prev.zones.crown && prev.zones.crown.toLowerCase() !== WHITE_HEX.toLowerCase()
            ? prev.zones.crown
            : prev.activeColor;
        return {
          ...prev,
          styleAColorOption: 'single',
          ...STYLE_A_FIXED_NOZZLES,
          zones: {
            ...prev.zones,
            base: getPaleBaseColor(groupedColor),
            crown: groupedColor,
            rim: groupedColor,
            bottom: groupedColor,
            middle: WHITE_HEX,
            swags: WHITE_HEX,
          },
        };
      }

      const autoPale = getPaleBaseColor(prev.zones.crown).toLowerCase();
      const baseWasAutoPale = String(prev.zones.base || '').toLowerCase() === autoPale;
      return {
        ...prev,
        styleAColorOption: 'multi',
        ...STYLE_A_FIXED_NOZZLES,
        zones: baseWasAutoPale ? { ...prev.zones, base: WHITE_HEX } : prev.zones,
      };
    });
  };

  const handleShapeChange = (nextShape) => {
    setState((prev) => {
      const validSizes = SIZES[nextShape];
      const sizeStillValid = validSizes.some((s) => s.id === prev.size);
      const next = {
        ...prev,
        shape: nextShape,
        size: sizeStillValid ? prev.size : validSizes[0].id,
      };
      if (nextShape === 'round' && prev.pipingStyle === 'A') {
        if (prev.styleAColorOption === 'single') {
          const groupedColor = prev.zones.crown || prev.activeColor;
          return {
            ...next,
            ...STYLE_A_FIXED_NOZZLES,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(groupedColor),
              crown: groupedColor,
              rim: groupedColor,
              bottom: groupedColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
        return {
          ...next,
          ...STYLE_A_FIXED_NOZZLES,
        };
      }
      return next;
    });
  };

  const handlePipingPreset = (preset) => {
    setState((prev) => {
      if (preset === 'A') {
        if (prev.styleAColorOption === 'single') {
          const groupedColor = prev.zones.crown || prev.activeColor;
          return {
            ...prev,
            pipingStyle: 'A',
            ...STYLE_A_FIXED_NOZZLES,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(groupedColor),
              crown: groupedColor,
              rim: groupedColor,
              bottom: groupedColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
        return {
          ...prev,
          pipingStyle: 'A',
          ...STYLE_A_FIXED_NOZZLES,
        };
      }

      return {
        ...prev,
        pipingStyle: 'B',
        ...STYLE_B_DEFAULT_NOZZLES,
      };
    });
  };

  const updateCalendar = (patch) => {
    setState((prev) => {
      const next = { ...prev.calendar, ...patch };
      const maxDay = getDaysInMonth(next.year, next.month);
      if (next.day > maxDay) next.day = maxDay;
      return { ...prev, calendar: next };
    });
  };

  const handleQuickDateChange = (iso) => {
    const match = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return;
    const year = Math.min(2030, Math.max(2024, Number(match[1])));
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    updateCalendar({ year, month, day });
  };

  const handlePhotoUpload = (target, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (target === 'top') {
        setState((prev) => ({ ...prev, topImage: dataUrl, topImageName: file.name }));
        pushToast('Top wafer photo loaded');
      } else {
        setState((prev) => ({ ...prev, revealImage: dataUrl, revealImageName: file.name }));
        pushToast('Hidden reveal photo loaded');
      }
    };
    reader.readAsDataURL(file);
  };

  // ---------- Burn Animation ----------

  const stopBurnAnimation = useCallback(() => {
    if (burnAnimRef.current) {
      cancelAnimationFrame(burnAnimRef.current);
      burnAnimRef.current = null;
    }
    setIsBurning(false);
  }, []);

  const handleToggleBurnAnimation = () => {
    if (isBurning) {
      stopBurnAnimation();
      return;
    }

    if (state.burnPct >= 99) {
      setState((prev) => ({ ...prev, burnPct: 0 }));
      return;
    }

    setIsBurning(true);
    const startPct = state.burnPct;
    const durationMs = Math.max(800, ((100 - startPct) / 100) * 2600);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const nextPct = Math.round(startPct + (100 - startPct) * eased);
      setState((prev) => ({ ...prev, burnPct: nextPct }));

      if (t < 1) {
        burnAnimRef.current = requestAnimationFrame(step);
      } else {
        burnAnimRef.current = null;
        setIsBurning(false);
      }
    };

    burnAnimRef.current = requestAnimationFrame(step);
  };

  const handleResetDesign = () => {
    stopBurnAnimation();
    strokesRef.current = [];
    setStrokeCount(0);
    setMagnifier(null);
    setState(createDefaultState());
    redrawCanvas();
    pushToast('Design reset to defaults');
  };

  // ---------- SVG Interaction & Vector Magnifier Delegation ----------

  const handleToggleMagnifier = () => {
    setMagnifierEnabled((prev) => {
      const next = !prev;
      if (next) {
        setState((s) => (s.tool === 'fill' ? s : { ...s, tool: 'fill' }));
      } else {
        setMagnifier(null);
      }
      return next;
    });
  };

  const handleSvgMouseMove = (view, e) => {
    if (magnifierEnabled && state.tool === 'fill') {
      const svgEl = e.currentTarget;
      const stageEl = boardStageRef.current;
      if (svgEl && stageEl) {
        const svgRect = svgEl.getBoundingClientRect();
        const stageRect = stageEl.getBoundingClientRect();
        const svgX = Math.max(0, Math.min(360, ((e.clientX - svgRect.left) / Math.max(1, svgRect.width)) * 360));
        const svgY = Math.max(0, Math.min(360, ((e.clientY - svgRect.top) / Math.max(1, svgRect.height)) * 360));
        setMagnifier({
          view,
          svgX,
          svgY,
          stageX: e.clientX - stageRect.left,
          stageY: e.clientY - stageRect.top,
          stageW: stageRect.width,
          stageH: stageRect.height,
        });
      }
    } else if (magnifier) {
      setMagnifier(null);
    }

    if (state.tool !== 'fill') {
      if (hoverZoneLabel) setHoverZoneLabel('');
      return;
    }
    const zoneEl = e.target?.closest?.('.paint-zone');
    const zoneId = zoneEl?.getAttribute?.('data-zone');
    if (!zoneId) {
      setHoverZoneLabel('');
      return;
    }
    if (isStyleASingle && STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
      setHoverZoneLabel('Crown + Rim + Bottom (+ Auto Pale Base)');
      return;
    }
    const found = ZONES.find((z) => z.id === zoneId);
    setHoverZoneLabel(found ? found.label : '');
  };

  const handleSvgMouseLeave = () => {
    setHoverZoneLabel('');
    setMagnifier(null);
  };

  const handleSvgClick = (e) => {
    if (state.tool !== 'fill') return;
    const zoneEl = e.target?.closest?.('.paint-zone');
    const zoneId = zoneEl?.getAttribute?.('data-zone');
    if (zoneId && ALLOWED_ZONE_IDS.has(zoneId)) {
      e.stopPropagation();
      paintZone(zoneId);
    }
  };

  // ---------- Kept Export Functions (WhatsApp Summary & PNG Spec) ----------

  const buildWhatsAppSummary = () => {
    const sideSwagDesc = getSideSwagsPatternDesc(state.shape, state.pipingStyle);

    const colorModeLine = isStyleASingle
      ? 'Style A — Single Color & Fixed Shell Nozzle (Crown + Rim + Bottom grouped; Cake Base auto pale tint; Middle & Swags fixed White)'
      : isStyleAMulti
        ? `Style A — Multi-Color & Fixed Shell Nozzle (${tintedColors.length} tinted colour${tintedColors.length === 1 ? '' : 's'}, ${
            extraColorCount > 0
              ? `${extraColorCount} extra × HK$${STYLE_A_EXTRA_COLOR_PRICE} = +HK$${extraColorCost}`
              : '1st colour included, +HK$0'
          })`
        : isMultiColor
          ? 'Multi-Color Custom (Inquire for quote)'
          : '1-Color Standard';

    const pipingAndColorLines = [
      `  • Cake Base: ${formatColorLabel(effectiveBaseColor)}${
        isStyleASingle ? ' [Auto Pale Tint of Piping]' : ''
      }`,
      `  • Crown Piping (Top): ${crownMeta.name} (${crownMeta.nozzle}) — ${formatColorLabel(state.zones.crown)}${
        isStyleASingle ? ' [Grouped w/ Rim & Bottom]' : ''
      }`,
      `  • Middle Piping (Mid): ${middleMeta.name} (${middleMeta.nozzle}) — ${formatColorLabel(
        effectiveMiddleColor
      )}${isStyleASingle ? ' [Fixed White]' : ''}`,
      `  • Rim Piping (Lower): ${rimMeta.name} (${rimMeta.nozzle}) — ${formatColorLabel(state.zones.rim)}${
        isStyleASingle ? ' [Grouped w/ Crown & Bottom]' : ''
      }`,
      `  • Bottom Border: ${bottomBorderMeta.name} (${bottomBorderMeta.nozzle}) — ${formatColorLabel(state.zones.bottom)}${
        isStyleASingle ? ' [Grouped w/ Crown & Rim]' : ''
      }`,
      `  • Side Swags: ${sideSwagDesc} — ${formatColorLabel(effectiveSwagColor)}${
        isStyleASingle ? ' [Fixed White]' : ''
      }`,
      `  • Cake Board: ${FIXED_BOARD_COLOR} (fixed)`,
    ];

    const topDesignLines = [];
    if (state.topMode === 'calendar') {
      const mName = MONTH_NAMES[state.calendar.month];
      topDesignLines.push(
        `  • Design Type: Full Month Calendar`,
        `  • Month & Year: ${mName} ${state.calendar.year}`,
        `  • Special Date: ${mName} ${ordinalSuffix(state.calendar.day)}, ${state.calendar.year} (${toIsoDate(
          state.calendar.year,
          state.calendar.month,
          state.calendar.day
        )})`,
        `  • Heart Highlight: ${
          state.calendar.heartEnabled
            ? `Yes (Circled on ${ordinalSuffix(state.calendar.day)}) — Heart Colour: ${formatColorLabel(state.calendar.heartColor)}`
            : 'Off (No heart circle)'
        }`,
        `  • Heading Font: ${state.calendar.font} | Grid Font: Quicksand`,
        `  • Text Colour: ${formatColorLabel(state.calendar.color)}`
      );
    } else if (state.topMode === 'message') {
      topDesignLines.push(
        `  • Design Type: Custom Message`,
        `  • Wording: "${(state.topMsg.text || '').replace(/\r?\n/g, ' / ')}"`,
        `  • Font: ${state.topMsg.font} (${state.topMsg.size}px)`,
        `  • Text Colour: ${formatColorLabel(state.topMsg.color)}`
      );
    } else {
      topDesignLines.push(
        `  • Design Type: Custom Uploaded Photo`,
        `  • File: ${state.topImage ? state.topImageName || 'Uploaded image' : 'Pending photo upload'}`
      );
    }

    const revealDesignLines = [];
    if (state.revealMode === 'message') {
      revealDesignLines.push(
        `  • Design Type: Reveal Message`,
        `  • Wording: "${(state.revealMsg.text || '').replace(/\r?\n/g, ' / ')}"`,
        `  • Font: ${state.revealMsg.font} (${state.revealMsg.size}px)`,
        `  • Text Colour: ${formatColorLabel(state.revealMsg.color)}`
      );
    } else {
      revealDesignLines.push(
        `  • Design Type: Uploaded Reveal Photo`,
        `  • File: ${state.revealImage ? state.revealImageName || 'Uploaded image' : 'Pending photo upload'}`
      );
    }

    const detailedAddons = [];
    if (state.addons.flower) {
      detailedAddons.push(
        `  • Flower Decoration (+HK$60) — Matching ${formatColorLabel(state.zones.crown)} & Ivory/Blush blooms`
      );
    }
    if (state.addons.bow) {
      detailedAddons.push(
        `  • Bow / Ribbon Decoration (+HK$40) — Ribbon Colour: ${formatColorLabel(state.addons.bowColor)}`
      );
    }
    if (state.addons.plaque) {
      detailedAddons.push(
        `  • Fondant Plaque (+HK$50) — Wording: "${state.addons.plaqueText || 'Plaque'}" | Font: ${
          state.addons.plaqueFont
        } | Text Colour: ${formatColorLabel(state.addons.plaqueColor)}`
      );
    }
    if (state.addons.alphabet) {
      const letters = (state.addons.alphabetText || '').toUpperCase();
      const cost = pricing.letterCount * 12;
      detailedAddons.push(
        `  • Fondant Alphabet on Board (+HK$${cost}) — Text: "${letters}" (${pricing.letterCount} letters × HK$12) | Font: Fredoka | Colour: ${formatColorLabel(
          state.addons.alphabetColor
        )}`
      );
    }
    if (state.addons.caramel) detailedAddons.push('  • Salty Caramel Sauce (+HK$20)');
    if (state.addons.ganache) detailedAddons.push('  • Chocolate Ganache (+HK$20)');

    const penStrokes = strokesRef.current.filter((s) => s.tool === 'pen');
    const sketchColors = Array.from(new Set(penStrokes.map((s) => String(s.color || '').toUpperCase())));

    const priceLines = pricing.items.map(
      (item) => `  • ${item.label}: HK$${item.amount.toLocaleString()}`
    );

    return [
      '🎂 *Twenty Nine Cake Studio — Burn Away Cake Spec*',
      '',
      '*1. CAKE BASE & FLAVOUR*',
      `  • Shape & Size: ${shapeTitle} ${state.size} (${pricing.sizeObj.serves})`,
      `  • Flavour: ${activeFlavour.name} — ${activeFlavour.desc}`,
      '',
      '*2. PIPING DESIGN, NOZZLES & EXACT COLOURS*',
      `  • Piping Preset: ${styleLabel}`,
      `  • Colour Option: ${colorModeLine}`,
      ...pipingAndColorLines,
      '',
      '*3. TOP WAFER PAPER (BURN AWAY LAYER)*',
      ...topDesignLines,
      '',
      '*4. HIDDEN REVEAL LAYER (UNDERNEATH)*',
      ...revealDesignLines,
      '',
      '*5. ADD-ONS & DECORATIONS*',
      ...(detailedAddons.length > 0 ? detailedAddons : ['  • None']),
      ...(penStrokes.length > 0
        ? [
            '',
            '*6. FREEHAND SKETCH NOTES ON BOARD*',
            `  • ${penStrokes.length} hand-drawn stroke${penStrokes.length === 1 ? '' : 's'} (Ink: ${sketchColors
              .map(formatColorLabel)
              .join(', ')}) — see attached PNG spec`,
          ]
        : []),
      '',
      '*PRICE BREAKDOWN*',
      ...priceLines,
      `💰 *Estimated Total: HK$${pricing.total.toLocaleString()}*`,
      '🔥 Includes a complimentary box of matches.',
    ].join('\n');
  };

  // Kept in codebase for future use / programmatic trigger
  const handleCopySpec = async () => {
    const summary = buildWhatsAppSummary();
    try {
      await navigator.clipboard.writeText(summary);
      pushToast('Full WhatsApp summary copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summary;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      pushToast('Full WhatsApp summary copied!');
    }
  };

  const topSvgInner = useMemo(() => buildTopViewInnerSvg(state), [state]);
  const sideSvgInner = useMemo(() => buildSideViewInnerSvg(state), [state]);
  const magTopSvgInner = useMemo(() => prefixSvgIds(topSvgInner, 'magTop_'), [topSvgInner]);
  const magSideSvgInner = useMemo(() => prefixSvgIds(sideSvgInner, 'magSide_'), [sideSvgInner]);

  // Kept in codebase for future use / programmatic trigger
  const handleDownloadPng = async () => {
    try {
      const usedFonts = [
        state.topMode === 'calendar' ? state.calendar.font : null,
        state.topMode === 'calendar' ? 'Quicksand' : null,
        state.topMode === 'message' ? state.topMsg.font : null,
        state.revealMode === 'message' ? state.revealMsg.font : null,
        state.addons.plaque ? state.addons.plaqueFont : null,
        state.addons.alphabet ? 'Fredoka' : null,
      ].filter(Boolean);

      const [embeddedFontCss] = await Promise.all([
        buildEmbeddedFontCss(usedFonts),
        document.fonts
          ? Promise.allSettled(
              Array.from(new Set(usedFonts)).map((f) => document.fonts.load(`600 18px '${f}'`))
            )
          : Promise.resolve(),
      ]);

      const fontStyleTag = embeddedFontCss ? `<defs><style>${embeddedFontCss}</style></defs>` : '';
      const topMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 360 360">${fontStyleTag}${topSvgInner}</svg>`;
      const sideMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 360 360">${fontStyleTag}${sideSvgInner}</svg>`;

      const [topImg, sideImg] = await Promise.all([loadSvgImage(topMarkup), loadSvgImage(sideMarkup)]);

      const outW = 1400;
      const outH = 1520;
      const outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      const ctx = outCanvas.getContext('2d');
      if (!ctx) return;

      const drawDot = (x, y, hex, r = 6.5) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = hex || '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(43,38,35,0.32)';
        ctx.stroke();
        ctx.restore();
      };

      const drawWrapped = (text, x, y, maxW, lineH, font, color = '#2B2623') => {
        ctx.font = font;
        ctx.fillStyle = color;
        const paragraphs = String(text || '').split(/\r?\n/);
        let curY = y;
        for (const para of paragraphs) {
          const words = para.split(/\s+/);
          let line = '';
          for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width > maxW && line) {
              ctx.fillText(line, x, curY);
              line = word;
              curY += lineH;
            } else {
              line = test;
            }
          }
          if (line) {
            ctx.fillText(line, x, curY);
            curY += lineH;
          }
        }
        return curY;
      };

      const drawSectionHeading = (title, x, y, w) => {
        ctx.fillStyle = '#C86D51';
        ctx.font = 'bold 13px "DM Sans", sans-serif';
        ctx.fillText(title.toUpperCase(), x, y);
        ctx.strokeStyle = '#E6DDD0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y + 7);
        ctx.lineTo(x + w, y + 7);
        ctx.stroke();
        return y + 26;
      };

      ctx.fillStyle = '#FAF7F2';
      ctx.fillRect(0, 0, outW, outH);

      ctx.fillStyle = '#2B2623';
      ctx.fillRect(0, 0, outW, 108);
      ctx.fillStyle = '#FAF7F2';
      ctx.font = 'bold 34px "Playfair Display", Georgia, serif';
      ctx.fillText('Twenty Nine Cake Studio', 48, 54);
      ctx.font = '500 16px "DM Sans", sans-serif';
      ctx.fillStyle = '#E6DDD0';
      ctx.fillText(
        `Burn Away Cake Full Design Specification${
          state.burnPct > 0 ? `  •  Burn Preview: ${state.burnPct}%` : ''
        }`,
        48,
        84
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = '#F7C8D6';
      ctx.font = 'bold 34px "JetBrains Mono", monospace';
      ctx.fillText(`HK$${pricing.total.toLocaleString()}`, outW - 48, 58);
      ctx.fillStyle = '#E6DDD0';
      ctx.font = '500 15px "DM Sans", sans-serif';
      ctx.fillText(`${shapeTitle} ${state.size} (${pricing.sizeObj.serves}) • ${styleLabel}`, outW - 48, 85);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E6DDD0';
      ctx.lineWidth = 2;
      ctx.fillRect(48, 132, outW - 96, 544);
      ctx.strokeRect(48, 132, outW - 96, 544);

      ctx.fillStyle = '#7A6F67';
      ctx.font = 'bold 14px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TOP VIEW (CROWN PIPING & WAFER DESIGN)', 385, 166);
      ctx.fillText('SIDE ELEVATION (3 STACKED TOP LAYERS, SWAGS & BOTTOM)', 1015, 166);
      ctx.textAlign = 'left';

      ctx.drawImage(topImg, 145, 178, 480, 480);
      ctx.drawImage(sideImg, 775, 178, 480, 480);

      if (canvasRef.current && strokesRef.current.length > 0) {
        ctx.drawImage(canvasRef.current, 48, 132, outW - 96, 544);
      }

      const cardY = 700;
      const cardH = 768;
      const colW = 640;
      const leftX = 48;
      const rightX = 712;

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E6DDD0';
      ctx.lineWidth = 1.8;
      ctx.fillRect(leftX, cardY, colW, cardH);
      ctx.strokeRect(leftX, cardY, colW, cardH);
      ctx.fillRect(rightX, cardY, colW, cardH);
      ctx.strokeRect(rightX, cardY, colW, cardH);

      const lx = leftX + 26;
      const lw = colW - 52;
      let ly = cardY + 34;

      ly = drawSectionHeading('1. Cake Base & Flavour', lx, ly, lw);
      ly = drawWrapped(
        `Shape & Size: ${shapeTitle} ${state.size} (${pricing.sizeObj.serves})`,
        lx,
        ly,
        lw,
        21,
        'bold 14.5px "DM Sans", sans-serif'
      );
      ly = drawWrapped(
        `Flavour: ${activeFlavour.name} — ${activeFlavour.desc}`,
        lx,
        ly + 2,
        lw,
        20,
        '500 13.5px "DM Sans", sans-serif',
        '#57534E'
      );

      ly += 14;
      ly = drawSectionHeading('2. Piping Layers, Nozzles & Exact Colours', lx, ly, lw);
      ly = drawWrapped(`Preset: ${styleLabel}`, lx, ly, lw, 20, 'bold 13.5px "DM Sans", sans-serif');
      ly = drawWrapped(
        `Colour Option: ${colorModeBadgeText}`,
        lx,
        ly + 1,
        lw,
        19,
        '500 12.5px "DM Sans", sans-serif',
        '#7A6F67'
      );
      ly += 8;

      const zoneSpecRows = [
        {
          label: 'Cake Base',
          detail: 'Smooth buttercream coat',
          hex: effectiveBaseColor,
          tag: isStyleASingle ? 'Auto Pale Tint of Piping' : '',
        },
        {
          label: 'Crown Piping (Top)',
          detail: `${crownMeta.name} (${crownMeta.nozzle})`,
          hex: state.zones.crown,
          tag: isStyleASingle ? 'Grouped w/ Rim & Bottom' : '',
        },
        {
          label: 'Middle Piping (Mid)',
          detail: `${middleMeta.name} (${middleMeta.nozzle})`,
          hex: effectiveMiddleColor,
          tag: isStyleASingle ? 'Fixed White' : '',
        },
        {
          label: 'Rim Piping (Lower)',
          detail: `${rimMeta.name} (${rimMeta.nozzle})`,
          hex: state.zones.rim,
          tag: isStyleASingle ? 'Grouped w/ Crown & Bottom' : '',
        },
        {
          label: 'Bottom Border',
          detail: `${bottomBorderMeta.name} (${bottomBorderMeta.nozzle})`,
          hex: state.zones.bottom,
          tag: isStyleASingle ? 'Grouped w/ Crown & Rim' : '',
        },
        {
          label: 'Side Swags',
          detail: getSideSwagsPatternDesc(state.shape, state.pipingStyle),
          hex: effectiveSwagColor,
          tag: isStyleASingle ? 'Fixed White' : '',
        },
      ];

      for (const row of zoneSpecRows) {
        drawDot(lx + 9, ly - 4, row.hex, 7);
        ctx.fillStyle = '#2B2623';
        ctx.font = 'bold 13.5px "DM Sans", sans-serif';
        ctx.fillText(`${row.label}: ${row.detail}`, lx + 24, ly);

        ctx.fillStyle = '#57534E';
        ctx.font = '500 12px "JetBrains Mono", monospace';
        ctx.fillText(
          `${formatColorLabel(row.hex)}${row.tag ? `  •  ${row.tag}` : ''}`,
          lx + 24,
          ly + 17
        );
        ly += 44;
      }

      drawDot(lx + 9, ly - 4, FIXED_BOARD_COLOR, 6);
      ctx.fillStyle = '#7A6F67';
      ctx.font = '500 12px "DM Sans", sans-serif';
      ctx.fillText(`Cake Board: ${FIXED_BOARD_COLOR} (fixed)`, lx + 24, ly);
      ly += 28;

      ly = drawSectionHeading('3. Freehand Sketch Annotations', lx, ly, lw);
      const penStrokes = strokesRef.current.filter((s) => s.tool === 'pen');
      if (penStrokes.length > 0) {
        const sketchColors = Array.from(new Set(penStrokes.map((s) => String(s.color || '').toUpperCase())));
        ly = drawWrapped(
          `${penStrokes.length} custom sketch stroke${penStrokes.length === 1 ? '' : 's'} drawn directly on the cake preview above.`,
          lx,
          ly,
          lw,
          20,
          '500 13px "DM Sans", sans-serif'
        );
        drawWrapped(
          `Sketch Ink: ${sketchColors.map(formatColorLabel).join(', ')}`,
          lx,
          ly + 2,
          lw,
          19,
          '500 12px "JetBrains Mono", monospace',
          '#57534E'
        );
      } else {
        drawWrapped('None (no freehand strokes drawn).', lx, ly, lw, 20, '500 13px "DM Sans", sans-serif', '#7A6F67');
      }

      const rx = rightX + 26;
      const rw = colW - 52;
      let ry = cardY + 34;

      ry = drawSectionHeading('4. Top Wafer Paper Design (Burn Away Layer)', rx, ry, rw);
      if (state.topMode === 'calendar') {
        const mName = MONTH_NAMES[state.calendar.month];
        ry = drawWrapped(
          `Full Month Calendar: ${mName} ${state.calendar.year}`,
          rx,
          ry,
          rw,
          21,
          'bold 14px "DM Sans", sans-serif'
        );
        ry = drawWrapped(
          `Special Date: ${mName} ${ordinalSuffix(state.calendar.day)}, ${state.calendar.year} (${toIsoDate(
            state.calendar.year,
            state.calendar.month,
            state.calendar.day
          )})`,
          rx,
          ry + 1,
          rw,
          20,
          '500 13px "DM Sans", sans-serif',
          '#57534E'
        );

        ctx.fillStyle = '#2B2623';
        ctx.font = 'bold 12.5px "DM Sans", sans-serif';
        ctx.fillText(`Heading Font: ${state.calendar.font}  |  Grid: Quicksand`, rx, ry + 3);
        ry += 24;
        ctx.fillStyle = state.calendar.color;
        ctx.font = `600 20px '${state.calendar.font}', Georgia, serif`;
        ctx.fillText(`${mName} ${state.calendar.year}`, rx, ry + 2);
        ry += 24;

        drawDot(rx + 8, ry - 4, state.calendar.color, 6.5);
        ctx.fillStyle = '#2B2623';
        ctx.font = '500 12px "JetBrains Mono", monospace';
        ctx.fillText(`Text: ${formatColorLabel(state.calendar.color)}`, rx + 22, ry);
        ry += 22;

        if (state.calendar.heartEnabled) {
          drawDot(rx + 8, ry - 4, state.calendar.heartColor, 6.5);
          ctx.fillStyle = '#2B2623';
          ctx.font = '500 12px "JetBrains Mono", monospace';
          ctx.fillText(
            `Heart Circle on ${ordinalSuffix(state.calendar.day)}: ${formatColorLabel(state.calendar.heartColor)}`,
            rx + 22,
            ry
          );
        } else {
          ctx.fillStyle = '#7A6F67';
          ctx.font = '500 12px "DM Sans", sans-serif';
          ctx.fillText('Heart Highlight: Off', rx, ry);
        }
        ry += 22;
      } else if (state.topMode === 'message') {
        ry = drawWrapped(
          `Custom Message: "${(state.topMsg.text || '').replace(/\r?\n/g, ' / ')}"`,
          rx,
          ry,
          rw,
          20,
          'bold 13.5px "DM Sans", sans-serif'
        );
        ctx.fillStyle = '#57534E';
        ctx.font = '500 12.5px "DM Sans", sans-serif';
        ctx.fillText(`Font: ${state.topMsg.font}  •  Size: ${state.topMsg.size}px`, rx, ry + 3);
        ry += 24;

        ctx.fillStyle = state.topMsg.color;
        ctx.font = `600 19px '${state.topMsg.font}', Georgia, serif`;
        const sampleTop = (state.topMsg.text || 'Make a Wish!').split(/\r?\n/)[0].slice(0, 34);
        ctx.fillText(sampleTop, rx, ry + 2);
        ry += 24;

        drawDot(rx + 8, ry - 4, state.topMsg.color, 6.5);
        ctx.fillStyle = '#2B2623';
        ctx.font = '500 12px "JetBrains Mono", monospace';
        ctx.fillText(`Colour: ${formatColorLabel(state.topMsg.color)}`, rx + 22, ry);
        ry += 22;
      } else {
        ry = drawWrapped(
          `Uploaded Top Photo: ${state.topImage ? state.topImageName || 'Image loaded' : 'Not uploaded yet'}`,
          rx,
          ry,
          rw,
          20,
          'bold 13.5px "DM Sans", sans-serif'
        );
        ry += 10;
      }

      ry += 8;
      ry = drawSectionHeading('5. Hidden Reveal Layer (Underneath)', rx, ry, rw);
      if (state.revealMode === 'message') {
        ry = drawWrapped(
          `Reveal Message: "${(state.revealMsg.text || '').replace(/\r?\n/g, ' / ')}"`,
          rx,
          ry,
          rw,
          20,
          'bold 13.5px "DM Sans", sans-serif'
        );
        ctx.fillStyle = '#57534E';
        ctx.font = '500 12.5px "DM Sans", sans-serif';
        ctx.fillText(`Font: ${state.revealMsg.font}  •  Size: ${state.revealMsg.size}px`, rx, ry + 3);
        ry += 24;

        ctx.fillStyle = state.revealMsg.color;
        ctx.font = `600 19px '${state.revealMsg.font}', Georgia, serif`;
        const sampleRev = (state.revealMsg.text || 'Happy Birthday!').split(/\r?\n/)[0].slice(0, 34);
        ctx.fillText(sampleRev, rx, ry + 2);
        ry += 24;

        drawDot(rx + 8, ry - 4, state.revealMsg.color, 6.5);
        ctx.fillStyle = '#2B2623';
        ctx.font = '500 12px "JetBrains Mono", monospace';
        ctx.fillText(`Colour: ${formatColorLabel(state.revealMsg.color)}`, rx + 22, ry);
        ry += 22;
      } else {
        ry = drawWrapped(
          `Uploaded Reveal Photo: ${state.revealImage ? state.revealImageName || 'Image loaded' : 'Not uploaded yet'}`,
          rx,
          ry,
          rw,
          20,
          'bold 13.5px "DM Sans", sans-serif'
        );
        ry += 10;
      }

      ry += 8;
      ry = drawSectionHeading('6. Add-Ons & Itemized Estimate', rx, ry, rw);

      const addonDetailRows = [];
      if (extraColorCount > 0) {
        addonDetailRows.push({
          text: `Style A Multi-Color (${extraColorCount} extra × HK$${STYLE_A_EXTRA_COLOR_PRICE})`,
          sub: tintedColors.map(formatColorLabel).join(', '),
          hex: tintedColors[1] || state.activeColor,
          amount: extraColorCost,
        });
      }
      if (state.addons.flower) {
        addonDetailRows.push({
          text: 'Flower Decoration',
          sub: `Matches ${formatColorLabel(state.zones.crown)} & Ivory/Blush`,
          hex: state.zones.crown,
          amount: 60,
        });
      }
      if (state.addons.bow) {
        addonDetailRows.push({
          text: 'Bow / Ribbon Decoration',
          sub: `Ribbon Colour: ${formatColorLabel(state.addons.bowColor)}`,
          hex: state.addons.bowColor,
          amount: 40,
        });
      }
      if (state.addons.plaque) {
        addonDetailRows.push({
          text: `Fondant Plaque: "${state.addons.plaqueText || 'Plaque'}"`,
          sub: `Font: ${state.addons.plaqueFont} • ${formatColorLabel(state.addons.plaqueColor)}`,
          hex: state.addons.plaqueColor,
          amount: 50,
        });
      }
      if (state.addons.alphabet) {
        addonDetailRows.push({
          text: `Fondant Alphabet: "${(state.addons.alphabetText || '').toUpperCase()}" (${pricing.letterCount} × $12)`,
          sub: `Font: Fredoka • ${formatColorLabel(state.addons.alphabetColor)}`,
          hex: state.addons.alphabetColor,
          amount: pricing.letterCount * 12,
        });
      }
      if (state.addons.caramel) {
        addonDetailRows.push({ text: 'Salty Caramel Sauce', sub: '', hex: null, amount: 20 });
      }
      if (state.addons.ganache) {
        addonDetailRows.push({ text: 'Chocolate Ganache', sub: '', hex: null, amount: 20 });
      }

      ctx.fillStyle = '#2B2623';
      ctx.font = 'bold 13px "DM Sans", sans-serif';
      ctx.fillText(`Base Cake (${shapeTitle} ${state.size})`, rx, ry);
      ctx.textAlign = 'right';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText(`HK$${pricing.basePrice.toLocaleString()}`, rx + rw, ry);
      ctx.textAlign = 'left';
      ry += 22;

      if (addonDetailRows.length === 0) {
        ctx.fillStyle = '#7A6F67';
        ctx.font = '500 12.5px "DM Sans", sans-serif';
        ctx.fillText('No optional add-ons selected.', rx, ry);
        ry += 22;
      } else {
        for (const a of addonDetailRows) {
          if (ry > cardY + cardH - 86) break;
          if (a.hex) drawDot(rx + 7, ry - 4, a.hex, 5.5);
          const textOffset = a.hex ? 20 : 0;
          ctx.fillStyle = '#2B2623';
          ctx.font = 'bold 12.5px "DM Sans", sans-serif';
          ctx.fillText(a.text.slice(0, 56), rx + textOffset, ry);

          ctx.textAlign = 'right';
          ctx.fillStyle = '#C86D51';
          ctx.font = 'bold 12.5px "JetBrains Mono", monospace';
          ctx.fillText(`+HK$${a.amount.toLocaleString()}`, rx + rw, ry);
          ctx.textAlign = 'left';

          if (a.sub) {
            ry += 16;
            ctx.fillStyle = '#57534E';
            ctx.font = '500 11px "JetBrains Mono", monospace';
            ctx.fillText(a.sub.slice(0, 68), rx + textOffset, ry);
          }
          ry += 20;
        }
      }

      const totalBoxY = cardY + cardH - 64;
      ctx.fillStyle = '#FAF7F2';
      ctx.strokeStyle = '#E6DDD0';
      ctx.lineWidth = 1.5;
      ctx.fillRect(rx, totalBoxY, rw, 44);
      ctx.strokeRect(rx, totalBoxY, rw, 44);

      ctx.fillStyle = '#2B2623';
      ctx.font = 'bold 14px "DM Sans", sans-serif';
      ctx.fillText('ESTIMATED TOTAL (HKD)', rx + 14, totalBoxY + 27);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#C86D51';
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.fillText(`HK$${pricing.total.toLocaleString()}`, rx + rw - 14, totalBoxY + 28);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#7A6F67';
      ctx.font = 'italic 14px "DM Sans", sans-serif';
      ctx.fillText(
        '🔥 Burn away cake includes a complimentary box of matches  •  Twenty Nine Cake Studio  •  www.twentyninecake.com',
        48,
        outH - 22
      );

      const link = document.createElement('a');
      link.download = `TwentyNine_BurnAway_${shapeTitle}_${state.size.replace('"', 'in')}.png`;
      link.href = outCanvas.toDataURL('image/png');
      link.click();
      pushToast('Full PNG Spec downloaded with exact fonts & colours!');
    } catch {
      pushToast('Could not export PNG — please try again');
    }
  };

  // Preserve references so bundlers/linters do not warn about unused helpers
  void handleCopySpec;
  void handleDownloadPng;

  const handleAddToWixCart = () => {
    if (window.parent === window) {
      pushToast('Open this Draw Board on your Wix site to add directly to cart.');
      return;
    }

    const payload = {
      type: 'TWENTYNINE_ADD_CUSTOM_CAKE',
      spec: {
        shape: state.shape,
        size: state.size,
        flavour: activeFlavour.name,
        pipingStyle: styleLabel,
        extraColorCount,
        addons: {
          flower: state.addons.flower,
          bow: state.addons.bow,
          plaque: state.addons.plaque,
          alphabetLetters: state.addons.alphabet ? pricing.letterCount : 0,
          caramel: state.addons.caramel,
          ganache: state.addons.ganache,
        },
        summaryLines: [
          { label: 'Shape & Size', value: `${shapeTitle} ${state.size}` },
          { label: 'Flavour', value: activeFlavour.name },
          { label: 'Piping Style', value: styleLabel },
          { label: 'Top Design', value: topLayerSummary },
          {
            label: 'Colours',
            value: `Base ${getColorName(effectiveBaseColor)} / Crown ${getColorName(state.zones.crown)} / Middle ${getColorName(effectiveMiddleColor)} / Rim ${getColorName(state.zones.rim)} / Bottom ${getColorName(state.zones.bottom)} / Swags ${getColorName(effectiveSwagColor)}`,
          },
          { label: 'Add-Ons', value: pricing.addonLabels.join('; ') || 'None' },
        ],
      },
    };

    window.parent.postMessage(payload, '*');
    pushToast('Sending custom cake to your Wix Cart…');
  };

  const daysInSelectedMonth = getDaysInMonth(state.calendar.year, state.calendar.month);

  // Compute loupe position and zoomed viewBox when hovering with Magnify enabled
  const loupeSize = 156;
  const loupeRender = useMemo(() => {
    if (!magnifierEnabled || !magnifier || state.tool !== 'fill') return null;
    const viewSpan = 360 / magnifierZoom;
    const vbX = Math.max(0, Math.min(360 - viewSpan, magnifier.svgX - viewSpan / 2));
    const vbY = Math.max(0, Math.min(360 - viewSpan, magnifier.svgY - viewSpan / 2));

    const pad = 16;
    let left = magnifier.stageX + 20;
    let top = magnifier.stageY - loupeSize - 16;
    if (left + loupeSize + 8 > magnifier.stageW) {
      left = Math.max(8, magnifier.stageX - loupeSize - 20);
    }
    if (top < 8) {
      top = Math.min(Math.max(8, magnifier.stageH - loupeSize - 8), magnifier.stageY + pad);
    }

    return {
      left,
      top,
      viewBox: `${vbX.toFixed(1)} ${vbY.toFixed(1)} ${viewSpan.toFixed(1)} ${viewSpan.toFixed(1)}`,
      svgMarkup: magnifier.view === 'top' ? magTopSvgInner : magSideSvgInner,
      label: magnifier.view === 'top' ? 'Top View' : 'Side View',
    };
  }, [magnifierEnabled, magnifier, magnifierZoom, state.tool, magTopSvgInner, magSideSvgInner]);

  return (
    <div className="min-h-screen flex flex-col bg-porcelain text-espresso antialiased">
      <style>{`
        .paint-zone { cursor: pointer; transition: filter 0.14s ease, opacity 0.14s ease; }
        .mode-fill .paint-zone:hover { filter: drop-shadow(0 0 3.5px rgba(200, 109, 81, 0.92)) brightness(1.03); }
        .mode-magnify .paint-zone { cursor: zoom-in; }
        .board-grid {
          background-color: #FCF9F5;
          background-image: radial-gradient(#E2D7C8 1px, transparent 1px);
          background-size: 18px 18px;
        }
      `}</style>

      {/* ===================== UNFROZEN TOP SHELL: HEADER + STEP 3 + VIEWER + SWATCHES ===================== */}
      <div className="relative z-30 bg-porcelain border-b border-sand shadow-editorial">
        {/* Studio Header Bar */}
        <header className="relative z-40 border-b border-sand/70">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="font-serif text-sm sm:text-xl font-bold tracking-tight text-espresso leading-tight truncate">
                Twenty Nine Cake Studio
              </h1>
              <p className="text-[10px] sm:text-xs text-taupe font-medium tracking-wide truncate">
                Burn Away Cake Draw Board &amp; Customizer
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 ml-auto">
              <div className="relative" ref={priceWrapRef}>
                <button
                  type="button"
                  aria-expanded={priceOpen}
                  onClick={() => setPriceOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-sand hover:border-terracotta shadow-sm transition"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-taupe hidden sm:inline">
                    Total
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-bold text-espresso">
                    HK${pricing.total.toLocaleString()}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-taupe transition-transform duration-200 ${
                      priceOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {priceOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-sand shadow-card p-4 z-50 space-y-3">
                    <div className="flex items-center justify-between border-b border-sand pb-2">
                      <span className="font-serif text-sm font-bold text-espresso">Itemized Estimate</span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-taupe">HKD</span>
                    </div>
                    <div className="space-y-1.5 text-xs text-espresso">
                      {pricing.items.map((item, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-2">
                          <span className="text-taupe">{item.label}</span>
                          <span className="font-mono font-semibold text-espresso shrink-0">
                            HK${item.amount.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-sand flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-taupe">
                        Estimated Total
                      </span>
                      <span className="font-mono text-base font-bold text-terracotta">
                        HK${pricing.total.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-taupe bg-cream/70 rounded-lg px-2.5 py-1.5 border border-sand/60">
                      🔥 Burn away cake comes with a complimentary box of matches.
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleResetDesign}
                title="Reset design to defaults"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/40 text-xs font-semibold text-espresso transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>
        </header>

        {/* Studio Workbench: Step 3 (Left) | Cake Viewer (Center) | Swatches (Right) */}
        <section className="relative z-20 max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-3 space-y-2.5">
          {/* Compact Viewer Toolbar + Magnifier Controls */}
          <div className="bg-white rounded-xl border border-sand px-2.5 py-1.5 shadow-sm flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg bg-cream p-0.5 border border-sand/80" role="group">
              {[
                { id: 'dual', label: 'Dual' },
                { id: 'top', label: 'Top' },
                { id: 'side', label: 'Side' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, viewMode: v.id }))}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                    state.viewMode === v.id
                      ? 'bg-espresso text-white'
                      : 'text-taupe hover:text-espresso'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center gap-0.5 rounded-lg bg-cream p-0.5 border border-sand/80" role="group">
                {[
                  { id: 'fill', label: 'Fill', Icon: PaintBucket },
                  { id: 'pen', label: 'Draw', Icon: PenTool },
                  { id: 'eraser', label: 'Eraser', Icon: Eraser },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id !== 'fill') setMagnifier(null);
                      setState((prev) => ({ ...prev, tool: id }));
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition ${
                      state.tool === id
                        ? 'bg-terracotta text-white'
                        : 'text-taupe hover:text-espresso'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Magnifier Loupe Toggle + Zoom Levels */}
              <div className="inline-flex items-center gap-0.5 rounded-lg bg-cream p-0.5 border border-sand/80">
                <button
                  type="button"
                  aria-pressed={magnifierEnabled}
                  onClick={handleToggleMagnifier}
                  title="Hover over the cake preview to inspect piping details up close"
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition ${
                    magnifierEnabled
                      ? 'bg-espresso text-white shadow-sm'
                      : 'text-taupe hover:text-espresso'
                  }`}
                >
                  <ZoomIn className="w-3 h-3" />
                  <span>Magnify</span>
                </button>
                {magnifierEnabled && (
                  <div className="inline-flex items-center gap-0.5 pl-0.5 border-l border-sand/80">
                    {MAGNIFIER_ZOOM_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setMagnifierZoom(lvl)}
                        className={`px-1.5 py-1 rounded-md text-[10px] font-mono font-bold transition ${
                          magnifierZoom === lvl
                            ? 'bg-terracotta text-white'
                            : 'text-taupe hover:text-espresso'
                        }`}
                      >
                        {lvl}×
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-taupe">
                <span>Brush</span>
                <input
                  type="range"
                  min="2"
                  max="16"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-12 h-1.5 cursor-pointer accent-terracotta"
                />
              </label>
              <input
                type="color"
                value={sketchColor}
                onChange={(e) => setSketchColor(e.target.value)}
                title="Freehand sketch ink color"
                className="w-5 h-5 rounded border border-sand cursor-pointer bg-transparent p-0"
              />
              <button
                type="button"
                disabled={strokeCount === 0}
                onClick={handleUndoSketch}
                className="px-2 py-1 rounded-md border border-sand bg-porcelain hover:border-terracotta text-[10px] font-semibold text-espresso transition disabled:opacity-40"
              >
                Undo
              </button>
              <button
                type="button"
                disabled={strokeCount === 0}
                onClick={handleClearSketch}
                className="px-2 py-1 rounded-md border border-sand bg-porcelain hover:border-terracotta text-[10px] font-semibold text-taupe hover:text-espresso transition disabled:opacity-40"
              >
                Clear
              </button>
            </div>
          </div>

          {/* 3-Column Workbench: Step 3 (Left) | Viewer (Center) | Swatches (Right) */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(300px,4.2fr)_minmax(0,6.3fr)_minmax(120px,1.5fr)] gap-3 items-stretch">
            {/* LEFT COLUMN: STEP 3 — STACKED PIPING LAYERS & COLOURS */}
            <aside className="order-2 xl:order-1 bg-white rounded-2xl border border-sand p-3.5 sm:p-4 shadow-sm space-y-3.5 flex flex-col">
              <h2 className="font-serif text-base sm:text-lg font-bold text-espresso">
                Step 3. Piping Layers &amp; Colours
              </h2>

              {/* Side Swag Layout (Round Style A / B or Heart Fixed) */}
              {state.shape === 'heart' ? (
                <div className="p-2.5 rounded-xl bg-[#F9E6EB]/65 border border-[#C97B8B]/40 flex items-start gap-2">
                  <span className="text-rose-500 text-base leading-none mt-0.5">♥</span>
                  <div>
                    <p className="text-xs font-bold text-espresso">Heart Side Swags: Fixed Double-Tier #32</p>
                    <p className="text-[11px] text-taupe mt-0.5">
                      Customize Crown, Middle, Rim, and Bottom Border nozzles below.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      {
                        id: 'A',
                        title: 'Round Style A',
                        desc: 'Fixed Shell (#21) borders + fluted swags.',
                      },
                      {
                        id: 'B',
                        title: 'Round Style B',
                        desc: 'Tall Lambeth: #28 / E08 borders & #3 stringwork.',
                      },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handlePipingPreset(st.id)}
                        className={`text-left p-2.5 rounded-xl transition ${
                          state.pipingStyle === st.id
                            ? 'border-2 border-terracotta bg-terracotta-soft/55'
                            : 'border border-sand bg-porcelain hover:border-terracotta/50'
                        }`}
                      >
                        <p className="text-xs font-bold text-espresso">{st.title}</p>
                        <p className="text-[10px] text-taupe mt-0.5 leading-snug">{st.desc}</p>
                      </button>
                    ))}
                  </div>

                  {/* Style A 2-Option Mode Picker */}
                  {isRoundA && (
                    <div className="p-2.5 rounded-xl bg-cream/65 border border-sand space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                          Style A Option
                        </span>
                        {isStyleAMulti && (
                          <span className="font-mono text-[10px] font-bold text-terracotta">
                            {extraColorCount > 0
                              ? `${tintedColors.length} colours (+HK$${extraColorCost})`
                              : `${tintedColors.length || 1} colour (+HK$0)`}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStyleAColorOption('single')}
                          className={`text-left p-2 rounded-xl transition ${
                            isStyleASingle
                              ? 'border-2 border-terracotta bg-white shadow-sm'
                              : 'border border-sand bg-porcelain hover:border-terracotta/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-bold text-espresso">Single Color</span>
                            <span className="font-mono text-[9px] font-bold text-taupe">Incl.</span>
                          </div>
                          <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                            Shell fixed. Base auto pale; Middle &amp; Swags white.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStyleAColorOption('multi')}
                          className={`text-left p-2 rounded-xl transition ${
                            isStyleAMulti
                              ? 'border-2 border-terracotta bg-white shadow-sm'
                              : 'border border-sand bg-porcelain hover:border-terracotta/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-bold text-espresso">Multi-Color</span>
                            <span className="font-mono text-[9px] font-bold text-terracotta">
                              +$20/clr
                            </span>
                          </div>
                          <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                            Shell fixed. Unlock all zones (+$20 per extra colour).
                          </p>
                        </button>
                      </div>

                      {isStyleAMulti && (
                        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-sand/70 text-[10px]">
                          <div className="flex items-center gap-1 flex-wrap">
                            {tintedColors.length === 0 ? (
                              <span className="font-mono text-taupe">White only (+HK$0)</span>
                            ) : (
                              tintedColors.map((hex) => (
                                <span
                                  key={hex}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white border border-sand text-[9px] font-medium text-espresso"
                                >
                                  <span
                                    className="w-2 h-2 rounded-full border border-espresso/20"
                                    style={{ background: hex }}
                                  />
                                  {getColorName(hex)}
                                </span>
                              ))
                            )}
                          </div>
                          <span className="font-mono font-bold text-terracotta shrink-0">
                            {extraColorCount > 0 ? `+HK$${extraColorCost}` : '1st incl.'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Layer Selector Tabs + 8 Nozzle Thumbnails */}
              <div className="pt-2.5 border-t border-sand/80 space-y-2">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-taupe inline-flex items-center gap-1">
                    <span>Nozzle Style</span>
                    {isNozzleLocked && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-cream border border-sand text-[9px] font-semibold text-espresso normal-case">
                        <Lock className="w-2.5 h-2.5 text-terracotta" />
                        Shell #21
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] font-mono text-terracotta font-semibold">
                    {getBorderMeta(isNozzleLocked ? 'shell' : state[activeLayerMeta.key]).name} (
                    {getBorderMeta(isNozzleLocked ? 'shell' : state[activeLayerMeta.key]).nozzle})
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {BORDER_LAYER_TABS.map((tab) => {
                    const isActive = activeBorderTab === tab.key;
                    const meta = getBorderMeta(isNozzleLocked ? 'shell' : state[tab.key]);
                    const dotColor =
                      tab.zoneId === 'middle' ? effectiveMiddleColor : state.zones[tab.zoneId];
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveBorderTab(tab.key)}
                        className={`px-2 py-1.5 rounded-xl text-left transition border ${
                          isActive
                            ? 'border-terracotta bg-espresso text-white shadow-sm'
                            : 'border-sand bg-cream/60 hover:border-terracotta/60 text-espresso'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold truncate">{tab.label}</span>
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                            style={{ background: dotColor }}
                          />
                        </div>
                        <div
                          className={`text-[9px] font-mono mt-0.5 truncate ${
                            isActive ? 'text-amber-100' : 'text-taupe'
                          }`}
                        >
                          {tab.sub} • {meta.name}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`grid grid-cols-4 gap-1.5 ${
                    isNozzleLocked ? 'opacity-55 pointer-events-none select-none' : ''
                  }`}
                  aria-disabled={isNozzleLocked}
                >
                  {BORDER_STYLES.map((b) => {
                    const active = (isNozzleLocked ? 'shell' : state[activeLayerMeta.key]) === b.id;
                    const thumbColor =
                      activeLayerMeta.zoneId === 'middle'
                        ? effectiveMiddleColor
                        : state.zones[activeLayerMeta.zoneId];
                    return (
                      <button
                        key={b.id}
                        type="button"
                        disabled={isNozzleLocked}
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            [activeLayerMeta.key]: b.id,
                          }))
                        }
                        className={`p-1 rounded-xl text-center transition flex flex-col items-center ${
                          active
                            ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso shadow-sm'
                            : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                        }`}
                      >
                        <BorderStyleThumbnail style={b.id} color={thumbColor} />
                        <div className="text-[10px] font-bold leading-tight truncate w-full">{b.name}</div>
                        <div className="text-[8px] text-taupe font-mono mt-0.5 truncate w-full">
                          {b.nozzle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Zone Colours Section */}
              <div className="pt-2.5 border-t border-sand/80 space-y-2">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                    Zone Colours
                  </span>
                  <button
                    type="button"
                    onClick={applySingleColorPreset}
                    className="px-2 py-1 rounded-lg border border-sand bg-porcelain hover:border-terracotta hover:bg-terracotta-soft/40 text-[10px] font-semibold text-espresso transition"
                  >
                    {isStyleASingle
                      ? `Paint Grouped (${state.activeColorName})`
                      : `Paint All (${state.activeColorName})`}
                  </button>
                </div>

                {isStyleASingle ? (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => paintZone('crown')}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border-2 border-terracotta/50 bg-terracotta-soft/35 hover:border-terracotta transition text-left"
                    >
                      <div className="min-w-0">
                        <span className="block text-[11px] font-bold text-espresso">
                          Crown + Rim + Bottom
                        </span>
                        <span className="block text-[9px] text-taupe">
                          Grouped &amp; auto-tints Cake Base
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-mono text-espresso font-semibold">
                          {getColorName(state.zones.crown)}
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-espresso/20"
                          style={{ background: state.zones.crown }}
                        />
                      </span>
                    </button>

                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                          <span>Auto Pale</span>
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: effectiveBaseColor }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                          <span>Mid &amp; Swags</span>
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: WHITE_HEX }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    {ZONES.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => paintZone(z.id)}
                        title={`Click to paint ${z.label} with ${state.activeColorName}`}
                        className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-xl border border-sand bg-porcelain/70 hover:border-terracotta transition text-left"
                      >
                        <span className="text-[11px] font-semibold text-espresso truncate">{z.label}</span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: state.zones[z.id] }}
                        />
                      </button>
                    ))}
                  </div>
                )}

                {isStyleAMulti ? (
                  <p className="text-[10px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                    1st colour included; each extra colour adds <strong>+HK${STYLE_A_EXTRA_COLOR_PRICE}</strong> (now{' '}
                    <strong>+HK${extraColorCost}</strong>).
                  </p>
                ) : !isStyleASingle && isMultiColor ? (
                  <p className="text-[10px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                    Multi-color custom design — inquire Twenty Nine Cake Studio for a quote.
                  </p>
                ) : null}
              </div>
            </aside>

            {/* CENTER COLUMN: CAKE PREVIEWER + VECTOR MAGNIFIER LOUPE */}
            <div className="order-1 xl:order-2 bg-white rounded-2xl border border-sand shadow-sm overflow-hidden flex flex-col min-w-0">
              {/* Mini Status Strip */}
              <div className="px-3 py-1.5 bg-cream/60 border-b border-sand flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0 truncate">
                  <span className="font-semibold text-espresso truncate">
                    {shapeTitle} {state.size} • {styleLabel}
                  </span>
                  <span
                    className={`hidden sm:inline-block px-1.5 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${
                      isMultiColor
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-porcelain border-sand text-taupe'
                    }`}
                  >
                    {colorModeBadgeText}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] text-taupe hidden sm:inline">Paint:</span>
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-espresso/20 shadow-inner inline-block"
                    style={{ background: state.activeColor }}
                  />
                  <span className="font-mono text-[10px] font-semibold text-espresso">
                    {state.activeColorName}
                  </span>
                </div>
              </div>

              {/* SVG Canvas Stage */}
              <div
                ref={boardStageRef}
                onMouseLeave={handleSvgMouseLeave}
                className={`relative board-grid px-2 py-3 sm:px-4 sm:py-4 select-none flex-1 flex items-center justify-center min-h-[290px] sm:min-h-[340px] ${
                  state.tool === 'fill' ? 'mode-fill' : ''
                } ${magnifierEnabled && state.tool === 'fill' ? 'mode-magnify' : ''}`}
              >
                <div
                  className={`pointer-events-none transition-opacity duration-150 absolute top-2 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full bg-espresso/90 text-porcelain text-[10px] font-semibold shadow-md whitespace-nowrap ${
                    hoverZoneLabel && state.tool === 'fill' ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  Click to paint {hoverZoneLabel || 'Cake Base'} → {state.activeColorName}
                </div>

                {magnifierEnabled && state.tool === 'fill' && !loupeRender && (
                  <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full bg-white/90 border border-sand text-taupe text-[10px] font-semibold shadow-sm whitespace-nowrap">
                    Hover over cake to magnify ({magnifierZoom}×) • Click to paint
                  </div>
                )}

                <div
                  className={`w-full grid gap-2 sm:gap-4 items-center justify-items-center relative z-0 ${
                    state.viewMode === 'dual' ? 'grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {state.viewMode !== 'side' && (
                    <div className="w-full flex flex-col items-center min-w-0">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-taupe mb-0.5">
                        Top View
                      </span>
                      <div
                        className={`w-full aspect-square flex items-center justify-center ${
                          state.viewMode === 'dual'
                            ? 'max-w-[180px] sm:max-w-[240px] lg:max-w-[270px]'
                            : 'max-w-[230px] sm:max-w-[290px] lg:max-w-[320px]'
                        }`}
                      >
                        <svg
                          viewBox="0 0 360 360"
                          className="w-full h-full overflow-visible"
                          onMouseMove={(e) => handleSvgMouseMove('top', e)}
                          onMouseLeave={handleSvgMouseLeave}
                          onClick={handleSvgClick}
                          dangerouslySetInnerHTML={{ __html: topSvgInner }}
                        />
                      </div>
                    </div>
                  )}

                  {state.viewMode !== 'top' && (
                    <div className="w-full flex flex-col items-center min-w-0">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-taupe mb-0.5">
                        Side Elevation
                      </span>
                      <div
                        className={`w-full aspect-square flex items-center justify-center ${
                          state.viewMode === 'dual'
                            ? 'max-w-[180px] sm:max-w-[240px] lg:max-w-[270px]'
                            : 'max-w-[230px] sm:max-w-[290px] lg:max-w-[320px]'
                        }`}
                      >
                        <svg
                          viewBox="0 0 360 360"
                          className="w-full h-full overflow-visible"
                          onMouseMove={(e) => handleSvgMouseMove('side', e)}
                          onMouseLeave={handleSvgMouseLeave}
                          onClick={handleSvgClick}
                          dangerouslySetInnerHTML={{ __html: sideSvgInner }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Vector Magnifier Loupe Overlay */}
                {loupeRender && (
                  <div
                    aria-hidden="true"
                    style={{
                      width: `${loupeSize}px`,
                      height: `${loupeSize}px`,
                      left: `${loupeRender.left}px`,
                      top: `${loupeRender.top}px`,
                    }}
                    className="pointer-events-none absolute z-30 rounded-full border-2 border-terracotta bg-[#FCF9F5] shadow-[0_12px_30px_rgba(43,38,35,0.28)] overflow-hidden ring-4 ring-white/85"
                  >
                    <svg
                      viewBox={loupeRender.viewBox}
                      className="w-full h-full"
                      dangerouslySetInnerHTML={{ __html: loupeRender.svgMarkup }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-4 h-px bg-terracotta/65" />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-4 w-px bg-terracotta/65" />
                    </div>
                    <div className="absolute top-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-espresso/85 text-porcelain text-[9px] font-mono font-bold whitespace-nowrap">
                      {loupeRender.label} • {magnifierZoom}×
                    </div>
                    {hoverZoneLabel && (
                      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 max-w-[132px] truncate px-2 py-0.5 rounded-full bg-white/95 border border-sand text-espresso text-[9px] font-semibold shadow-sm">
                        {hoverZoneLabel}
                      </div>
                    )}
                  </div>
                )}

                {/* Freehand Sketch Overlay Canvas */}
                <canvas
                  ref={canvasRef}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  className={`absolute inset-0 w-full h-full z-10 touch-none ${
                    state.tool === 'fill'
                      ? 'pointer-events-none'
                      : state.tool === 'eraser'
                        ? 'cursor-cell'
                        : 'cursor-crosshair'
                  }`}
                />
              </div>

              {/* Burn Away Slider + Zone Fill Chips */}
              <div className="border-t border-sand bg-porcelain/90 px-2.5 sm:px-3.5 py-2 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-espresso inline-flex items-center gap-1 shrink-0">
                    <span aria-hidden="true">🔥</span> Burn
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={state.burnPct}
                    onChange={(e) => {
                      stopBurnAnimation();
                      setState((prev) => ({ ...prev, burnPct: Number(e.target.value) }));
                    }}
                    aria-label="Burn away progress"
                    className="flex-1 min-w-[80px] h-1.5 cursor-pointer accent-terracotta"
                  />
                  <span className="font-mono text-[11px] font-bold text-terracotta w-8 text-right">
                    {state.burnPct}%
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleBurnAnimation}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-espresso hover:bg-terracotta text-porcelain text-[10px] font-semibold transition shrink-0"
                  >
                    <span>{isBurning ? '⏸' : state.burnPct >= 99 ? '↺' : '▶'}</span>
                    <span>{isBurning ? 'Pause' : state.burnPct >= 99 ? 'Reset' : 'Burn'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-sand/70">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-taupe mr-0.5 hidden sm:inline">
                    Tap zone to paint:
                  </span>
                  {isStyleASingle ? (
                    <>
                      <button
                        type="button"
                        onClick={() => paintZone('crown')}
                        title={`Paint Crown, Rim & Bottom together with ${state.activeColorName} (auto-updates pale Cake Base)`}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-terracotta/50 bg-terracotta-soft/40 hover:border-terracotta text-[10px] font-semibold text-espresso transition"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: state.zones.crown }}
                        />
                        <span>Crown + Rim + Bottom</span>
                      </button>
                      <span
                        title="Fixed to a pale tint of the chosen piping colour in Style A Single Color"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe"
                      >
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: effectiveBaseColor }}
                        />
                        <span>Base: Auto Pale</span>
                      </span>
                      <span
                        title="Fixed white in Style A Single Color"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe"
                      >
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span>Middle &amp; Swags: White</span>
                      </span>
                    </>
                  ) : (
                    ZONES.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => paintZone(z.id)}
                        title={`Paint ${z.label} with ${state.activeColorName}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/30 text-[10px] font-semibold text-espresso transition"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: state.zones[z.id] }}
                        />
                        <span>{z.label}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: BUTTERCREAM COLOUR SWATCHES */}
            <div className="order-3 bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden min-w-0 xl:max-h-[560px]">
              <div className="px-2.5 py-1.5 bg-cream/60 border-b border-sand flex items-center justify-between gap-1 shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe truncate">
                  Swatches
                </span>
                <label
                  title="Pick custom colour"
                  className="inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <input
                    type="color"
                    value={state.activeColor}
                    onChange={(e) => selectSwatch(e.target.value)}
                    className="w-5 h-5 rounded border border-sand cursor-pointer p-0 bg-transparent"
                  />
                </label>
              </div>

              <div className="p-2 overflow-y-auto flex-1">
                <div className="grid grid-cols-5 sm:grid-cols-10 xl:grid-cols-2 gap-1.5">
                  {BUTTERCREAM_PALETTE.map((p) => {
                    const active = p.hex.toLowerCase() === state.activeColor.toLowerCase();
                    return (
                      <button
                        key={p.hex}
                        type="button"
                        title={`Select ${p.name} (${p.hex}), then click a cake zone to paint`}
                        onClick={() => selectSwatch(p.hex, p.name)}
                        className={`group flex flex-col items-center gap-0.5 p-1 rounded-lg border transition ${
                          active
                            ? 'border-terracotta bg-terracotta-soft/60 ring-1 ring-terracotta'
                            : 'border-transparent hover:border-sand'
                        }`}
                      >
                        <span
                          className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-espresso/15 shadow-sm transition group-hover:scale-105 shrink-0"
                          style={{ background: p.hex }}
                        />
                        <span className="text-[8px] font-medium text-taupe truncate w-full text-center leading-tight">
                          {p.name.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ===================== SCROLLABLE CUSTOMIZER STEPS (1, 2, 4, 5) ===================== */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          {/* STEP 1: SHAPE & SIZE */}
          <div className="bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-editorial space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-espresso">Step 1. Shape &amp; Size</h2>
              <span className="font-mono text-sm font-bold text-terracotta">
                HK${pricing.basePrice.toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleShapeChange('round')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-semibold text-sm transition ${
                  state.shape === 'round'
                    ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso'
                    : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-amber-400 border border-amber-500/40 inline-block" />
                <span>Round Shape</span>
              </button>
              <button
                type="button"
                onClick={() => handleShapeChange('heart')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-semibold text-sm transition ${
                  state.shape === 'heart'
                    ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso'
                    : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                }`}
              >
                <span className="text-rose-400 text-base leading-none">♥</span>
                <span>Heart Shape</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SIZES[state.shape].map((s) => {
                const active = s.id === state.size;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, size: s.id }))}
                    className={`text-left p-2.5 rounded-xl transition ${
                      active
                        ? 'border-2 border-terracotta bg-terracotta-soft/55'
                        : 'border border-sand bg-porcelain hover:border-terracotta/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-base font-bold text-espresso">{s.label}</span>
                      <span className="font-mono text-xs font-bold text-terracotta">
                        HK${s.price.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-taupe mt-0.5 capitalize">{s.serves}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: CAKE FLAVOUR */}
          <div className="bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-editorial space-y-3">
            <h2 className="font-serif text-lg font-bold text-espresso">Step 2. Cake Flavour</h2>
            <div className="space-y-2">
              {FLAVOURS.map((f, idx) => {
                const active = f.id === state.flavour;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, flavour: f.id }))}
                    className={`w-full text-left p-3 rounded-xl transition ${
                      active
                        ? 'border-2 border-terracotta bg-terracotta-soft/55'
                        : 'border border-sand bg-porcelain hover:border-terracotta/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-espresso">
                        {idx + 1}. {f.name}
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          active ? 'border-terracotta bg-terracotta' : 'border-sand bg-white'
                        }`}
                      >
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="text-xs text-taupe mt-0.5">{f.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 4: BURN AWAY TOP & HIDDEN REVEAL */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-editorial space-y-4">
            <h2 className="font-serif text-lg font-bold text-espresso">
              Step 4. Burn Away Top &amp; Hidden Reveal
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-taupe">
                  Top Wafer Paper Layer
                </span>

                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-cream border border-sand/80">
                  {[
                    { id: 'calendar', label: 'Full Calendar' },
                    { id: 'message', label: 'Custom Message' },
                    { id: 'photo', label: 'Upload Photo' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, topMode: tab.id }))}
                      className={`py-2 px-2 rounded-lg text-xs font-bold transition ${
                        state.topMode === tab.id
                          ? 'bg-espresso text-white shadow-sm'
                          : 'text-taupe hover:text-espresso'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {state.topMode === 'calendar' && (
                  <div className="p-3.5 rounded-xl bg-porcelain border border-sand space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-espresso mb-1">
                        Quick Date Picker
                      </label>
                      <input
                        type="date"
                        min="2024-01-01"
                        max="2030-12-31"
                        value={toIsoDate(state.calendar.year, state.calendar.month, state.calendar.day)}
                        onChange={(e) => handleQuickDateChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-sand bg-white text-xs font-mono text-espresso focus:outline-none focus:border-terracotta"
                      />
                    </div>

                    <div className="grid grid-cols-12 gap-2">
                      <div className="col-span-5">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-taupe mb-1">
                          Month
                        </label>
                        <select
                          value={state.calendar.month}
                          onChange={(e) => updateCalendar({ month: Number(e.target.value) })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-semibold text-espresso focus:outline-none focus:border-terracotta"
                        >
                          {MONTH_NAMES.map((m, idx) => (
                            <option key={m} value={idx}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-4">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-taupe mb-1">
                          Year
                        </label>
                        <select
                          value={state.calendar.year}
                          onChange={(e) => updateCalendar({ year: Number(e.target.value) })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-mono font-semibold text-espresso focus:outline-none focus:border-terracotta"
                        >
                          {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-taupe mb-1">
                          Day
                        </label>
                        <select
                          value={state.calendar.day}
                          onChange={(e) => updateCalendar({ day: Number(e.target.value) })}
                          className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-xs font-mono font-semibold text-espresso focus:outline-none focus:border-terracotta"
                        >
                          {Array.from({ length: daysInSelectedMonth }, (_, i) => i + 1).map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-sand/70 space-y-2">
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <span className="text-xs font-semibold text-espresso inline-flex items-center gap-1.5">
                          <span className="text-rose-500">♡</span> Circle special date with heart
                        </span>
                        <input
                          type="checkbox"
                          checked={state.calendar.heartEnabled}
                          onChange={(e) => updateCalendar({ heartEnabled: e.target.checked })}
                          className="w-4 h-4 rounded accent-terracotta"
                        />
                      </label>
                      <div
                        className={`flex items-center justify-between gap-2 ${
                          state.calendar.heartEnabled ? '' : 'opacity-40 pointer-events-none'
                        }`}
                      >
                        <span className="text-[11px] text-taupe font-medium">Heart Colour</span>
                        <MiniColorControl
                          swatches={HEART_SWATCHES}
                          value={state.calendar.heartColor}
                          onChange={(hex) => updateCalendar({ heartColor: hex })}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-sand/70 space-y-2.5">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-taupe mb-1">
                          Calendar Heading Font
                        </label>
                        <select
                          value={state.calendar.font}
                          onChange={(e) => updateCalendar({ font: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-semibold text-espresso focus:outline-none focus:border-terracotta"
                        >
                          {CURATED_FONTS.map((f) => (
                            <option key={f.name} value={f.name}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-taupe font-medium">Calendar Text Colour</span>
                        <MiniColorControl
                          swatches={TEXT_SWATCHES}
                          value={state.calendar.color}
                          onChange={(hex) => updateCalendar({ color: hex })}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {state.topMode === 'message' && (
                  <div className="p-3.5 rounded-xl bg-porcelain border border-sand space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-espresso mb-1">
                        Top Wafer Message (Multi-line)
                      </label>
                      <textarea
                        rows={2}
                        value={state.topMsg.text}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            topMsg: { ...prev.topMsg, text: e.target.value },
                          }))
                        }
                        placeholder="Make a Wish!"
                        className="w-full px-3 py-2 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-taupe mb-1">
                          Message Font
                        </label>
                        <select
                          value={state.topMsg.font}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              topMsg: { ...prev.topMsg, font: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-semibold text-espresso focus:outline-none focus:border-terracotta"
                        >
                          {CURATED_FONTS.map((f) => (
                            <option key={f.name} value={f.name}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                            Font Size
                          </label>
                          <span className="font-mono text-[10px] font-bold text-terracotta">
                            {state.topMsg.size}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min="11"
                          max="28"
                          value={state.topMsg.size}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              topMsg: { ...prev.topMsg, size: Number(e.target.value) },
                            }))
                          }
                          className="w-full h-1.5 mt-1 cursor-pointer accent-terracotta"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-taupe font-medium">Text Colour</span>
                      <MiniColorControl
                        swatches={TEXT_SWATCHES}
                        value={state.topMsg.color}
                        onChange={(hex) =>
                          setState((prev) => ({ ...prev, topMsg: { ...prev.topMsg, color: hex } }))
                        }
                      />
                    </div>
                  </div>
                )}

                {state.topMode === 'photo' && (
                  <div className="p-3.5 rounded-xl bg-porcelain border border-sand space-y-2.5">
                    <p className="text-[11px] text-taupe">
                      Upload a custom photo for the top burn-away wafer paper (clipped neatly inside the piping border).
                    </p>
                    <div className="flex items-center gap-2">
                      <label className="flex-1 text-center px-3 py-2.5 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-xs font-semibold text-espresso cursor-pointer transition truncate">
                        <span>{state.topImageName || 'Choose Top Photo…'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handlePhotoUpload('top', f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {state.topImage && (
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({ ...prev, topImage: null, topImageName: '' }))
                          }
                          className="px-3 py-2.5 rounded-xl border border-sand bg-white text-xs font-semibold text-taupe hover:text-red-600 transition"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Hidden Reveal Layer */}
              <div className="space-y-3 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-sand lg:pl-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-taupe">
                    Hidden Reveal Layer (Underneath)
                  </span>
                  <span className="text-[10px] text-terracotta font-semibold">Shown when burned 🔥</span>
                </div>

                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-cream border border-sand/80">
                  {[
                    { id: 'message', label: 'Reveal Message' },
                    { id: 'photo', label: 'Upload Reveal Photo' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, revealMode: tab.id }))}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition ${
                        state.revealMode === tab.id
                          ? 'bg-espresso text-white shadow-sm'
                          : 'text-taupe hover:text-espresso'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {state.revealMode === 'message' ? (
                  <div className="p-3.5 rounded-xl bg-[#F9E6EB]/45 border border-sand space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-espresso mb-1">
                        Hidden Reveal Message
                      </label>
                      <textarea
                        rows={2}
                        value={state.revealMsg.text}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            revealMsg: { ...prev.revealMsg, text: e.target.value },
                          }))
                        }
                        placeholder="Happy Birthday!"
                        className="w-full px-3 py-2 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-taupe mb-1">
                          Reveal Font
                        </label>
                        <select
                          value={state.revealMsg.font}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              revealMsg: { ...prev.revealMsg, font: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-semibold text-espresso focus:outline-none focus:border-terracotta"
                        >
                          {CURATED_FONTS.map((f) => (
                            <option key={f.name} value={f.name}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                            Font Size
                          </label>
                          <span className="font-mono text-[10px] font-bold text-terracotta">
                            {state.revealMsg.size}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min="11"
                          max="28"
                          value={state.revealMsg.size}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              revealMsg: { ...prev.revealMsg, size: Number(e.target.value) },
                            }))
                          }
                          className="w-full h-1.5 mt-1 cursor-pointer accent-terracotta"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-taupe font-medium">Reveal Text Colour</span>
                      <MiniColorControl
                        swatches={TEXT_SWATCHES}
                        value={state.revealMsg.color}
                        onChange={(hex) =>
                          setState((prev) => ({
                            ...prev,
                            revealMsg: { ...prev.revealMsg, color: hex },
                          }))
                        }
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-[#F9E6EB]/45 border border-sand space-y-2.5">
                    <p className="text-[11px] text-taupe">
                      Upload the hidden surprise photo revealed after the top paper burns away.
                    </p>
                    <div className="flex items-center gap-2">
                      <label className="flex-1 text-center px-3 py-2.5 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-xs font-semibold text-espresso cursor-pointer transition truncate">
                        <span>{state.revealImageName || 'Choose Reveal Photo…'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handlePhotoUpload('reveal', f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {state.revealImage && (
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({ ...prev, revealImage: null, revealImageName: '' }))
                          }
                          className="px-3 py-2.5 rounded-xl border border-sand bg-white text-xs font-semibold text-taupe hover:text-red-600 transition"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* STEP 5: ADD-ONS */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-editorial space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-espresso">Step 5. Add-Ons</h2>
              <span className="text-[11px] font-medium text-taupe">Optional upgrades</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.flower}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        addons: { ...prev.addons, flower: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    Flower decoration
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$60</span>
              </label>

              <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={state.addons.bow}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          addons: { ...prev.addons, bow: e.target.checked },
                        }))
                      }
                      className="w-4 h-4 rounded accent-terracotta"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-espresso">
                      Bow / Ribbon decoration
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-terracotta">+HK$40</span>
                </label>
                {state.addons.bow && (
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-sand/60">
                    <span className="text-[11px] text-taupe font-medium">Ribbon Colour</span>
                    <MiniColorControl
                      swatches={BOW_SWATCHES}
                      value={state.addons.bowColor}
                      onChange={(hex) =>
                        setState((prev) => ({
                          ...prev,
                          addons: { ...prev.addons, bowColor: hex },
                        }))
                      }
                    />
                  </div>
                )}
              </div>

              <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={state.addons.plaque}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          addons: { ...prev.addons, plaque: e.target.checked },
                        }))
                      }
                      className="w-4 h-4 rounded accent-terracotta"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-espresso">
                      Fondant plaque
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-terracotta">+HK$50</span>
                </label>
                {state.addons.plaque && (
                  <div className="space-y-2 pt-1.5 border-t border-sand/60">
                    <input
                      type="text"
                      value={state.addons.plaqueText}
                      maxLength={26}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          addons: { ...prev.addons, plaqueText: e.target.value },
                        }))
                      }
                      placeholder="Plaque wording…"
                      className="w-full px-3 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                      <select
                        value={state.addons.plaqueFont}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            addons: { ...prev.addons, plaqueFont: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {CURATED_FONTS.map((f) => (
                          <option key={f.name} value={f.name}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                      <div className="flex justify-end">
                        <MiniColorControl
                          swatches={TEXT_SWATCHES}
                          value={state.addons.plaqueColor}
                          onChange={(hex) =>
                            setState((prev) => ({
                              ...prev,
                              addons: { ...prev.addons, plaqueColor: hex },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={state.addons.alphabet}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          addons: { ...prev.addons, alphabet: e.target.checked },
                        }))
                      }
                      className="w-4 h-4 rounded accent-terracotta"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-espresso">
                      Fondant alphabet on cake board
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-terracotta">
                    {state.addons.alphabet ? `+HK$${pricing.letterCount * 12}` : '$12/letter'}
                  </span>
                </label>
                {state.addons.alphabet && (
                  <div className="space-y-2 pt-1.5 border-t border-sand/60">
                    <input
                      type="text"
                      value={state.addons.alphabetText}
                      maxLength={24}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          addons: { ...prev.addons, alphabetText: e.target.value },
                        }))
                      }
                      placeholder="Letters on front board…"
                      className="w-full px-3 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso uppercase tracking-wider focus:outline-none focus:border-terracotta"
                    />
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[11px] text-taupe font-mono">
                        {pricing.letterCount} letters × HK$12 = HK${pricing.letterCount * 12}
                      </p>
                      <MiniColorControl
                        swatches={TEXT_SWATCHES}
                        value={state.addons.alphabetColor}
                        onChange={(hex) =>
                          setState((prev) => ({
                            ...prev,
                            addons: { ...prev.addons, alphabetColor: hex },
                          }))
                        }
                      />
                    </div>
                  </div>
                )}
              </div>

              <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.caramel}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        addons: { ...prev.addons, caramel: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    Salty Caramel Sauce
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$20</span>
              </label>

              <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.ganache}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        addons: { ...prev.addons, ganache: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    Chocolate Ganache
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$20</span>
              </label>
            </div>

            <div className="px-3 py-2 rounded-xl bg-cream/80 border border-sand text-xs text-taupe flex items-center gap-2">
              <span aria-hidden="true">🔥</span>
              <span>
                <strong className="text-espresso">Note:</strong> Burn away cake comes with a box of matches.
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* ===================== FROZEN FOOTER BAR ===================== */}
      <footer className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-6px_24px_rgba(43,38,35,0.08)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                Estimated Total
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-espresso leading-none mt-0.5">
                HK${pricing.total.toLocaleString()}
              </p>
            </div>
            <div className="hidden md:block h-8 w-px bg-sand" />
            <div className="hidden md:block text-xs text-taupe leading-snug truncate">
              <p className="font-semibold text-espresso truncate">
                {shapeTitle} {state.size} ({pricing.sizeObj.serves}) • {activeFlavour.name} • {styleLabel}
              </p>
              <p className="truncate">Top: {topLayerSummary} • Includes box of matches</p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={handleAddToWixCart}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Stack */}
      <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto px-4 py-2.5 rounded-xl bg-espresso text-porcelain text-xs font-semibold shadow-card border border-sand/20"
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
