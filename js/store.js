// State, persistence, synthetic seeding, audit log and SIEM rules.
import { encrypt, keyedHash, newToken, rng, synthHousehold, score, chainHash, GEO } from './core.js';

const KEY = 'rl.state.v1';
export const S = {
  households: [],
  ledger: [],
  audit: [],
  alerts: [],
  tombstones: [],
  stats: { duplicatesBlocked: 0, exportsBlocked: 0 },
  role: null,
};

export function save() {
  localStorage.setItem(KEY, JSON.stringify(S));
}
export function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return false;
  Object.assign(S, JSON.parse(raw));
  return true;
}
export function resetAll() {
  localStorage.removeItem(KEY);
  localStorage.removeItem('rl.kms');
}

/* ---------- immutable, hash-chained audit log ---------- */
let auditQueue = Promise.resolve();
export function audit(action, detail = '', level = 'info') {
  auditQueue = auditQueue.then(async () => {
    const prev = S.audit.length ? S.audit[S.audit.length - 1].hash : 'GENESIS';
    const e = { t: Date.now(), role: S.role || 'system', action, detail, level, prev };
    e.hash = await chainHash(e, prev);
    S.audit.push(e);
    save();
  });
  return auditQueue;
}

/* ---------- SIEM rules ---------- */
const reads = [];
export function alert(rule, detail, severity = 'high') {
  S.alerts.unshift({ id: crypto.randomUUID().slice(0, 8), t: Date.now(), rule, detail, severity, role: S.role, open: true });
  save();
  audit('SIEM alert raised', `${rule}: ${detail}`, 'warn');
}
/** Called whenever a caseworker reveals an identity field. */
export function trackRead() {
  const now = Date.now();
  reads.push(now);
  while (reads.length && now - reads[0] > 60000) reads.shift();
  if (reads.length === 6) {
    alert('Bulk read', `${reads.length} identity reveals in under 60 s by ${S.role}`, 'high');
    return true;
  }
  return false;
}

/* ---------- synthetic seed (no real people) ---------- */
const FIRST = ['Zainab', 'Ahmed', 'Rukhsana', 'Bilal', 'Nasreen', 'Imran', 'Shazia', 'Ghulam', 'Parveen', 'Asif', 'Saima', 'Karim', 'Hina', 'Rashid', 'Farzana', 'Javed', 'Amina', 'Sajid', 'Kulsoom', 'Naveed', 'Sughra', 'Waqas', 'Mehnaz', 'Tariq'];
const LAST = ['Bibi', 'Khan', 'Soomro', 'Bhutto', 'Jatoi', 'Baloch', 'Mari', 'Chandio', 'Shah', 'Lashari', 'Panhwar', 'Magsi', 'Yousafzai', 'Mengal', 'Abro', 'Qureshi'];

export async function seed() {
  const r = rng(2025);
  const now = Date.now();
  const households = [];
  for (let i = 0; i < 168; i++) {
    const h = synthHousehold(r);
    // Weight districts unevenly so some dashboard cells fall under k = 10
    if (h.district === 'Swat' && r() < 0.55) h.district = 'Dadu', (h.uc = GEO.Dadu[i % 4]);
    const name = `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`;
    const phone = '03' + String(Math.floor(r() * 1e9)).padStart(9, '0');
    const hasId = r() > 0.12;
    const cnic = hasId ? String(Math.floor(r() * 9e12) + 1e12) : null;
    const research = r() < 0.62;
    const sensitive = r() < 0.8;
    const s = score({ ...h, disability: sensitive && h.disability });
    const created = now - Math.floor(r() * 18 * 86400000) - 3600000;
    const rec = {
      id: 'HH-' + String(i + 1).padStart(4, '0'),
      nameEnc: await encrypt(name),
      phoneEnc: await encrypt(phone),
      phoneLast4: phone.slice(-4),
      cnicHash: cnic ? await keyedHash(cnic) : null,
      idPath: hasId ? 'CNIC (keyed hash)' : 'Community-verified',
      district: h.district,
      uc: h.uc,
      size: h.size,
      under5: h.under5,
      elderly: h.elderly,
      disabilityEnc: sensitive ? await encrypt(h.disability ? 'yes' : 'no') : null,
      damage: h.damage,
      livelihood: h.livelihood,
      displaced: h.displaced,
      femaleHeaded: research ? h.femaleHeaded : null,
      consent: { core: true, research, sensitive, lang: r() < 0.7 ? 'ur' : 'en', at: created, teachBack: true },
      score: s.score,
      band: s.band,
      contribs: s.contribs,
      status: r() < 0.58 ? 'approved' : 'pending',
      token: newToken(),
      createdAt: created,
      appeal: false,
      redeemed: false,
      seeded: true,
    };
    households.push(rec);
  }
  // A handful of appeals for the caseworker queue
  households.filter((h) => h.band === 'Low').slice(0, 3).forEach((h) => (h.appeal = true));
  S.households = households;

  // Seed a short distribution ledger
  const kits = ['Food pack (1 month)', 'Hygiene kit', 'Shelter kit', 'Cash voucher PKR 10,000'];
  const points = ['Johi Govt. School', 'Thul Union Council Hall', 'Jampur Relief Camp', 'Sinjhoro BHU'];
  const approved = households.filter((h) => h.status === 'approved').slice(0, 14);
  let prev = 'GENESIS';
  for (const [i, h] of approved.entries()) {
    const e = { t: now - (14 - i) * 3600000 * 5, token: h.token, item: kits[i % 4], qty: 1, point: points[i % 4], prev };
    e.hash = await chainHash(e, prev);
    prev = e.hash;
    S.ledger.push(e);
    h.redeemed = true;
  }
  S.audit = [];
  S.alerts = [];
  save();
  await audit('System initialised', '168 synthetic households generated; keys created in simulated KMS', 'info');
}
