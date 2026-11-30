// ReliefLink core: crypto, storage, model, hash chains.
// Everything runs in the browser with the Web Crypto API. In production the
// keys below would live in an HSM/KMS, never next to the data.

const te = new TextEncoder();
const td = new TextDecoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

/* ---------- escaping (every user value goes through this) ---------- */
export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- simulated KMS ---------- */
let KEYS = null;
export async function initKeys() {
  let raw = JSON.parse(localStorage.getItem('rl.kms') || 'null');
  if (!raw) {
    raw = { hmac: b64(crypto.getRandomValues(new Uint8Array(32))), aes: b64(crypto.getRandomValues(new Uint8Array(32))), created: Date.now() };
    localStorage.setItem('rl.kms', JSON.stringify(raw));
  }
  KEYS = {
    created: raw.created,
    hmac: await crypto.subtle.importKey('raw', unb64(raw.hmac), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']),
    aes: await crypto.subtle.importKey('raw', unb64(raw.aes), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']),
  };
}
export const keyInfo = () => ({ created: KEYS?.created });

export async function sha256(str) {
  return hex(await crypto.subtle.digest('SHA-256', te.encode(str)));
}
/** CNIC -> keyed hash. The raw number is never stored. */
export async function keyedHash(value) {
  const norm = String(value).replace(/\D/g, '');
  return hex(await crypto.subtle.sign('HMAC', KEYS.hmac, te.encode('cnic:' + norm)));
}
export async function encrypt(plain) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, KEYS.aes, te.encode(String(plain)));
  return b64(iv) + '.' + b64(ct);
}
export async function decrypt(blob) {
  if (!blob) return '';
  const [iv, ct] = blob.split('.');
  return td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, KEYS.aes, unb64(ct)));
}

/* ---------- deterministic PRNG for synthetic data ---------- */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- voucher tokens (no ID numbers at distribution) ---------- */
const B32 = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function newToken() {
  const r = crypto.getRandomValues(new Uint8Array(8));
  const s = [...r].map((b) => B32[b % B32.length]).join('');
  return `RL-${s.slice(0, 4)}-${s.slice(4)}`;
}

/* ---------- geography (union-council level only) ---------- */
export const GEO = {
  Dadu: ['Johi', 'Mehar', 'Khairpur Nathan Shah', 'Bhan Saeedabad'],
  Jacobabad: ['Thul', 'Garhi Khairo', 'Jacobabad City'],
  Sanghar: ['Shahdadpur', 'Tando Adam', 'Sinjhoro'],
  Rajanpur: ['Jampur', 'Rojhan', 'Fazilpur'],
  Naseerabad: ['Dera Murad Jamali', 'Tamboo', 'Chattar'],
  Swat: ['Bahrain', 'Madyan', 'Kalam'],
};
export const DISTRICTS = Object.keys(GEO);
export const REMOTE = ['Rajanpur', 'Naseerabad', 'Swat'];

/* ---------- explainable need-priority model ----------
 * Demo: a transparent logistic model so every point of the score can be
 * explained. Production plan (report A.4): gradient-boosted trees + SHAP,
 * logistic baseline. Protected attributes are NEVER inputs.             */
export const MODEL = {
  version: '1.4.0-demo',
  bias: -3.1,
  features: [
    { key: 'extraMembers', label: 'Household members above 4', w: 0.22, x: (h) => Math.max(0, Math.min(8, h.size - 4)) },
    { key: 'under5', label: 'Children under 5', w: 0.45, x: (h) => Math.min(4, h.under5) },
    { key: 'elderly', label: 'Members aged 65+', w: 0.4, x: (h) => Math.min(3, h.elderly) },
    { key: 'disability', label: 'Disability / chronic illness', w: 1.05, x: (h) => (h.disability ? 1 : 0) },
    { key: 'damage', label: 'Shelter damage level', w: 0.75, x: (h) => h.damage },
    { key: 'livelihood', label: 'Livelihood lost', w: 0.85, x: (h) => (h.livelihood ? 1 : 0) },
    { key: 'displaced', label: 'Currently displaced', w: 1.0, x: (h) => (h.displaced ? 1 : 0) },
  ],
  excluded: ['Religion', 'Ethnicity', 'Gender of household head', 'Exact location', 'Phone / CNIC', 'Income from brokers'],
};
const sigmoid = (z) => 1 / (1 + Math.exp(-z));
export function score(h, opts = {}) {
  const contribs = MODEL.features.map((f) => ({ key: f.key, label: f.label, value: +(f.w * f.x(h)).toFixed(2) }));
  let z = MODEL.bias + contribs.reduce((s, c) => s + c.value, 0);
  if (opts.biased && REMOTE.includes(h.district)) {
    contribs.push({ key: 'bias', label: 'Sparse-data district penalty (bug)', value: -1.1 });
    z -= 1.1;
  }
  const s = Math.round(sigmoid(z) * 100);
  return { score: s, band: band(s), contribs, z };
}
export const band = (s) => (s >= 70 ? 'High' : s >= 40 ? 'Medium' : 'Low');

/* ---------- fairness gate (report E.1): block release if recall gap > 5pp ---------- */
export function fairnessAudit({ biased = false, n = 6000, seed = 20261120 } = {}) {
  const r = rng(seed);
  const groups = { district: {}, head: {}, disability: {} };
  const add = (dim, g, tp, pos) => {
    const o = (groups[dim][g] ||= { tp: 0, pos: 0 });
    o.tp += tp; o.pos += pos;
  };
  for (let i = 0; i < n; i++) {
    const h = synthHousehold(r);
    // ground truth "high need" comes from field assessment (latent need + noise)
    const truth = score(h).z + (r() - 0.5) * 1.6 > -0.2;
    if (!truth) continue;
    const pred = score(h, { biased }).score >= 45;
    add('district', h.district, pred ? 1 : 0, 1);
    add('head', h.femaleHeaded ? 'Female-headed' : 'Male-headed', pred ? 1 : 0, 1);
    add('disability', h.disability ? 'With disability' : 'No disability', pred ? 1 : 0, 1);
  }
  const out = {};
  let worst = 0;
  for (const [dim, gs] of Object.entries(groups)) {
    const rows = Object.entries(gs).map(([g, o]) => ({ group: g, recall: o.tp / o.pos, n: o.pos }));
    const gap = (Math.max(...rows.map((x) => x.recall)) - Math.min(...rows.map((x) => x.recall))) * 100;
    worst = Math.max(worst, gap);
    out[dim] = { rows, gap };
  }
  return { dims: out, worst, pass: worst <= 5, threshold: 5 };
}

export function synthHousehold(r) {
  const district = DISTRICTS[Math.floor(r() * DISTRICTS.length)];
  const ucs = GEO[district];
  const size = 2 + Math.floor(r() * 9);
  return {
    district,
    uc: ucs[Math.floor(r() * ucs.length)],
    size,
    under5: Math.min(size - 1, Math.floor(r() * 4)),
    elderly: r() < 0.35 ? 1 + Math.floor(r() * 2) : 0,
    disability: r() < 0.16,
    damage: Math.floor(r() * 4),
    livelihood: r() < 0.55,
    displaced: r() < 0.42,
    femaleHeaded: r() < 0.24,
  };
}

/* ---------- hash chains (distribution ledger + audit log) ---------- */
export async function chainHash(entry, prev) {
  const { hash, ...rest } = entry;
  return sha256(prev + '|' + JSON.stringify(rest));
}
export async function verifyChain(list) {
  let prev = 'GENESIS';
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (e.prev !== prev) return { ok: false, at: i };
    const h = await chainHash(e, prev);
    if (h !== e.hash) return { ok: false, at: i };
    prev = e.hash;
  }
  return { ok: true, at: -1 };
}

/* ---------- small helpers ---------- */
export const maskPhone = (last4) => (last4 ? `03•• ••• ${last4}` : '—');
export const fmtTime = (t) => new Date(t).toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
export const ago = (t) => {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};
export const short = (h, n = 10) => (h ? h.slice(0, n) + '…' : '');
