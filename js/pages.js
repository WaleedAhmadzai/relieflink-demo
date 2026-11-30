// All screens and their actions.
import {
  esc, encrypt, decrypt, keyedHash, newToken, score, band, MODEL, GEO, DISTRICTS, fairnessAudit,
  chainHash, verifyChain, maskPhone, fmtTime, ago, short, sha256, keyInfo,
} from './core.js';
import { S, save, audit, alert, trackRead } from './store.js';
import { icon, toast, modal, closeModal, badgeFor, ring, explain, tokenArt } from './ui.js';

let rerender = () => {};
export const setRender = (fn) => (rerender = fn);
const go = (page) => { const t = '#/' + page; if (location.hash === t) rerender(); else location.hash = t; };

/* =====================================================================
   ROLES & ACCESS CONTROL (least privilege)
   ===================================================================== */
export const ROLES = {
  field: { name: 'Field worker', who: 'Sadia · Dadu field team', home: 'register', icon: 'register', blurb: 'Registers households offline with audio consent.' },
  caseworker: { name: 'Caseworker', who: 'Farhan · PDMA Sindh', home: 'cases', icon: 'cases', blurb: 'Reviews advisory scores and makes the final call.' },
  distribution: { name: 'Distribution officer', who: 'Usman · Johi camp', home: 'distribute', icon: 'distribute', blurb: 'Hands out aid against tokens, never ID numbers.' },
  donor: { name: 'Donor / authority', who: 'Partner NGO viewer', home: 'donor', icon: 'donor', blurb: 'Sees aggregated, k-anonymous impact figures only.' },
  beneficiary: { name: 'Beneficiary', who: 'Household with a voucher', home: 'privacy', icon: 'privacy', blurb: 'Views, exports, corrects or deletes their own data.' },
  security: { name: 'Security lead & DPO', who: 'Incident command', home: 'security', icon: 'security', blurb: 'Watches the audit trail, alerts and breach response.' },
};
export const NAV = [
  { id: 'register', title: 'Register household', icon: 'register', roles: ['field'] },
  { id: 'cases', title: 'Case review', icon: 'cases', roles: ['caseworker'] },
  { id: 'model', title: 'Model & fairness', icon: 'model', roles: ['caseworker', 'security'] },
  { id: 'distribute', title: 'Aid distribution', icon: 'distribute', roles: ['distribution'] },
  { id: 'donor', title: 'Impact dashboard', icon: 'donor', roles: ['donor', 'security'] },
  { id: 'privacy', title: 'Privacy Centre', icon: 'privacy', roles: ['beneficiary'] },
  { id: 'security', title: 'Security & DPO', icon: 'security', roles: ['security'] },
  { id: 'compliance', title: 'Compliance map', icon: 'compliance', roles: Object.keys(ROLES) },
];
export const canSee = (id) => NAV.find((n) => n.id === id)?.roles.includes(S.role);

const head = (title, sub, actions = '') => `
  <header class="page-head">
    <div><h1>${title}</h1><p>${sub}</p></div>
    ${actions ? `<div class="page-actions">${actions}</div>` : ''}
  </header>`;

const law = (t) => `<span class="law">${t}</span>`;

/* =====================================================================
   LANDING
   ===================================================================== */
export function landing() {
  const feats = [
    ['register', 'Consent-first registration', 'Audio consent in Urdu or English, separate research consent, equal Accept / Decline buttons and an ID-optional pathway.', 'GDPR Art. 6–7 · 9'],
    ['model', 'Explainable priority scoring', 'Every point of the need score is explained. The model only advises, a caseworker decides, and households can appeal.', 'GDPR Art. 22 · ACM 1.4'],
    ['distribute', 'Token-based aid', 'Aid is collected with a voucher token. No CNIC at the counter and a hash-chained ledger that exposes tampering.', 'PECA s.5 · s.14 · s.16'],
    ['donor', 'Aggregate-only dashboards', 'Donors see district totals with cells under 10 suppressed. Row-level export does not exist.', 'GDPR Rec. 26 · PECA s.4'],
    ['privacy', 'Privacy Centre', 'Households see, download, correct or delete their data, and withdraw consent as easily as they gave it.', 'GDPR Art. 15–17 · 20'],
  ];
  const filters = [
    ['Ethics', 'IEEE I.1 · ACM 1.2 / 1.6', 'heart'],
    ['Data privacy', 'GDPR · draft PDPB', 'privacy'],
    ['Cyber crime', 'PECA 2016', 'security'],
    ['Revenue', 'No ads · no data sales', 'ban'],
    ['IP & licences', 'MIT / BSD / Apache-2.0', 'file'],
    ['Organisation', 'Matrix team · Secure SDLC', 'users'],
  ];
  return `
  <div class="landing">
    <nav class="lnav">
      <a class="brand" href="#/">${icon('drop')}<span>ReliefLink</span></a>
      <div class="lnav-links">
        <a href="#features">Features</a><a href="#filters">Compliance</a><a href="#roles">Live demo</a><a href="#team">Team</a>
      </div>
      <div class="lnav-right">
        <button class="icon-btn" data-act="theme" aria-label="Toggle theme">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
        <a class="btn btn-primary btn-sm" href="#roles">Launch demo ${icon('arrow')}</a>
      </div>
    </nav>

    <section class="hero">
      <div class="hero-bg"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div><div class="grain"></div></div>
      <div class="hero-inner">
        <div class="hero-copy">
          <span class="eyebrow">${icon('sparkle')} CS4001 Professional Practices · Compliance &amp; Ethics Audit</span>
          <h1>Flood relief that <em>never holds data</em> it could be tempted to sell.</h1>
          <p class="lead">ReliefLink is an offline-first registration and aid-coordination platform for NGOs and disaster authorities in Pakistan. It was designed to pass GDPR, the draft PDPB, PECA 2016 and the IEEE/ACM codes <b>by design rather than by patching</b>.</p>
          <div class="hero-cta">
            <a class="btn btn-primary btn-lg" href="#roles">Try the live demo ${icon('arrow')}</a>
            <a class="btn btn-glass btn-lg" href="#filters">See the compliance map</a>
          </div>
          <div class="hero-stats">
            <div><b>~12</b><span>data fields, nothing more</span></div>
            <div><b>0</b><span>ads, trackers or data sales</span></div>
            <div><b>k ≥ 10</b><span>for every donor statistic</span></div>
            <div><b>72 h</b><span>breach notification target</span></div>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="phone">
            <div class="phone-top"><span></span></div>
            <div class="phone-screen">
              <div class="ps-head"><span class="ps-dot"></span> Consent · اردو ${icon('volume')}</div>
              <p class="ps-text">ریلیف لنک امداد کی فراہمی کے لیے صرف ضروری معلومات محفوظ کرے گا۔</p>
              <div class="ps-row"><span class="ps-btn yes">قبول ہے</span><span class="ps-btn no">قبول نہیں</span></div>
              <div class="ps-sep"></div>
              <div class="ps-voucher">
                <div><small>Voucher token</small><b>RL-7KQ2-M9XD</b><small class="ok">${icon('check')} No CNIC needed</small></div>
                <div class="ps-qr"></div>
              </div>
            </div>
          </div>
          <div class="float-card fc1">${icon('key')}<div><b>CNIC → keyed hash</b><small>HMAC-SHA256 · number discarded</small></div></div>
          <div class="float-card fc2">${icon('lock')}<div><b>AES-256-GCM</b><small>field-level encryption</small></div></div>
          <div class="float-card fc3">${icon('link')}<div><b>Ledger verified</b><small>hash chain intact</small></div></div>
        </div>
      </div>
      <svg class="waves" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path class="w1" d="M0 64c120-24 240-24 360 0s240 24 360 0 240-24 360 0 240 24 360 0v56H0z"/>
        <path class="w2" d="M0 80c120-20 240-20 360 0s240 20 360 0 240-20 360 0 240 20 360 0v40H0z"/>
      </svg>
    </section>

    <section class="lsec" id="problem">
      <div class="problem">
        <div>
          <span class="kicker">The problem</span>
          <h2>Paper forms and WhatsApped ID cards put displaced families at risk.</h2>
        </div>
        <div class="problem-list">
          <div>${icon('users')}<p><b>Duplicates and gaps.</b> Shared spreadsheets register some households twice and miss others entirely.</p></div>
          <div>${icon('ban')}<p><b>Exclusion.</b> Families without CNICs, often women-headed or nomadic, can be turned away.</p></div>
          <div>${icon('alert')}<p><b>Exposure.</b> Photographed ID cards and GPS pins of vulnerable households leak into chats, scams and the dark web.</p></div>
        </div>
      </div>
    </section>

    <section class="lsec" id="features">
      <span class="kicker">Five core features</span>
      <h2 class="sec-title">Each feature is also a compliance control.</h2>
      <div class="feat-grid">
        ${feats.map(([ic, t, d, l], i) => `
          <article class="feat ${i === 0 ? 'feat-wide' : ''}">
            <div class="feat-ic">${icon(ic)}</div>
            <h3>${t}</h3><p>${d}</p><span class="law">${l}</span>
          </article>`).join('')}
      </div>
    </section>

    <section class="lsec" id="filters">
      <span class="kicker">Professional practice filters</span>
      <h2 class="sec-title">Six filters, all passed.</h2>
      <div class="filters">
        ${filters.map(([t, s, ic]) => `<div class="filter">${icon(ic)}<div><b>${t}</b><small>${s}</small></div><span class="pass">${icon('check')} Pass</span></div>`).join('')}
      </div>
      <div class="arch">
        <div class="arch-node"><small>Field app</small><b>Offline-first</b><span>Encrypted local DB · remote wipe</span></div>
        <div class="arch-flow">TLS 1.3</div>
        <div class="arch-node strong"><small>ReliefLink core · Pakistan</small><b>API + scoring</b><span>RBAC · MFA · audit log · SIEM</span></div>
        <div class="arch-flow">split</div>
        <div class="arch-stack">
          <div class="arch-node"><small>Identity vault</small><b>AES-256-GCM</b><span>Keys in HSM / KMS</span></div>
          <div class="arch-node"><small>Analytics</small><b>Aggregates only</b><span>k ≥ 10 suppression</span></div>
        </div>
      </div>
    </section>

    <section class="lsec" id="roles">
      <span class="kicker">Live demo</span>
      <h2 class="sec-title">Pick a role and walk through the system.</h2>
      <p class="sec-sub">Each role sees only what it needs. Try opening another role's page and you'll see access control and the audit log at work.</p>
      <div class="role-grid">
        ${Object.entries(ROLES).map(([k, r]) => `
          <button class="role-card" data-act="pick-role" data-role="${k}">
            <span class="role-ic">${icon(r.icon)}</span>
            <b>${r.name}</b><small>${r.who}</small><p>${r.blurb}</p>
            <span class="role-go">Enter ${icon('arrow')}</span>
          </button>`).join('')}
      </div>
      <div class="tour">
        <b>${icon('sparkle')} Suggested 5-minute tour</b>
        <ol><li>Field worker: register a household</li><li>Caseworker: review and approve it</li><li>Distribution: redeem the voucher, then try tampering</li><li>Beneficiary: export, then delete the data</li><li>Security & DPO: run the breach simulation</li></ol>
      </div>
    </section>

    <section class="lsec" id="team">
      <span class="kicker">Group</span>
      <h2 class="sec-title">Built by</h2>
      <div class="team">
        <div class="member"><div class="avatar a1">JM</div><b>Jaisha Muhammad</b><small>23i-2010</small><p>Parts A & B: product vision, architecture, GDPR / PDPB audit. Product owner and DPO.</p></div>
        <div class="member"><div class="avatar a2">WA</div><b>Waleed Ahmedzai</b><small>23i-2128</small><p>Parts C & D: revenue and attention-economy audit, PECA 2016 mapping, incident response. Security lead.</p></div>
        <div class="member"><div class="avatar a3">MZ</div><b>Maryam Zafar</b><small>23i-2026</small><p>Parts E–G: bias and harm, IEEE/ACM mapping, matrix org, Secure SDLC, risk register. Engineering, ML and QA.</p></div>
      </div>
    </section>

    <footer class="lfoot">
      <div class="brand">${icon('drop')}<span>ReliefLink</span></div>
      <p><b>Disclosure.</b> Academic demonstration for CS4001 Professional Practices in IT (Fall 2026). ReliefLink Foundation, its contacts and every household in this demo are fictional; all data is synthetic and generated in your browser. Nothing is sent to a server. The scoring model is a simplified transparent model standing in for the planned gradient-boosted model. Parts of the code were written with AI assistance.</p>
    </footer>
  </div>`;
}

/* =====================================================================
   1. REGISTRATION WIZARD (field worker)
   ===================================================================== */
const TXT = {
  en: {
    core: 'ReliefLink will record your household’s name, phone (optional), union council, household size and damage, only to plan and deliver aid. If you give your CNIC it is turned into a one-way code and the number is not kept. Your data stays in Pakistan and is deleted 24 months after the programme ends. You can see, correct or delete it at any time.',
    research: 'May we use your information, without your name, to check that aid is being shared fairly? Saying no will not change the aid you receive in any way.',
    sensitive: 'Telling us about a disability or chronic illness in your household can raise your priority. It is optional and is stored encrypted.',
    yes: 'Accept', no: 'Decline',
  },
  ur: {
    core: 'ریلیف لنک امداد کی منصوبہ بندی اور فراہمی کے لیے آپ کے گھرانے کا نام، فون نمبر (اختیاری)، یونین کونسل، افرادِ خانہ کی تعداد اور نقصان کی تفصیل محفوظ کرے گا۔ آپ کا شناختی کارڈ نمبر ایک خفیہ کوڈ میں بدل دیا جاتا ہے اور نمبر محفوظ نہیں کیا جاتا۔ معلومات پاکستان میں ہی رہیں گی اور پروگرام ختم ہونے کے 24 ماہ بعد حذف کر دی جائیں گی۔ آپ کسی بھی وقت اپنی معلومات دیکھ، درست یا حذف کر سکتے ہیں۔',
    research: 'کیا آپ اجازت دیتے ہیں کہ آپ کا نام ظاہر کیے بغیر آپ کی معلومات امداد کی منصفانہ تقسیم کی جانچ کے لیے استعمال ہوں؟ انکار کرنے سے آپ کی امداد پر کوئی اثر نہیں پڑے گا۔',
    sensitive: 'گھر میں معذوری یا دائمی بیماری کے بارے میں بتانے سے آپ کی ترجیح بڑھ سکتی ہے۔ یہ اختیاری ہے اور خفیہ طور پر محفوظ کیا جاتا ہے۔',
    yes: 'قبول ہے', no: 'قبول نہیں',
  },
};
const W0 = () => ({ step: 1, lang: 'en', consent: { core: null, research: null, sensitive: null }, teachBack: false, form: { district: 'Dadu', size: 5, under5: 1, elderly: 0, damage: 2 }, preview: null, result: null, stopped: false });
let W = W0();

const STEPS = ['Consent', 'Household', 'What gets stored', 'Voucher'];
function stepper() {
  return `<ol class="stepper">${STEPS.map((s, i) => `<li class="${W.step === i + 1 ? 'on' : W.step > i + 1 ? 'done' : ''}"><span>${W.step > i + 1 ? icon('check') : i + 1}</span>${s}</li>`).join('')}</ol>`;
}
function consentCard(key, title, required, lawTxt) {
  const t = TXT[W.lang];
  const v = W.consent[key];
  const disabled = key !== 'core' && W.consent.core !== true;
  return `
  <div class="consent ${v === true ? 'is-yes' : v === false ? 'is-no' : ''} ${disabled ? 'is-disabled' : ''}">
    <div class="consent-head"><b>${title}</b>${required ? '<span class="badge b-muted">Needed to register</span>' : '<span class="badge b-ok">Optional</span>'}${law(lawTxt)}</div>
    <p dir="${W.lang === 'ur' ? 'rtl' : 'ltr'}" class="${W.lang === 'ur' ? 'urdu' : ''}">${t[key]}</p>
    <div class="consent-actions">
      <button class="btn btn-choice ${v === true ? 'sel' : ''}" data-act="consent" data-k="${key}" data-v="1" ${disabled ? 'disabled' : ''}>${icon('check')} ${t.yes}</button>
      <button class="btn btn-choice ${v === false ? 'sel' : ''}" data-act="consent" data-k="${key}" data-v="0" ${disabled ? 'disabled' : ''}>${icon('x')} ${t.no}</button>
      <button class="btn btn-ghost btn-sm" data-act="speak" data-k="${key}">${icon('volume')} Listen</button>
    </div>
  </div>`;
}

export function register() {
  let body = '';
  if (W.stopped) {
    body = `<div class="card card-pad center-card">
      <div class="big-ic ic-muted">${icon('ban')}</div>
      <h2>Registration stopped. Nothing was recorded.</h2>
      <p class="muted">Core consent was declined, so no data was stored on this device or the server. The household is referred to the manual relief desk, where aid is still available.</p>
      <div class="row-gap"><button class="btn btn-primary" data-act="wiz-reset">${icon('refresh')} Start a new registration</button></div>
      <p class="tiny">${law('GDPR Art. 7(4)')} ${law('ACM 1.6')} Declining never blocks access to aid.</p></div>`;
  } else if (W.step === 1) {
    const ok = W.consent.core === true && W.teachBack;
    body = `
    <div class="grid-main">
      <div class="card card-pad">
        <div class="card-title-row"><h3>Informed consent</h3>
          <div class="seg seg-sm" role="group" aria-label="Language">
            <button class="${W.lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en">English</button>
            <button class="${W.lang === 'ur' ? 'on' : ''}" data-act="lang" data-v="ur">اردو</button>
          </div>
        </div>
        <p class="muted small">Read aloud or play the audio for low-literacy users. Each purpose has its own choice and both buttons carry equal weight, with nothing pre-selected.</p>
        ${consentCard('core', '1 · Aid service', true, 'GDPR Art. 6(1)(a)')}
        ${consentCard('research', '2 · Fairness research', false, 'GDPR Art. 7(4)')}
        ${consentCard('sensitive', '3 · Disability & health', false, 'GDPR Art. 9(2)(a)')}
        <label class="check ${W.consent.core !== true ? 'is-disabled' : ''}"><input type="checkbox" data-on="teachback" ${W.teachBack ? 'checked' : ''} ${W.consent.core !== true ? 'disabled' : ''}/> <span>Teach-back done: the person explained in their own words what they agreed to.</span></label>
        <div class="wiz-foot">
          <span class="muted small">${W.consent.core === false ? 'Core consent declined.' : ok ? 'Ready.' : 'Record core consent and the teach-back check to continue.'}</span>
          ${W.consent.core === false
            ? `<button class="btn btn-ghost" data-act="wiz-stop">End without recording ${icon('arrow')}</button>`
            : `<button class="btn btn-primary" data-act="wiz-next" ${ok ? '' : 'disabled'}>Continue ${icon('arrow')}</button>`}
        </div>
      </div>
      <aside class="stack">
        <div class="card card-pad side-note">
          <h4>${icon('ban')} No dark patterns</h4>
          <ul class="ticks"><li>No pre-ticked boxes</li><li>Decline is as visible as Accept</li><li>No countdown timers or pressure</li><li>Withdraw anytime in the Privacy Centre</li></ul>
          <p class="tiny">Following Mathur et al. (CSCW 2019) on dark patterns.</p>
        </div>
        <div class="card card-pad side-note">
          <h4>${icon('wifioff')} Works offline</h4>
          <p class="small muted">In the field app, records are encrypted on the device and synced when there is signal. Lost phones can be remote-wiped.</p>
        </div>
      </aside>
    </div>`;
  } else if (W.step === 2) {
    const f = W.form;
    const sens = W.consent.sensitive === true;
    const res = W.consent.research === true;
    body = `
    <div class="grid-main">
      <form class="card card-pad" id="hh-form" autocomplete="off" novalidate>
        <h3>Household details</h3>
        <p class="muted small">Only what aid delivery needs. Location is recorded to union-council level, never GPS.</p>
        <div class="form-grid">
          <label class="field span-2"><span>Name of household head <i>*</i></span><input name="name" maxlength="60" value="${esc(f.name || '')}" placeholder="e.g. Zainab Bibi" required /></label>
          <label class="field"><span>Mobile number <em>optional</em></span><input name="phone" inputmode="numeric" maxlength="11" value="${esc(f.phone || '')}" placeholder="03XXXXXXXXX" /></label>
          <label class="field"><span>CNIC <em>optional</em></span><input name="cnic" inputmode="numeric" maxlength="15" value="${esc(f.cnic || '')}" placeholder="13 digits" ${f.noId ? 'disabled' : ''} /></label>
          <label class="check span-2"><input type="checkbox" name="noId" data-on="noid" ${f.noId ? 'checked' : ''}/> <span><b>No ID document.</b> Use the ID-optional pathway with community verification.</span></label>
          <label class="field span-2 ${f.noId ? '' : 'hidden'}" id="verifier-wrap"><span>Community verifier (e.g. union council member)</span><input name="verifier" maxlength="60" value="${esc(f.verifier || '')}" placeholder="Name and role of verifier" /></label>
          <label class="field"><span>District</span><select name="district" data-on="district">${DISTRICTS.map((d) => `<option ${f.district === d ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
          <label class="field"><span>Union council</span><select name="uc" id="uc-select">${GEO[f.district || 'Dadu'].map((u) => `<option ${f.uc === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
          <label class="field"><span>Household size</span><input type="number" name="size" min="1" max="20" value="${esc(f.size)}" /></label>
          <label class="field"><span>Children under 5</span><input type="number" name="under5" min="0" max="10" value="${esc(f.under5)}" /></label>
          <label class="field"><span>Members aged 65+</span><input type="number" name="elderly" min="0" max="10" value="${esc(f.elderly)}" /></label>
          <div class="field"><span>Shelter damage</span>
            <div class="seg seg-radio">${['None', 'Partial', 'Severe', 'Destroyed'].map((l, i) => `<label><input type="radio" name="damage" value="${i}" ${+f.damage === i ? 'checked' : ''}/><span>${l}</span></label>`).join('')}</div>
          </div>
          <label class="switch"><input type="checkbox" name="livelihood" ${f.livelihood ? 'checked' : ''}/><span class="sw"></span><span>Livelihood lost (crops, livestock, work)</span></label>
          <label class="switch"><input type="checkbox" name="displaced" ${f.displaced ? 'checked' : ''}/><span class="sw"></span><span>Currently displaced from home</span></label>
          <label class="switch ${sens ? '' : 'is-disabled'}"><input type="checkbox" name="disability" ${f.disability && sens ? 'checked' : ''} ${sens ? '' : 'disabled'}/><span class="sw"></span><span>Disability or chronic illness in household ${sens ? '' : '<em>(no Art. 9 consent)</em>'}</span></label>
          <div class="field ${res ? '' : 'is-disabled'}"><span>Household head is a woman <em>${res ? 'audit only, not used in scoring' : 'no research consent'}</em></span>
            <div class="seg seg-radio">${['Yes', 'No', 'Prefer not to say'].map((l, i) => `<label><input type="radio" name="femaleHeaded" value="${['yes', 'no', ''][i]}" ${(f.femaleHeaded ?? '') === ['yes', 'no', ''][i] ? 'checked' : ''} ${res ? '' : 'disabled'}/><span>${l}</span></label>`).join('')}</div>
          </div>
        </div>
        <div id="form-err" class="callout c-danger hidden"></div>
        <div class="wiz-foot">
          <button type="button" class="btn btn-ghost" data-act="wiz-back">${icon('back')} Back</button>
          <button type="button" class="btn btn-primary" data-act="wiz-preview">Review what will be stored ${icon('arrow')}</button>
        </div>
      </form>
      <aside class="stack">
        <div class="card card-pad side-note">
          <h4>${icon('ban')} Never collected</h4>
          <div class="never">${['Religion', 'Ethnicity', 'Political views', 'Fingerprints', 'Photos', 'GPS location', 'Contacts', 'Advertising IDs'].map((x) => `<span>${x}</span>`).join('')}</div>
          <p class="tiny">${law('GDPR Art. 5(1)(c)')} Data minimisation: what we never collect can never leak.</p>
        </div>
        <div class="card card-pad side-note">
          <h4>${icon('users')} Inclusion by design</h4>
          <p class="small muted">Assisted registration by female staff, an ID-optional pathway and voice-based screens protect women-headed, undocumented and low-literacy households.</p>
        </div>
      </aside>
    </div>`;
  } else if (W.step === 3) {
    const p = W.preview;
    const rows = [
      ['Name of head', esc(p.plain.name), `<code>${esc(short(p.enc.name, 28))}</code>`, 'AES-256-GCM encrypted'],
      ['Mobile', p.plain.phone ? esc(p.plain.phone) : '—', p.enc.phone ? `<code>${esc(short(p.enc.phone, 28))}</code> + masked ${maskPhone(p.plain.phone.slice(-4))}` : '—', 'Encrypted · masked in UI'],
      ['CNIC', p.plain.cnic ? esc(p.plain.cnic) : (p.plain.noId ? 'No ID (community verified)' : '—'), p.cnicHash ? `<code>${short(p.cnicHash, 28)}</code>` : '—', p.cnicHash ? 'Keyed hash · number discarded' : 'Nothing stored'],
      ['Location', `${esc(p.plain.district)} · ${esc(p.plain.uc)}`, `${esc(p.plain.district)} · ${esc(p.plain.uc)}`, 'Union council only'],
      ['Household', `${p.plain.size} people · ${p.plain.under5} under 5 · ${p.plain.elderly} aged 65+`, 'same', 'Needed for scoring'],
      ['Disability', W.consent.sensitive ? (p.plain.disability ? 'Yes' : 'No') : 'Not asked', p.enc.disability ? `<code>${esc(short(p.enc.disability, 28))}</code>` : '—', W.consent.sensitive ? 'Encrypted · Art. 9 consent' : 'No consent, not stored'],
      ['Woman-headed', W.consent.research ? (p.plain.femaleHeaded || 'Not given') : 'Not asked', W.consent.research && p.plain.femaleHeaded ? esc(p.plain.femaleHeaded) : '—', 'Fairness audit only'],
    ];
    body = `
    <div class="grid-main">
      <div class="card card-pad">
        <h3>What actually gets stored</h3>
        <p class="muted small">This is the privacy-by-design transformation applied before anything is saved. The left column exists only in this screen's memory.</p>
        ${p.dup ? `<div class="callout c-warn">${icon('alert')}<div><b>Possible duplicate.</b> This CNIC's keyed hash matches <b>${esc(p.dup)}</b>. The two can be matched without anyone seeing either CNIC. ${law('PECA s.14')}</div></div>` : ''}
        <div class="table-wrap"><table class="table store-table">
          <thead><tr><th>Field</th><th>Entered</th><th>Stored as</th><th>Protection</th></tr></thead>
          <tbody>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td><span class="chip">${r[3]}</span></td></tr>`).join('')}</tbody>
        </table></div>
        <div class="wiz-foot">
          <button class="btn btn-ghost" data-act="wiz-back">${icon('back')} Edit</button>
          ${p.dup
            ? `<div class="row-gap"><button class="btn btn-ghost" data-act="wiz-dup-cancel">Don't save duplicate</button><button class="btn btn-primary" data-act="wiz-save">Save anyway for review</button></div>`
            : `<button class="btn btn-primary" data-act="wiz-save">${icon('lock')} Encrypt &amp; save</button>`}
        </div>
      </div>
      <aside class="stack">
        <div class="card card-pad">
          <h4>Advisory priority</h4>
          <div class="score-mini">${ring(p.s.score, 96)}<div>${badgeFor(p.s.band)}<p class="small muted">Sent to the caseworker queue. A person makes the final decision.</p></div></div>
        </div>
        <div class="card card-pad side-note">
          <h4>${icon('key')} Keys stay separate</h4>
          <p class="small muted">The encryption key and the hashing key sit in the simulated KMS, apart from the data. A database dump on its own is unreadable.</p>
        </div>
      </aside>
    </div>`;
  } else if (W.step === 4) {
    const r = W.result;
    body = `
    <div class="grid-main">
      <div class="card card-pad voucher-wrap">
        <div class="voucher">
          <div class="v-left">
            <span class="v-brand">${icon('drop')} ReliefLink voucher</span>
            <span class="v-label">Token</span>
            <b class="v-token">${esc(r.token)}</b>
            <div class="v-meta"><span>${esc(r.id)}</span><span>${esc(r.district)} · ${esc(r.uc)}</span></div>
            <span class="v-ok">${icon('check')} No CNIC needed to collect aid</span>
          </div>
          <div class="v-right">${tokenArt(r.tokenHash)}<small>visual code (demo)</small></div>
        </div>
        <div class="sms">
          <div class="sms-head">${icon('sms')} SMS from registered sender <b>RELIEFLNK</b></div>
          <p>Registration complete. Your voucher is ${esc(r.token)}. Keep it private. ReliefLink will NEVER ask you for money or your PIN. Help: 0800-00-000. Reply DELETE to 8123 to erase your data.</p>
        </div>
        <div class="wiz-foot">
          <button class="btn btn-ghost" data-act="wiz-reset">${icon('refresh')} Register another household</button>
          <button class="btn btn-primary" data-act="tour-caseworker">Review as caseworker ${icon('arrow')}</button>
        </div>
      </div>
      <aside class="stack">
        <div class="card card-pad side-note">
          <h4>${icon('check')} Saved securely</h4>
          <ul class="ticks"><li>Identity fields encrypted</li><li>CNIC stored only as a keyed hash</li><li>Consent receipt recorded (${W.lang === 'ur' ? 'Urdu' : 'English'})</li><li>Entry added to the audit log</li></ul>
        </div>
        <div class="card card-pad side-note">
          <h4>${icon('bell')} Transactional messages only</h4>
          <p class="small muted">No marketing, streaks or engagement nudges. Messages are limited to vouchers and appointments. ${law('PECA s.25')}</p>
        </div>
      </aside>
    </div>`;
  }
  return `${head('Register a household', 'Consent-first, minimal and ID-optional. Every step maps to a GDPR or PECA control.')}
    ${W.stopped ? '' : stepper()}${body}`;
}

function readForm() {
  const fd = new FormData(document.getElementById('hh-form'));
  const f = Object.fromEntries(fd.entries());
  return {
    name: (f.name || '').trim(),
    phone: (f.phone || '').replace(/\D/g, ''),
    cnic: (f.cnic || '').replace(/\D/g, ''),
    noId: !!f.noId,
    verifier: (f.verifier || '').trim(),
    district: f.district,
    uc: f.uc,
    size: +f.size || 1,
    under5: +f.under5 || 0,
    elderly: +f.elderly || 0,
    damage: +f.damage || 0,
    livelihood: !!f.livelihood,
    displaced: !!f.displaced,
    disability: !!f.disability,
    femaleHeaded: f.femaleHeaded ?? '',
  };
}
function validate(f) {
  if (f.name.length < 2) return 'Enter the name of the household head.';
  if (f.phone && !/^03\d{9}$/.test(f.phone)) return 'Mobile number should look like 03XXXXXXXXX (11 digits), or leave it empty.';
  if (!f.noId && f.cnic && f.cnic.length !== 13) return 'CNIC must have 13 digits, or tick “No ID document”.';
  if (f.noId && f.verifier.length < 3) return 'Add the community verifier for the ID-optional pathway.';
  if (f.size < 1 || f.size > 20) return 'Household size should be between 1 and 20.';
  if (f.under5 + f.elderly > f.size) return 'Children under 5 plus elderly members cannot exceed household size.';
  return null;
}

/* =====================================================================
   2. CASE REVIEW (caseworker)
   ===================================================================== */
const C = { page: 1, district: 'all', band: 'all', status: 'all', sel: null, revealed: {}, override: false };
const PER = 8;
function filtered() {
  return S.households
    .filter((h) => (C.district === 'all' || h.district === C.district) && (C.band === 'all' || h.band === C.band) && (C.status === 'all' || (C.status === 'appeal' ? h.appeal : h.status === C.status)))
    .sort((a, b) => (b.appeal - a.appeal) || (a.status === 'pending' ? -1 : 0) - (b.status === 'pending' ? -1 : 0) || b.createdAt - a.createdAt);
}
export function cases() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PER));
  C.page = Math.min(C.page, pages);
  const slice = list.slice((C.page - 1) * PER, C.page * PER);
  if (!C.sel || !S.households.find((h) => h.id === C.sel)) C.sel = slice[0]?.id;
  const h = S.households.find((x) => x.id === C.sel);
  const pending = S.households.filter((x) => x.status === 'pending').length;
  const appeals = S.households.filter((x) => x.appeal).length;
  const sel = (name, opts, cur) => `<select data-on="cfilter" data-k="${name}">${opts.map(([v, l]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;

  return `${head('Case review', `${pending} awaiting decision · ${appeals} appeal${appeals === 1 ? '' : 's'} · scores are advisory, you decide.`,
    `<button class="btn btn-ghost" data-act="export-csv">${icon('download')} Export CSV</button>`)}
  <div class="cases-layout">
    <div class="card">
      <div class="filters-bar">
        ${sel('district', [['all', 'All districts'], ...DISTRICTS.map((d) => [d, d])], C.district)}
        ${sel('band', [['all', 'All priorities'], ['High', 'High'], ['Medium', 'Medium'], ['Low', 'Low']], C.band)}
        ${sel('status', [['all', 'All statuses'], ['pending', 'Pending'], ['approved', 'Approved'], ['overridden', 'Overridden'], ['appeal', 'Appeals']], C.status)}
      </div>
      <div class="case-list">
        ${slice.map((x) => `
          <button class="case-row ${x.id === C.sel ? 'sel' : ''}" data-act="sel-case" data-id="${x.id}">
            <span class="cr-score" style="--v:${x.score}">${x.score}</span>
            <span class="cr-main"><b>${x.id}${x.appeal ? ' <span class="badge b-warn">Appeal</span>' : ''}</b><small>${esc(x.district)} · ${esc(x.uc)} · ${x.size} people</small></span>
            <span class="cr-side">${badgeFor(x.band)}<small class="st st-${x.status}">${x.status}</small></span>
          </button>`).join('') || '<div class="empty">No households match these filters.</div>'}
      </div>
      <div class="pager">
        <button class="btn btn-ghost btn-sm" data-act="page" data-d="-1" ${C.page <= 1 ? 'disabled' : ''}>${icon('back')}</button>
        <span>Page ${C.page} of ${pages} · ${list.length} households</span>
        <button class="btn btn-ghost btn-sm" data-act="page" data-d="1" ${C.page >= pages ? 'disabled' : ''}>${icon('arrow')}</button>
      </div>
      <p class="tiny pad-x">Paginated on purpose: no infinite scroll. ${law('Feature audit C.4')}</p>
    </div>
    ${h ? caseDetail(h) : '<div class="card card-pad empty">Select a household.</div>'}
  </div>`;
}
function caseDetail(h) {
  const name = C.revealed[h.id];
  return `
  <div class="card card-pad case-detail">
    <div class="cd-head">
      <div>
        <span class="muted small">Household</span>
        <h2>${h.id} ${h.appeal ? '<span class="badge b-warn">Human review requested</span>' : ''}</h2>
        <div class="cd-meta"><span>${icon('globe')} ${esc(h.district)} · ${esc(h.uc)}</span><span>${icon('key')} ${esc(h.idPath)}</span><span>${icon('phone')} ${maskPhone(h.phoneLast4)}</span></div>
      </div>
      ${ring(h.score, 104)}
    </div>
    <div class="identity">
      <div><span class="muted small">Name of head</span><b class="${name ? '' : 'redacted'}">${name ? esc(name) : '•••••• ••••'}</b></div>
      ${name ? `<span class="chip">${icon('eye')} Revealed and logged</span>` : `<button class="btn btn-soft btn-sm" data-act="reveal" data-id="${h.id}">${icon('eye')} Reveal (logged)</button>`}
    </div>
    <div class="cd-section">
      <div class="card-title-row"><h4>Why this score?</h4>${badgeFor(h.band)}</div>
      ${explain(h.contribs, MODEL.bias)}
      <div class="callout c-info">${icon('scale')}<div><b>Advisory only.</b> The model suggests, you decide. Gender, religion and ethnicity are never inputs. ${law('GDPR Art. 22')} ${law('IEEE I.1')}</div></div>
    </div>
    ${h.override ? `<div class="callout c-warn">${icon('switch')}<div><b>Overridden to ${h.band}</b> by ${esc(h.override.by)}, co-approved by ${esc(h.override.second)}: “${esc(h.override.reason)}”</div></div>` : ''}
    ${C.override ? `
      <div class="override">
        <h4>Override with four-eyes approval</h4>
        <div class="form-grid">
          <label class="field"><span>New priority</span><select id="ov-band"><option>High</option><option>Medium</option><option>Low</option></select></label>
          <label class="field"><span>Second approver</span><select id="ov-second"><option value="">Choose…</option><option>Ayesha (Supervisor)</option><option>Kamran (Senior caseworker)</option></select></label>
          <label class="field span-2"><span>Reason (recorded in the audit log)</span><textarea id="ov-reason" rows="2" maxlength="240" placeholder="e.g. Field visit found pregnant member and no shelter"></textarea></label>
        </div>
        <div class="row-gap"><button class="btn btn-ghost" data-act="ov-cancel">Cancel</button><button class="btn btn-primary" data-act="ov-save" data-id="${h.id}">Apply override</button></div>
      </div>` : `
      <div class="cd-actions">
        <button class="btn btn-primary" data-act="approve" data-id="${h.id}" ${h.status === 'approved' && !h.appeal ? 'disabled' : ''}>${icon('check')} ${h.status === 'approved' && !h.appeal ? 'Approved' : 'Approve'}</button>
        <button class="btn btn-ghost" data-act="ov-open">${icon('switch')} Override</button>
        <button class="btn btn-ghost" data-act="verify-field" data-id="${h.id}">${icon('users')} Request field verification</button>
      </div>`}
  </div>`;
}

/* =====================================================================
   3. MODEL & FAIRNESS
   ===================================================================== */
const M = { biased: false, audit: null, wi: { size: 6, under5: 2, elderly: 1, damage: 2, disability: false, livelihood: true, displaced: false } };
export function model() {
  M.audit ||= fairnessAudit({ biased: M.biased });
  const a = M.audit;
  const dimNames = { district: 'District', head: 'Gender of household head', disability: 'Disability status' };
  const dimBlock = (k) => {
    const d = a.dims[k];
    const max = Math.max(...d.rows.map((r) => r.recall));
    const min = Math.min(...d.rows.map((r) => r.recall));
    return `<div class="fair-dim">
      <div class="card-title-row"><b>${dimNames[k]}</b><span class="badge ${d.gap <= a.threshold ? 'b-ok' : 'b-danger'}">gap ${d.gap.toFixed(1)} pp</span></div>
      ${d.rows.sort((x, y) => y.recall - x.recall).map((r) => `
        <div class="frow ${r.recall === min && d.gap > a.threshold ? 'worst' : ''}">
          <span>${esc(r.group)}</span>
          <span class="ftrack"><span class="fbar" style="width:${(r.recall * 100).toFixed(1)}%"></span><span class="fmark" style="left:${(max * 100 - a.threshold).toFixed(1)}%"></span></span>
          <b>${(r.recall * 100).toFixed(1)}%</b>
        </div>`).join('')}
    </div>`;
  };
  return `${head('Model & fairness', 'Explainable, advisory and blocked from release if it treats groups unequally.')}
  <div class="grid-2">
    <div class="card card-pad">
      <div class="card-title-row"><h3>Release fairness gate</h3>
        <label class="switch"><input type="checkbox" data-on="biased" ${M.biased ? 'checked' : ''}/><span class="sw"></span><span>Simulate a biased model</span></label>
      </div>
      <div class="gate ${a.pass ? 'gate-pass' : 'gate-fail'}">
        <div class="gate-ic">${icon(a.pass ? 'check' : 'ban')}</div>
        <div><b>${a.pass ? 'Release allowed' : 'Release blocked'}</b><span>Largest recall gap ${a.worst.toFixed(1)} pp vs. a ${a.threshold} pp threshold, tested on 6,000 synthetic households.</span></div>
      </div>
      ${M.biased ? `<div class="callout c-danger">${icon('alert')}<div>This variant under-ranks households in remote districts with sparse satellite data. The gate catches it before it reaches the field. ${law('ACM 1.4')} ${law('Mehrabi et al. 2021')}</div></div>` : ''}
      ${['district', 'head', 'disability'].map(dimBlock).join('')}
      <p class="tiny">Recall = share of truly high-need households the model flags. Protected attributes are used for this audit only, with research consent, never as model inputs.</p>
    </div>
    <div class="stack">
      <div class="card card-pad">
        <h3>Try the model</h3>
        <p class="muted small">Change a household and watch each factor's contribution. This is the same explanation caseworkers see.</p>
        <div class="whatif" id="whatif">
          ${[['size', 'Household size', 1, 14], ['under5', 'Children under 5', 0, 5], ['elderly', 'Aged 65+', 0, 4], ['damage', 'Damage (0–3)', 0, 3]].map(([k, l, mn, mx]) => `
            <label class="slider"><span>${l} <b data-out="${k}">${M.wi[k]}</b></span><input type="range" min="${mn}" max="${mx}" value="${M.wi[k]}" data-on="wi" data-k="${k}"/></label>`).join('')}
          <div class="wi-toggles">${[['disability', 'Disability'], ['livelihood', 'Livelihood lost'], ['displaced', 'Displaced']].map(([k, l]) => `<label class="pill-check"><input type="checkbox" data-on="wi" data-k="${k}" ${M.wi[k] ? 'checked' : ''}/><span>${l}</span></label>`).join('')}</div>
        </div>
        <div id="wi-out">${whatIfOut()}</div>
      </div>
      <div class="card card-pad">
        <h3>Model card</h3>
        <dl class="dl">
          <dt>Version</dt><dd>${MODEL.version}</dd>
          <dt>Demo model</dt><dd>Transparent logistic scoring</dd>
          <dt>Production plan</dt><dd>Gradient-boosted trees + SHAP, logistic baseline</dd>
          <dt>Training data</dt><dd>Synthetic households from census-level distributions, Copernicus Sentinel-1 flood maps, NDMA/PDMA reports</dd>
          <dt>Excluded</dt><dd>${MODEL.excluded.map((x) => `<span class="chip chip-x">${x}</span>`).join(' ')}</dd>
          <dt>Never used</dt><dd>Scraped social media, broker lists, leaked or dark-web data</dd>
          <dt>Privacy</dt><dd>No public scoring API, to block membership-inference attacks (Shokri et al. 2017)</dd>
        </dl>
      </div>
    </div>
  </div>`;
}
function whatIfOut() {
  const s = score(M.wi);
  return `<div class="score-mini">${ring(s.score, 92)}<div>${badgeFor(s.band)}<p class="small muted">Advisory score</p></div></div>${explain(s.contribs, MODEL.bias)}`;
}

/* =====================================================================
   4. DISTRIBUTION + LEDGER
   ===================================================================== */
const D = { token: '', found: null, verify: null, tamper: null };
const KITS = ['Food pack (1 month)', 'Hygiene kit', 'Shelter kit', 'Cash voucher PKR 10,000'];
const POINTS = ['Johi Govt. School', 'Thul Union Council Hall', 'Jampur Relief Camp', 'Sinjhoro BHU', 'Madyan Community Centre'];
export function distribute() {
  const eligible = S.households.filter((h) => h.status !== 'pending' && !h.redeemed);
  const samples = [...eligible].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3);
  const f = D.found;
  const ledger = [...S.ledger].map((e, i) => ({ ...e, i })).reverse();
  return `${head('Aid distribution', 'Aid is released against a voucher token. Every hand-over is chained into a tamper-evident ledger.')}
  <div class="grid-2">
    <div class="stack">
      <div class="card card-pad">
        <h3>Redeem a voucher</h3>
        <div class="token-input">
          <input id="tok" placeholder="RL-XXXX-XXXX" value="${esc(D.token)}" maxlength="12" autocomplete="off" />
          <button class="btn btn-primary" data-act="lookup">Check</button>
        </div>
        <div class="samples"><span class="muted small">Demo tokens:</span>${samples.map((h) => `<button class="chip chip-btn mono" data-act="use-token" data-t="${h.token}">${h.token}</button>`).join('') || '<span class="muted small">none eligible, approve a case first</span>'}</div>
        ${f ? (f.error ? `<div class="callout c-danger">${icon('ban')}<div>${esc(f.error)}</div></div>` : `
          <div class="eligible">
            <div class="el-head"><b>${f.id}</b>${badgeFor(f.band)}<span class="muted small">${esc(f.district)} · ${esc(f.uc)} · ${f.size} people</span></div>
            <ul class="checks">
              <li class="ok">${icon('check')} Token valid</li>
              <li class="${f.status !== 'pending' ? 'ok' : 'no'}">${icon(f.status !== 'pending' ? 'check' : 'x')} Approved by a caseworker</li>
              <li class="${!f.redeemed ? 'ok' : 'no'}">${icon(!f.redeemed ? 'check' : 'x')} Not yet collected this round</li>
              <li class="ok">${icon('check')} No CNIC shown or stored at the counter</li>
            </ul>
            ${f.status !== 'pending' && !f.redeemed ? `
              <div class="form-grid">
                <label class="field"><span>Aid item</span><select id="kit">${KITS.map((k) => `<option>${k}</option>`).join('')}</select></label>
                <label class="field"><span>Distribution point</span><select id="point">${POINTS.map((k) => `<option>${k}</option>`).join('')}</select></label>
              </div>
              <button class="btn btn-primary btn-block" data-act="record-dist">${icon('distribute')} Record hand-over</button>
              <p class="tiny">Location is the distribution point only, with no GPS tracking of people. ${law('PECA s.24')}</p>` : ''}
          </div>`) : ''}
      </div>
      <div class="card card-pad side-note">
        <h4>${icon('link')} Why a hash chain?</h4>
        <p class="small muted">Each entry includes the hash of the one before it. Editing any past record to divert aid breaks every link after it, so insider tampering (PECA s.5) shows up straight away.</p>
      </div>
    </div>
    <div class="card card-pad">
      <div class="card-title-row"><h3>Distribution ledger</h3>
        <div class="row-gap">
          <button class="btn btn-soft btn-sm" data-act="verify-ledger">${icon('link')} Verify chain</button>
          ${D.tamper ? `<button class="btn btn-ghost btn-sm" data-act="restore-ledger">${icon('refresh')} Restore</button>` : `<button class="btn btn-danger-soft btn-sm" data-act="tamper">${icon('alert')} Simulate insider tampering</button>`}
        </div>
      </div>
      ${D.verify ? (D.verify.ok
        ? `<div class="callout c-ok">${icon('check')}<div><b>Chain intact.</b> ${S.ledger.length} entries verified with SHA-256.</div></div>`
        : `<div class="callout c-danger">${icon('ban')}<div><b>Tampering detected at entry #${D.verify.at + 1}.</b> Its hash no longer matches its contents. Alert raised for the security lead. ${law('PECA s.5')}</div></div>`) : ''}
      <div class="ledger">
        ${ledger.map((e) => `
          <div class="lrow ${D.verify && !D.verify.ok && e.i >= D.verify.at ? 'broken' : ''} ${D.verify && !D.verify.ok && e.i === D.verify.at ? 'culprit' : ''}">
            <span class="lnum">#${e.i + 1}</span>
            <div class="lmain"><b>${esc(e.item)}</b><small>${esc(e.point)} · ${fmtTime(e.t)} · ${esc(e.token.slice(0, 7))}••••</small></div>
            <div class="lhash"><code title="hash">${short(e.hash, 10)}</code><code class="muted" title="previous hash">↳ ${short(e.prev, 8)}</code></div>
          </div>`).join('')}
      </div>
    </div>
  </div>`;
}

/* =====================================================================
   5. DONOR DASHBOARD (k-anonymous aggregates)
   ===================================================================== */
const K = 10;
export function donor() {
  const hs = S.households;
  const byD = DISTRICTS.map((d) => {
    const g = hs.filter((h) => h.district === d);
    return { d, total: g.length, High: g.filter((h) => h.band === 'High').length, Medium: g.filter((h) => h.band === 'Medium').length, Low: g.filter((h) => h.band === 'Low').length };
  });
  const max = Math.max(...byD.map((x) => x.total));
  const bands = ['High', 'Medium', 'Low'].map((b) => ({ b, n: hs.filter((h) => h.band === b).length }));
  const total = hs.length;
  const delivered = S.ledger.length;
  // Primary suppression (cell < k) plus complementary suppression: if only one
  // cell in a row is hidden it could be recovered from the row total, so the
  // next-smallest cell is hidden too.
  const BANDS = ['High', 'Medium', 'Low'];
  byD.forEach((x) => {
    x.hide = BANDS.filter((b) => x[b] > 0 && x[b] < K);
    if (x.hide.length === 1) x.comp = BANDS.filter((b) => !x.hide.includes(b)).sort((a, b) => x[a] - x[b])[0];
  });
  const suppressed = byD.reduce((s, x) => s + x.hide.length + (x.comp ? 1 : 0), 0);
  const cell = (x, b) => (x.hide.includes(b) ? `<td class="num supp" title="Suppressed: fewer than ${K} households">&lt;${K}</td>` : x.comp === b ? '<td class="num supp" title="Hidden so the neighbouring small cell cannot be worked out from the total">hidden</td>' : `<td class="num">${x[b]}</td>`);
  // donut
  let acc = 0;
  const R = 52, Cc = 2 * Math.PI * R;
  const colors = { High: 'var(--high)', Medium: 'var(--med)', Low: 'var(--low)' };
  const arcs = bands.map(({ b, n }) => {
    const len = (n / total) * Cc;
    const s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${colors[b]}" stroke-width="18" stroke-dasharray="${len - 2} ${Cc - len + 2}" stroke-dashoffset="${-acc}" transform="rotate(-90 70 70)"/>`;
    acc += len;
    return s;
  }).join('');
  const kitCounts = KITS.map((k) => ({ k, n: S.ledger.filter((e) => e.item === k).length }));

  return `${head('Impact dashboard', `Aggregated, k-anonymous statistics only (k ≥ ${K}). There is no row-level data on this screen.`,
    `<button class="btn btn-ghost" data-act="row-export">${icon('download')} Download beneficiary list</button><button class="btn btn-soft" data-act="audit-sample">${icon('users')} Request audit sample</button>`)}
  <div class="kpis">
    <div class="kpi"><span>${icon('users')}</span><div><b>${total}</b><small>households registered</small></div></div>
    <div class="kpi"><span>${icon('distribute')}</span><div><b>${delivered}</b><small>aid hand-overs recorded</small></div></div>
    <div class="kpi"><span>${icon('key')}</span><div><b>${S.stats.duplicatesBlocked + 3}</b><small>duplicates prevented by keyed hash</small></div></div>
    <div class="kpi"><span>${icon('sparkle')}</span><div><b>2.4 days</b><small>median time to aid (synthetic)</small></div></div>
  </div>
  <div class="grid-2">
    <div class="card card-pad">
      <h3>Households by district</h3>
      <div class="bars">
        ${byD.map((x) => `<div class="bar-col"><div class="bar-stack" style="height:${(x.total / max) * 100}%">
            <span style="flex:${x.High}" class="bs-high"></span><span style="flex:${x.Medium}" class="bs-med"></span><span style="flex:${x.Low}" class="bs-low"></span>
          </div><b>${x.total}</b><small>${x.d}</small></div>`).join('')}
      </div>
      <div class="legend"><span><i class="bs-high"></i>High</span><span><i class="bs-med"></i>Medium</span><span><i class="bs-low"></i>Low</span></div>
      <p class="tiny">District totals are all ≥ ${K}. The breakdown below is where small groups appear.</p>
    </div>
    <div class="card card-pad">
      <h3>Priority mix</h3>
      <div class="donut-wrap">
        <svg viewBox="0 0 140 140" class="donut">${arcs}<text x="70" y="66" text-anchor="middle" class="donut-n">${total}</text><text x="70" y="84" text-anchor="middle" class="donut-l">households</text></svg>
        <div class="donut-legend">${bands.map(({ b, n }) => `<div><i style="background:${colors[b]}"></i><span>${b}</span><b>${Math.round((n / total) * 100)}%</b></div>`).join('')}</div>
      </div>
      <h4 class="mt">Aid delivered by type</h4>
      ${kitCounts.map(({ k, n }) => `<div class="hbar"><span>${k}</span><span class="htrack"><span style="width:${delivered ? (n / delivered) * 100 : 0}%"></span></span><b>${n}</b></div>`).join('')}
    </div>
  </div>
  <div class="card card-pad">
    <div class="card-title-row"><h3>District × priority (small-cell suppression)</h3><span class="badge b-muted">${suppressed} cells suppressed</span></div>
    <div class="table-wrap"><table class="table ktable">
      <thead><tr><th>District</th><th class="num">High</th><th class="num">Medium</th><th class="num">Low</th><th class="num">Total</th></tr></thead>
      <tbody>${byD.map((x) => `<tr><td>${x.d}</td>${cell(x, 'High')}${cell(x, 'Medium')}${cell(x, 'Low')}<td class="num"><b>${x.total}</b></td></tr>`).join('')}</tbody>
    </table></div>
    <div class="callout c-info">${icon('privacy')}<div>A cell showing “3 high-priority households in Kalam” could point to specific families. Cells under ${K} are hidden, and where only one cell in a row is small a second one is hidden too so it cannot be worked out from the total. Donors abroad only ever see anonymous statistics, which fall outside GDPR (Recital 26) and need no cross-border transfer. ${law('GDPR Ch. V')} ${law('Risk R2')}</div></div>
  </div>`;
}

/* =====================================================================
   6. PRIVACY CENTRE (beneficiary)
   ===================================================================== */
const PV = { token: '', rec: null, plain: null, error: null };
export function privacy() {
  if (!PV.rec || !S.households.includes(PV.rec)) {
    const recent = [...S.households].sort((a, b) => b.createdAt - a.createdAt)[0];
    return `${head('Privacy Centre', 'Your data, your rights. See it, download it, correct it or delete it.')}
    <div class="grid-main">
      <div class="card card-pad center-card">
        <div class="big-ic">${icon('privacy')}</div>
        <h2>Open your record</h2>
        <p class="muted">Enter the voucher token from your registration SMS. No CNIC or password is needed.</p>
        <div class="token-input wide"><input id="pv-tok" placeholder="RL-XXXX-XXXX" maxlength="12" value="${esc(PV.token)}" autocomplete="off"/><button class="btn btn-primary" data-act="pv-open">Open</button></div>
        ${PV.error ? `<div class="callout c-danger">${icon('ban')}<div>${esc(PV.error)}</div></div>` : ''}
        ${recent ? `<button class="btn btn-ghost btn-sm" data-act="pv-sample" data-t="${recent.token}">Use the most recently registered household</button>` : ''}
        <p class="tiny">In production, a one-time SMS code to the registered number is also required.</p>
      </div>
      <aside class="stack">
        <div class="card card-pad side-note"><h4>${icon('sms')} Other ways to use your rights</h4>
          <ul class="ticks"><li>SMS <b>DELETE</b> to 8123</li><li>Helpline 0800-00-000 (illustrative)</li><li>Any ReliefLink field desk</li></ul>
          <p class="tiny">We respond within 30 days. ${law('GDPR Art. 12(3)')}</p></div>
      </aside>
    </div>`;
  }
  const h = PV.rec, p = PV.plain;
  const sw = (k, on, label, sub, disabled = false) => `<label class="switch big ${disabled ? 'is-disabled' : ''}"><input type="checkbox" data-on="pv-consent" data-k="${k}" ${on ? 'checked' : ''} ${disabled ? 'disabled' : ''}/><span class="sw"></span><span><b>${label}</b><small>${sub}</small></span></label>`;
  return `${head(`Hello, ${esc(p.name.split(' ')[0])}`, `Household ${h.id} · registered ${fmtTime(h.createdAt)}`, `<button class="btn btn-ghost" data-act="pv-close">${icon('back')} Close record</button>`)}
  <div class="grid-2">
    <div class="card card-pad">
      <h3>What we hold about you</h3>
      <dl class="dl">
        <dt>Name</dt><dd>${esc(p.name)} <span class="chip">${icon('lock')} encrypted</span></dd>
        <dt>Mobile</dt><dd>${maskPhone(h.phoneLast4)} <span class="chip">${icon('lock')} encrypted</span></dd>
        <dt>Identity</dt><dd>${esc(h.idPath)}${h.cnicHash ? ' <span class="chip">number not stored</span>' : ''}</dd>
        <dt>Location</dt><dd>${esc(h.district)} · ${esc(h.uc)}</dd>
        <dt>Household</dt><dd>${h.size} people · ${h.under5} under 5 · ${h.elderly} aged 65+</dd>
        <dt>Disability</dt><dd>${h.consent.sensitive ? esc(p.disability) + ' <span class="chip">' + icon('lock') + ' encrypted</span>' : 'Not held'}</dd>
        <dt>Priority</dt><dd>${badgeFor(h.band)} score ${h.score} · ${h.status}</dd>
        <dt>Kept until</dt><dd>24 months after the programme ends, then deleted or anonymised</dd>
        <dt>Stored in</dt><dd>Pakistan only, encrypted backup in a second city</dd>
      </dl>
      <div class="row-gap wrap">
        <button class="btn btn-soft" data-act="pv-export" data-f="json">${icon('download')} Download JSON</button>
        <button class="btn btn-soft" data-act="pv-export" data-f="csv">${icon('download')} Download CSV</button>
        <button class="btn btn-ghost" data-act="pv-correct">${icon('file')} Correct household size</button>
      </div>
      <p class="tiny">${law('GDPR Art. 15')} ${law('Art. 16')} ${law('Art. 20')}</p>
    </div>
    <div class="stack">
      <div class="card card-pad">
        <h3>Your consents</h3>
        <p class="muted small">Withdrawing is one tap, exactly as easy as agreeing. ${law('GDPR Art. 7(3)')}</p>
        ${sw('research', h.consent.research, 'Fairness research', 'Anonymous use to check aid is shared fairly')}
        ${sw('sensitive', h.consent.sensitive, 'Disability & health data', 'Withdrawing deletes this field and recalculates your score')}
        ${sw('core', true, 'Aid service', 'Required for aid. To withdraw, delete your data below.', true)}
      </div>
      <div class="card card-pad">
        <h3>Decisions about you</h3>
        <p class="muted small">A computer suggests your priority, but a person decides. You can ask for a fresh human review at any time.</p>
        <button class="btn btn-ghost" data-act="pv-appeal" ${h.appeal ? 'disabled' : ''}>${icon('scale')} ${h.appeal ? 'Review requested' : 'Request human review'}</button>
        <p class="tiny">${law('GDPR Art. 22(3)')}</p>
      </div>
      <div class="card card-pad danger-zone">
        <h3>Delete my data</h3>
        <p class="muted small">Erases your record. A pseudonymous audit entry stays where the law requires one. Deleting does not affect aid you already received.</p>
        <button class="btn btn-danger" data-act="pv-delete">${icon('trash')} Delete my data</button>
        <p class="tiny">${law('GDPR Art. 17')} ${law('Art. 17(3)')}</p>
      </div>
    </div>
  </div>`;
}

/* =====================================================================
   7. SECURITY & DPO
   ===================================================================== */
const SEC = { tab: 'overview', verify: null, ir: null };
const IR_PHASES = [
  { t: 'Detect & triage', target: '0–1 h', h: 1, owner: 'Security lead', acts: ['SIEM alert acknowledged', 'Incident record opened', 'Severity classified: HIGH (identity data at risk)'] },
  { t: 'Contain', target: '1–4 h', h: 4, owner: 'Security lead', acts: ['Device FW-DADU-07 remote-wiped', 'Session tokens and API keys revoked', 'Affected sync service isolated'] },
  { t: 'Assess', target: '4–24 h', h: 24, owner: 'IR team, DPO', acts: ['Data classes identified: encrypted names, masked phones, union councils', 'Up to 38 households potentially affected', 'Forensic image preserved with chain of custody'] },
  { t: 'Notify authorities', target: 'within 72 h', h: 72, owner: 'DPO, legal counsel', acts: ['Report to FIA / NCCIA cyber-crime wing (PECA s.3, s.4)', 'PTA informed where relevant', 'Donors notified per contract'] },
  { t: 'Notify individuals', target: 'without undue delay', h: 80, owner: 'DPO, field operations', acts: ['SMS in Urdu, Sindhi and English', 'Radio announcement and field desks', 'Scam warning: we never ask for money or PINs'] },
  { t: 'Recover & learn', target: 'review in 14 days', h: 336, owner: 'Programme lead', acts: ['Keys rotated, clean backup restored', 'Blameless post-incident review', 'Lessons learned published'] },
];
export function security() {
  const open = S.alerts.filter((a) => a.open);
  const tabs = [['overview', 'Threat monitor'], ['audit', 'Audit log'], ['ir', 'Breach response']];
  const keyAge = Math.max(0, Math.round((Date.now() - (keyInfo().created || Date.now())) / 86400000));
  let body = '';
  if (SEC.tab === 'overview') {
    const sims = [
      ['bulk', 'users', 'Insider bulk read', 'A user opens many identity records quickly'],
      ['offhours', 'moon', 'Off-hours login', 'Caseworker account active at 02:14'],
      ['canary', 'alert', 'Canary record touched', 'A decoy record that nobody should ever open'],
      ['phone', 'phone', 'Field phone stolen', 'Remote-wipe the device and revoke its keys'],
      ['leak', 'key', 'Credential in leak feed', 'Lawful leak-monitor finds a staff password'],
      ['sms', 'sms', 'Spoofed “ReliefLink” SMS', 'Scammers ask beneficiaries for PINs'],
    ];
    body = `
    <div class="kpis">
      <div class="kpi ${open.length ? 'kpi-warn' : ''}"><span>${icon('bell')}</span><div><b>${open.length}</b><small>open alerts</small></div></div>
      <div class="kpi"><span>${icon('file')}</span><div><b>${S.audit.length}</b><small>audit entries (hash-chained)</small></div></div>
      <div class="kpi"><span>${icon('ban')}</span><div><b>${S.stats.exportsBlocked}</b><small>bulk exports blocked</small></div></div>
      <div class="kpi"><span>${icon('key')}</span><div><b>${keyAge} d</b><small>key age · rotation at 90 d</small></div></div>
    </div>
    <div class="grid-2">
      <div class="card card-pad">
        <h3>Run an attack simulation</h3>
        <p class="muted small">Each scenario fires the matching SIEM rule and control from report sections B.2 and D.2.</p>
        <div class="sim-grid">${sims.map(([k, ic, t, d]) => `<button class="sim" data-act="sim" data-k="${k}">${icon(ic)}<b>${t}</b><small>${d}</small></button>`).join('')}</div>
      </div>
      <div class="card card-pad">
        <div class="card-title-row"><h3>Alerts</h3>${open.length ? `<button class="btn btn-ghost btn-sm" data-act="resolve-all">Resolve all</button>` : ''}</div>
        <div class="alerts">${S.alerts.slice(0, 12).map((a) => `
          <div class="alert-row ${a.open ? '' : 'resolved'} sev-${a.severity}">
            <span class="sev"></span>
            <div><b>${esc(a.rule)}</b><small>${esc(a.detail)}</small></div>
            <span class="muted small">${ago(a.t)}</span>
          </div>`).join('') || `<div class="empty">${icon('check')} No alerts. Try a simulation, or misuse another page.</div>`}</div>
      </div>
    </div>`;
  } else if (SEC.tab === 'audit') {
    body = `<div class="card card-pad">
      <div class="card-title-row"><h3>Immutable audit log</h3><button class="btn btn-soft btn-sm" data-act="verify-audit">${icon('link')} Verify integrity</button></div>
      ${SEC.verify ? (SEC.verify.ok ? `<div class="callout c-ok">${icon('check')}<div><b>All ${S.audit.length} entries verified.</b> No entry has been altered, removed or reordered.</div></div>` : `<div class="callout c-danger">${icon('ban')}<div><b>Integrity failure at entry ${SEC.verify.at + 1}.</b></div></div>`) : ''}
      <div class="table-wrap"><table class="table audit-table">
        <thead><tr><th>Time</th><th>Role</th><th>Action</th><th>Detail</th><th>Hash</th></tr></thead>
        <tbody>${[...S.audit].reverse().slice(0, 80).map((e) => `<tr class="lv-${e.level}"><td class="nowrap">${fmtTime(e.t)}</td><td><span class="chip">${esc(ROLES[e.role]?.name || e.role)}</span></td><td><b>${esc(e.action)}</b></td><td class="muted">${esc(e.detail)}</td><td><code>${short(e.hash, 8)}</code></td></tr>`).join('')}</tbody>
      </table></div>
    </div>`;
  } else {
    body = irView();
  }
  return `${head('Security & DPO', 'Monitoring, accountability and breach response, as in report sections B.2, D.2 and D.3.')}
    <div class="tabs">${tabs.map(([k, l]) => `<button class="tab ${SEC.tab === k ? 'on' : ''}" data-act="sec-tab" data-k="${k}">${l}${k === 'overview' && open.length ? ` <span class="dot-n">${open.length}</span>` : ''}</button>`).join('')}</div>
    ${body}`;
}
function irView() {
  const ir = SEC.ir;
  if (!ir) {
    return `<div class="card card-pad center-card">
      <div class="big-ic ic-danger">${icon('alert')}</div>
      <h2>Incident response drill</h2>
      <p class="muted">Walk through the six-phase plan from the report. The scenario: a field phone holding an offline cache is stolen in Dadu.</p>
      <button class="btn btn-danger" data-act="ir-start">${icon('bell')} Declare simulated breach</button>
      <p class="tiny">PECA 2016 sets no general breach deadline, so ReliefLink voluntarily follows the GDPR 72-hour standard. ${law('GDPR Art. 33–34')}</p>
    </div>`;
  }
  const ph = IR_PHASES[Math.min(ir.phase, 5)];
  const done = ir.phase >= 6;
  const hrs = done ? 336 : IR_PHASES[ir.phase].h;
  const clock = Math.min(100, (Math.min(hrs, 72) / 72) * 100);
  return `<div class="grid-main">
    <div class="card card-pad">
      <div class="card-title-row"><h3>${done ? 'Incident closed' : `Phase ${ir.phase + 1}: ${ph.t}`}</h3><span class="badge ${done ? 'b-ok' : 'b-danger'}">${done ? 'Resolved' : 'Active · HIGH'}</span></div>
      <div class="clock"><div class="clock-bar"><span style="width:${clock}%"></span><i style="left:100%"></i></div><div class="clock-l"><span>T+0</span><span>Authorities by T+72 h</span></div></div>
      <ol class="ir-timeline">
        ${IR_PHASES.map((p, i) => `
          <li class="${i < ir.phase ? 'done' : i === ir.phase ? 'now' : ''}">
            <span class="ir-dot">${i < ir.phase ? icon('check') : i + 1}</span>
            <div><div class="ir-t"><b>${p.t}</b><small>${p.target} · ${p.owner}</small></div>
            ${i <= ir.phase ? `<ul class="ticks">${p.acts.map((a) => `<li>${a}</li>`).join('')}</ul>` : ''}</div>
          </li>`).join('')}
      </ol>
      <div class="wiz-foot">
        <button class="btn btn-ghost" data-act="ir-reset">${icon('refresh')} Reset drill</button>
        ${done ? '' : `<button class="btn btn-primary" data-act="ir-next">Complete phase ${ir.phase + 1} ${icon('arrow')}</button>`}
      </div>
    </div>
    <aside class="stack">
      ${ir.phase >= 3 ? `<div class="card card-pad doc">
        <h4>${icon('file')} Report to FIA / NCCIA</h4>
        <p class="small"><b>Incident:</b> theft of an encrypted field device, Dadu district.<br/><b>Suspected offences:</b> PECA s.3 (unauthorised access), s.4 (unauthorised copying).<br/><b>Data:</b> encrypted identity fields, masked phones, union-council locations. No CNIC numbers (keyed hashes only).<br/><b>Containment:</b> remote wipe confirmed, keys rotated.<br/><b>Contact:</b> DPO, dpo@relieflink.example</p>
      </div>` : ''}
      ${ir.phase >= 4 ? `<div class="card card-pad doc">
        <h4>${icon('sms')} Message to affected households</h4>
        <p class="small">ReliefLink: A phone used to register families in your area was stolen. Your data on it was locked and has been erased remotely. Your aid is not affected. We will NEVER ask you for money or your PIN. Questions: 0800-00-000.</p>
        <p class="small urdu" dir="rtl">ریلیف لنک: آپ کے علاقے میں رجسٹریشن کے لیے استعمال ہونے والا ایک فون چوری ہو گیا ہے۔ اس میں آپ کی معلومات محفوظ تھیں اور انہیں دور سے مٹا دیا گیا ہے۔ آپ کی امداد متاثر نہیں ہوگی۔ ہم آپ سے کبھی رقم یا PIN نہیں مانگیں گے۔ مدد کے لیے 0800-00-000 پر رابطہ کریں۔</p>
      </div>` : ''}
      <div class="card card-pad side-note"><h4>${icon('lock')} Why the impact is small</h4><p class="small muted">The phone held only encrypted fields with a short sync window, keys were never on the device, and CNICs exist only as keyed hashes. Minimisation turned a crisis into a contained incident.</p></div>
    </aside>
  </div>`;
}

/* =====================================================================
   8. COMPLIANCE MAP
   ===================================================================== */
const CM = { tab: 'gdpr' };
export function compliance() {
  const tabs = [['gdpr', 'GDPR & PDPB'], ['peca', 'PECA 2016'], ['revenue', 'Revenue audit'], ['ethics', 'Ethics codes'], ['risk', 'Risk register'], ['org', 'Team & SDLC']];
  const try_ = (page, label = 'Try it') => `<a class="try" href="#/${page}">${label} ${icon('arrow')}</a>`;
  const T = (cols, rows) => `<div class="table-wrap"><table class="table cm-table"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  let body = '';
  if (CM.tab === 'gdpr') {
    body = T(['Requirement', 'How ReliefLink meets it', 'In this demo'], [
      [law('Art. 6–7') + ' Consent', 'Informed, per purpose, in Urdu/English with audio; core and research consent separate', try_('register')],
      [law('Art. 7(4)') + ' Freely given', 'Aid never withheld for refusing optional consent', try_('register')],
      [law('Art. 5(1)(c)') + ' Minimisation', '~12 fields; no religion, ethnicity, biometrics, photos or GPS', try_('register')],
      [law('Art. 9') + ' Special category', 'Disability data only with explicit consent, stored encrypted', try_('register')],
      [law('Art. 15 / 20') + ' Access & portability', 'Download own record as JSON or CSV', try_('privacy')],
      [law('Art. 17') + ' Right to be forgotten', 'Delete via app, SMS keyword or desk within 30 days; pseudonymous audit entry kept', try_('privacy')],
      [law('Art. 22') + ' Automated decisions', 'Score is advisory; caseworker decides; human review on request', try_('cases')],
      [law('Art. 25 / 32') + ' By design & security', 'AES-256-GCM field encryption, keyed-hash CNIC, RBAC, audit log', try_('security')],
      [law('Art. 33–34') + ' Breach notification', '72-hour authority notice and plain-language messages to people', try_('security', 'Run drill')],
      [law('Ch. V') + ' Cross-border', 'Identifiable data stays in Pakistan; donors abroad get k ≥ 10 aggregates only', try_('donor')],
      [law('Draft PDPB 2023') + ' Pakistan', 'No law enacted yet (Nov 2026); draft used as the design target, Art. 14 of the Constitution applies', '—'],
    ]);
  } else if (CM.tab === 'peca') {
    body = T(['Offence', 'How it could arise', 'Preventive control', 'Demo'], [
      [law('s.3') + ' Unauthorised access', 'Attacker or insider reads records', 'MFA, RBAC, access logging, pen-test', try_('register', 'Try another role')],
      [law('s.4') + ' Unauthorised copying', 'Staff export lists; donors over-share', 'No bulk export, DLP, aggregates only', try_('cases', 'Try export')],
      [law('s.5') + ' Interference with data', 'Altering scores or delivery records', 'Hash-chained ledger, four-eyes override', try_('distribute', 'Tamper')],
      [law('s.14') + ' Electronic fraud', 'Fake or duplicate beneficiaries', 'Keyed-hash de-duplication, token vouchers', try_('register')],
      [law('s.16') + ' Identity misuse', 'CNIC or phone numbers misused', 'CNIC never stored in clear, masked phones', try_('cases')],
      [law('s.23') + ' Malicious code', 'Trojanised app or poisoned dependency', 'Signed builds, SBOM, dependency scans, strict CSP', '—'],
      [law('s.24') + ' Cyber stalking', 'Location of women and children leaks', 'Union-council location only, no GPS, no public lists', try_('distribute')],
      [law('s.25–26') + ' Spam & spoofing', 'Fake “ReliefLink” SMS asking for PINs', 'Registered sender ID, awareness messages', try_('security', 'Simulate')],
    ]);
  } else if (CM.tab === 'revenue') {
    const v = (t, c) => `<span class="badge ${c}">${t}</span>`;
    body = `<div class="grid-2">${T(['Option', 'Attention economy', 'Privacy / PECA trigger', 'Verdict'], [
      ['Advertising (free app)', 'High', 'Profiles of displaced people; ad SDKs leak data', v('Rejected', 'b-danger')],
      ['Selling or brokering data', 'n/a', 'PECA s.4, GDPR Art. 5–7, dark-web resale', v('Banned by charter', 'b-danger')],
      ['Freemium for beneficiaries', 'Low', 'Exploits people in crisis', v('Rejected', 'b-danger')],
      ['Institutional subscription', 'None', 'Low; pressure for richer data controlled', v('Adopted', 'b-ok')],
      ['Grants and donor funding', 'None', 'Low; aggregates only', v('Adopted', 'b-ok')],
      ['Training & integration', 'None', 'Low', v('Secondary', 'b-ok')],
    ])}
    <div class="stack">
      <div class="card card-pad"><h4>Feature audit</h4>${T(['Feature', 'Decision'], [
        ['Infinite scrolling', v('Excluded', 'b-danger') + ' paginated lists'],
        ['Loot boxes / streaks / badges', v('Excluded', 'b-danger')],
        ['Targeted ads, tracking SDKs', v('Excluded', 'b-danger') + ' zero third-party requests'],
        ['Push notifications', v('Limited', 'b-warn') + ' transactional only'],
        ['Precise GPS', v('Restricted', 'b-warn') + ' distribution points only'],
        ['Consent screens', v('Compliant', 'b-ok') + ' equal Accept / Decline'],
      ])}</div>
      <div class="card card-pad"><h4>Ethical dilemma</h4><p class="small">A firm offers a large annual payment for “anonymised” beneficiary data, enough to register 100,000 more households. <b>Decision: No.</b> Anonymisation can fail, it would breach purpose limitation and trust, and the charter bans it. Funding comes from donors and subscriptions instead.</p></div>
    </div></div>
    <p class="tiny">Success is measured by time-to-registration, time-to-aid, duplicate rate and complaint resolution time, not daily active users or session length.</p>`;
  } else if (CM.tab === 'ethics') {
    body = T(['Clause', 'Principle', 'Application in ReliefLink'], [
      [law('IEEE I.1'), 'Public safety, health and welfare', 'Manual triage is the fail-safe if the model is down or uncertain; limitations disclosed'],
      [law('ACM 1.2'), 'Avoid harm', 'DPIA and harm assessment before pilot; pen-test before release; minimal data'],
      [law('ACM 1.6'), 'Respect privacy', 'Consent per purpose, no secondary use, deletion on request, no data sales'],
      [law('ACM 1.4'), 'Be fair, do not discriminate', `Fairness gate (≤ 5 pp recall gap), appeals, ID-optional pathway ${try_('model')}`],
      [law('ACM 1.3'), 'Be honest and trustworthy', 'Accurate privacy notice, no dark patterns, honest reporting of model limits'],
      [law('ACM 2.9'), 'Robustly and usably secure', 'Secure SDLC and a consent flow low-literacy users can follow'],
    ]) + `<div class="grid-3 mt">
      <div class="card card-pad"><h4>Women-headed households</h4><p class="small muted">Female staff for assisted registration, community-verified ID, masked contact data.</p></div>
      <div class="card card-pad"><h4>Minorities, refugees, nomads</h4><p class="small muted">No religion or ethnicity fields, ID-optional pathway, outcome audits by district.</p></div>
      <div class="card card-pad"><h4>Disability, elderly, low literacy</h4><p class="small muted">Disability raises priority, voice-based interface, audio consent with teach-back.</p></div>
    </div>`;
  } else if (CM.tab === 'risk') {
    const risks = [
      ['R1', 'Legal', 'PDPB enacted mid-project with localisation and registration duties', 'M', 'H', 'Design to the draft now; Pakistan-only hosting; legal watch', 'DPO'],
      ['R2', 'Privacy', 'Re-identification from dashboard statistics', 'M', 'H', 'k ≥ 10 suppression; no row-level export; contractual ban', 'DPO'],
      ['R3', 'Cyber', 'Database breach or stolen field phone', 'M', 'H', 'Field-level encryption, MFA, remote wipe, SIEM, pen-tests', 'Security lead'],
      ['R4', 'Ethical', 'Model under-ranks some districts or groups', 'M', 'H', 'Fairness tests, human override, appeals, per-district calibration', 'ML engineer'],
      ['R5', 'Cyber / Legal', 'Aid fraud and spoofed SMS (PECA s.14, s.26)', 'H', 'M', 'Token vouchers, registered sender ID, awareness, takedowns', 'Operations'],
    ];
    const lv = ['L', 'M', 'H'];
    body = `<div class="grid-main">
      ${T(['ID', 'Type', 'Risk', 'Mitigation', 'Owner'], risks.map((r) => [`<b>${r[0]}</b>`, `<span class="chip">${r[1]}</span>`, r[2], r[5], r[6]]))}
      <div class="card card-pad"><h4>Heat map</h4>
        <div class="heat">
          ${[2, 1, 0].map((imp) => `<span class="heat-y">${['Low', 'Med', 'High'][imp]}</span>${[0, 1, 2].map((lik) => `<div class="hc h${imp + lik}">${risks.filter((r) => lv.indexOf(r[3]) === lik && lv.indexOf(r[4]) === imp).map((r) => `<b>${r[0]}</b>`).join('')}</div>`).join('')}`).join('')}
          <span></span><span class="heat-x">Low</span><span class="heat-x">Med</span><span class="heat-x">High</span>
        </div>
        <p class="tiny">Rows: impact. Columns: likelihood.</p>
      </div></div>`;
  } else {
    const sdlc = [['Requirements', 'Privacy & security requirements, DPIA, abuse cases', 'DPO sign-off'], ['Design', 'STRIDE threat model, data-flow diagram, privacy review', 'Approved architecture'], ['Build', 'Secure-coding standard, code review, SAST, secrets & licence scans', 'Clean pipeline'], ['Test', 'Unit, regression, DAST, fairness tests, independent pen-test', 'No open critical/high'], ['Release', 'Signed builds, change approval, rollback plan', 'Release board'], ['Operate', 'Monitoring, patching SLAs, incident drills twice a year', 'Audit reports']];
    body = `<div class="grid-2">
      <div class="card card-pad"><h4>Matrix structure</h4>
        <p class="small muted">Specialists sit in functional departments and are borrowed by product teams. The DPO reports to the board and can halt a release.</p>
        <div class="matrix">
          <div class="mx-h"></div>${['Security', 'Legal / DPO', 'ML', 'Field ops'].map((x) => `<div class="mx-h">${x}</div>`).join('')}
          ${['Registration', 'Scoring', 'Distribution'].map((t) => `<div class="mx-r">${t} team</div>${[0, 1, 2, 3].map(() => '<div class="mx-c">●</div>').join('')}`).join('')}
        </div>
        ${T(['Role', 'Reports to'], [['Product owner', 'Executive director'], ['DPO (independent)', 'Board'], ['Security / IR lead', 'CTO & CISO line'], ['ML engineer', 'Engineering lead'], ['QA coordinator', 'Engineering lead'], ['Field ops liaison', 'Operations head'], ['Legal counsel & ethical hacker', 'External contract']])}
      </div>
      <div class="card card-pad"><h4>Secure SDLC (NIST SSDF)</h4>
        <ol class="sdlc">${sdlc.map(([t, d, g], i) => `<li><span>${i + 1}</span><div><b>${t}</b><small>${d}</small><em>${icon('check')} Gate: ${g}</em></div></li>`).join('')}</ol>
      </div></div>`;
  }
  return `${head('Compliance map', 'Every legal and ethical requirement from the audit, mapped to the feature that satisfies it.')}
    <div class="tabs scroll">${tabs.map(([k, l]) => `<button class="tab ${CM.tab === k ? 'on' : ''}" data-act="cm-tab" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="card card-pad">${body}</div>`;
}

/* =====================================================================
   ACTIONS
   ===================================================================== */
const findTok = (t) => S.households.find((h) => h.token === t.trim().toUpperCase());
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const ACTIONS = {
  /* wizard */
  lang: (el) => { W.lang = el.dataset.v; rerender(); },
  consent: (el) => {
    const k = el.dataset.k, v = el.dataset.v === '1';
    W.consent[k] = v;
    if (k === 'core' && !v) { W.consent.research = null; W.consent.sensitive = null; W.teachBack = false; }
    rerender();
  },
  speak: (el) => {
    if (!('speechSynthesis' in window)) return toast('Audio is not supported in this browser', 'warn');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(TXT[W.lang][el.dataset.k]);
    u.lang = W.lang === 'ur' ? 'ur-PK' : 'en-GB';
    u.rate = 0.95;
    const hasVoice = speechSynthesis.getVoices().some((v) => v.lang.startsWith(W.lang === 'ur' ? 'ur' : 'en'));
    speechSynthesis.speak(u);
    toast(hasVoice || W.lang === 'en' ? 'Playing audio consent' : 'No Urdu voice installed; the field app ships recorded audio', hasVoice || W.lang === 'en' ? 'info' : 'warn');
  },
  'wiz-next': () => { W.step = 2; rerender(); },
  'wiz-stop': () => { W.stopped = true; audit('Registration abandoned', 'Core consent declined; no personal data recorded'); rerender(); },
  'wiz-back': () => {
    if (W.step === 2) W.form = { ...W.form, ...readForm() };
    W.step -= 1; rerender();
  },
  'wiz-reset': () => { W = W0(); rerender(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  'wiz-preview': async () => {
    const f = readForm();
    const err = validate(f);
    const box = document.getElementById('form-err');
    if (err) { box.textContent = err; box.classList.remove('hidden'); return; }
    if (!W.consent.sensitive) f.disability = false;
    if (!W.consent.research) f.femaleHeaded = '';
    W.form = f;
    const cnicHash = !f.noId && f.cnic ? await keyedHash(f.cnic) : null;
    const dup = cnicHash ? S.households.find((h) => h.cnicHash === cnicHash)?.id : null;
    W.preview = {
      plain: f,
      cnicHash,
      dup,
      enc: { name: await encrypt(f.name), phone: f.phone ? await encrypt(f.phone) : null, disability: W.consent.sensitive ? await encrypt(f.disability ? 'yes' : 'no') : null },
      s: score(f),
    };
    W.step = 3;
    rerender();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  'wiz-dup-cancel': () => {
    S.stats.duplicatesBlocked++; save();
    audit('Duplicate registration prevented', `Keyed-hash match with ${W.preview.dup}`);
    toast('Duplicate not saved. Nobody saw either CNIC.', 'ok');
    W = W0(); rerender();
  },
  'wiz-save': async () => {
    const p = W.preview, f = p.plain;
    const id = 'HH-' + String(Math.max(0, ...S.households.map((h) => +h.id.slice(3)), 0) + 1).padStart(4, '0');
    const rec = {
      id,
      nameEnc: p.enc.name,
      phoneEnc: p.enc.phone,
      phoneLast4: f.phone ? f.phone.slice(-4) : null,
      cnicHash: p.cnicHash,
      idPath: p.cnicHash ? 'CNIC (keyed hash)' : f.noId ? 'Community-verified' : 'Not provided',
      district: f.district, uc: f.uc, size: f.size, under5: f.under5, elderly: f.elderly,
      disabilityEnc: p.enc.disability,
      damage: f.damage, livelihood: f.livelihood, displaced: f.displaced,
      femaleHeaded: W.consent.research ? (f.femaleHeaded === 'yes' ? true : f.femaleHeaded === 'no' ? false : null) : null,
      consent: { core: true, research: !!W.consent.research, sensitive: !!W.consent.sensitive, lang: W.lang, at: Date.now(), teachBack: W.teachBack },
      score: p.s.score, band: p.s.band, contribs: p.s.contribs,
      status: 'pending', token: newToken(), createdAt: Date.now(), appeal: false, redeemed: false, dupOf: p.dup || null,
    };
    S.households.push(rec);
    save();
    audit('Household registered', `${id} in ${f.district}/${f.uc}; consent ${W.lang.toUpperCase()}; research=${rec.consent.research}; sensitive=${rec.consent.sensitive}`);
    W.result = { ...rec, tokenHash: await sha256(rec.token) };
    W.step = 4;
    toast(`${id} saved and encrypted`, 'ok');
    rerender();
  },
  'tour-caseworker': () => { C.sel = W.result?.id; C.status = 'all'; C.district = 'all'; C.band = 'all'; C.page = 1; setRole('caseworker', 'cases'); },

  /* cases */
  'sel-case': (el) => { C.sel = el.dataset.id; C.override = false; rerender(); },
  page: (el) => { C.page += +el.dataset.d; rerender(); },
  reveal: async (el) => {
    const h = S.households.find((x) => x.id === el.dataset.id);
    C.revealed[h.id] = await decrypt(h.nameEnc);
    audit('Identity field revealed', `${h.id} name decrypted for case review`, 'warn');
    const bulk = trackRead();
    if (bulk) toast('SIEM: bulk-read alert sent to the security lead', 'danger');
    rerender();
  },
  approve: (el) => {
    const h = S.households.find((x) => x.id === el.dataset.id);
    h.status = 'approved'; h.appeal = false; save();
    audit('Case approved', `${h.id} approved at ${h.band} priority`);
    toast(`${h.id} approved. Voucher is now redeemable.`);
    rerender();
  },
  'ov-open': () => { C.override = true; rerender(); },
  'ov-cancel': () => { C.override = false; rerender(); },
  'ov-save': (el) => {
    const reason = document.getElementById('ov-reason').value.trim();
    const second = document.getElementById('ov-second').value;
    const nb = document.getElementById('ov-band').value;
    if (reason.length < 8) return toast('Give a reason of at least a few words', 'warn');
    if (!second) return toast('Four-eyes rule: choose a second approver', 'warn');
    const h = S.households.find((x) => x.id === el.dataset.id);
    const old = h.band;
    h.band = nb; h.status = 'overridden'; h.appeal = false;
    h.override = { by: ROLES[S.role].who.split(' ·')[0], second, reason, from: old };
    save();
    audit('Priority overridden', `${h.id}: ${old} → ${nb}; co-approved by ${second}; reason: ${reason}`, 'warn');
    C.override = false;
    toast(`${h.id} overridden to ${nb}`);
    rerender();
  },
  'verify-field': (el) => {
    audit('Field verification requested', `${el.dataset.id} sent to field team`);
    toast('Field verification requested');
  },
  'export-csv': () => {
    S.stats.exportsBlocked++; save();
    alert('DLP: bulk export blocked', `${ROLES[S.role]?.name} tried to export beneficiary records`, 'medium');
    modal({
      tone: 'danger', title: 'Bulk export is disabled',
      body: `<p>ReliefLink has no row-level export. Copying beneficiary lists out of the system is the main way data reaches scammers and dark-web markets.</p><p>This attempt was recorded in the audit log and reported to the security lead. ${law('PECA s.4')} ${law('GDPR Art. 5(1)(b)')}</p>`,
      actions: [{ label: 'Understood', act: 'close-modal', cls: 'btn-primary' }],
    });
  },

  /* model */
  /* distribution */
  'use-token': (el) => { document.getElementById('tok').value = el.dataset.t; ACTIONS.lookup(); },
  lookup: () => {
    const input = document.getElementById('tok');
    if (input) D.token = input.value.trim().toUpperCase();
    const h = findTok(D.token);
    D.found = h || { error: D.token ? 'Unknown token. Check the voucher, or the household may have deleted its data.' : 'Enter a voucher token.' };
    if (h) audit('Voucher checked', `${h.id} at distribution counter`);
    rerender();
  },
  'record-dist': async () => {
    const h = D.found;
    const prev = S.ledger.length ? S.ledger[S.ledger.length - 1].hash : 'GENESIS';
    const e = { t: Date.now(), token: h.token, item: document.getElementById('kit').value, qty: 1, point: document.getElementById('point').value, prev };
    e.hash = await chainHash(e, prev);
    S.ledger.push(e);
    h.redeemed = true;
    save();
    audit('Aid handed over', `${h.id}: ${e.item} at ${e.point}`);
    toast('Hand-over recorded in the ledger');
    D.found = null; D.token = ''; D.verify = null;
    rerender();
  },
  'verify-ledger': async () => {
    D.verify = await verifyChain(S.ledger);
    if (!D.verify.ok) alert('Ledger integrity failure', `Distribution entry #${D.verify.at + 1} was modified after it was written`, 'critical');
    audit('Ledger verified', D.verify.ok ? 'Chain intact' : `Break at entry ${D.verify.at + 1}`, D.verify.ok ? 'info' : 'warn');
    rerender();
  },
  tamper: () => {
    const i = Math.max(0, S.ledger.length - 4);
    D.tamper = { i, orig: { ...S.ledger[i] } };
    S.ledger[i].item = 'Shelter kit';
    S.ledger[i].qty = 5;
    S.ledger[i].point = 'Diverted: private warehouse';
    save();
    D.verify = null;
    toast(`Entry #${i + 1} silently edited by an insider. Now verify the chain.`, 'warn');
    rerender();
  },
  'restore-ledger': () => {
    S.ledger[D.tamper.i] = D.tamper.orig;
    D.tamper = null; D.verify = null; save();
    toast('Ledger restored from the clean backup');
    rerender();
  },

  /* donor */
  'row-export': () => {
    S.stats.exportsBlocked++; save();
    alert('DLP: donor row-level request', 'Donor requested beneficiary list download', 'medium');
    modal({
      tone: 'warn', title: 'Row-level data is not available to donors',
      body: `<p>Sending named beneficiary lists to donors would be unauthorised transmission of data and a purpose breach.</p><p>To verify aid, request an <b>independent audit sample</b>: an accredited auditor checks randomly sampled records inside the platform, with no export, under a signed data-sharing agreement. ${law('PECA s.4')} ${law('GDPR Art. 5(1)(b)')}</p>`,
      actions: [{ label: 'Close', act: 'close-modal' }, { label: 'Request audit sample', act: 'audit-sample', cls: 'btn-primary' }],
    });
  },
  'audit-sample': () => {
    audit('Audit sample requested', 'Independent auditor: 30 random records, in-platform only, DSA signed');
    modal({
      tone: 'ok', title: 'Audit sample requested',
      body: `<p>An independent auditor will review <b>30 randomly sampled records inside ReliefLink</b>, with watermarked screens and no download. You'll receive the auditor's signed summary, not the records.</p>`,
      actions: [{ label: 'Done', act: 'close-modal', cls: 'btn-primary' }],
    });
  },

  /* privacy centre */
  'pv-sample': (el) => { const i = document.getElementById('pv-tok'); i.value = el.dataset.t; ACTIONS['pv-open'](); },
  'pv-open': async () => {
    const t = document.getElementById('pv-tok').value.trim().toUpperCase();
    PV.token = t;
    const h = findTok(t);
    if (!h) { PV.error = 'No record found for that token.'; PV.rec = null; return rerender(); }
    PV.error = null;
    PV.rec = h;
    PV.plain = { name: await decrypt(h.nameEnc), disability: h.disabilityEnc ? ((await decrypt(h.disabilityEnc)) === 'yes' ? 'Yes' : 'No') : null };
    audit('Data subject accessed own record', h.id);
    rerender();
  },
  'pv-close': () => { PV.rec = null; PV.plain = null; PV.token = ''; rerender(); },
  'pv-export': async (el) => {
    const h = PV.rec;
    const data = {
      exported_at: new Date().toISOString(), controller: 'ReliefLink Foundation (fictional)', household_id: h.id,
      name: PV.plain.name, mobile: h.phoneEnc ? await decrypt(h.phoneEnc) : null, identity: h.idPath,
      district: h.district, union_council: h.uc, household_size: h.size, children_under_5: h.under5, members_65_plus: h.elderly,
      disability: PV.plain.disability, shelter_damage: ['None', 'Partial', 'Severe', 'Destroyed'][h.damage], livelihood_lost: h.livelihood, displaced: h.displaced,
      priority_score: h.score, priority_band: h.band, status: h.status, consents: h.consent, voucher_token: h.token,
      score_explanation: h.contribs,
    };
    if (el.dataset.f === 'json') download(`relieflink-${h.id}.json`, JSON.stringify(data, null, 2), 'application/json');
    else {
      const flat = Object.entries(data).filter(([, v]) => typeof v !== 'object' || v === null);
      download(`relieflink-${h.id}.csv`, 'field,value\n' + flat.map(([k, v]) => `${k},"${String(v ?? '').replace(/"/g, '""')}"`).join('\n'), 'text/csv');
    }
    audit('Data export by data subject', `${h.id} downloaded own record (${el.dataset.f.toUpperCase()})`);
    toast('Your data was downloaded to this device');
  },
  'pv-correct': () => {
    modal({
      title: 'Correct your household size', tone: 'info',
      body: `<label class="field"><span>Household size</span><input id="pv-size" type="number" min="1" max="20" value="${PV.rec.size}"/></label><p class="tiny">Your score is recalculated and the change is logged. ${law('GDPR Art. 16')}</p>`,
      actions: [{ label: 'Cancel', act: 'close-modal' }, { label: 'Save correction', act: 'pv-correct-save', cls: 'btn-primary' }],
    });
  },
  'pv-correct-save': async () => {
    const n = Math.max(1, Math.min(20, +document.getElementById('pv-size').value || 1));
    const h = PV.rec;
    const old = h.size;
    h.size = Math.max(n, h.under5 + h.elderly);
    const dis = h.disabilityEnc ? (await decrypt(h.disabilityEnc)) === 'yes' : false;
    Object.assign(h, (({ score: s, band: b, contribs }) => ({ score: s, band: b, contribs }))(score({ ...h, disability: dis })));
    save();
    audit('Record corrected by data subject', `${h.id} household size ${old} → ${h.size}`);
    closeModal();
    toast('Correction saved');
    rerender();
  },
  'pv-appeal': () => {
    PV.rec.appeal = true; save();
    audit('Human review requested', `${PV.rec.id} appealed automated priority`);
    toast('A caseworker will review your priority');
    rerender();
  },
  'pv-delete': () => modal({
    tone: 'danger', title: 'Delete all your data?',
    body: `<p>Your name, phone, household details and voucher will be permanently erased. If you still need aid, you can register again.</p><p class="small muted">A pseudonymous entry (“a record was erased on this date”) stays in the audit log, as the law allows. ${law('GDPR Art. 17(3)')}</p>`,
    actions: [{ label: 'Keep my data', act: 'close-modal' }, { label: 'Delete permanently', act: 'pv-delete-yes', cls: 'btn-danger' }],
  }),
  'pv-delete-yes': async () => {
    const h = PV.rec;
    const tomb = await sha256('erased:' + h.id + ':' + Date.now());
    S.households = S.households.filter((x) => x !== h);
    S.tombstones.push({ t: Date.now(), ref: short(tomb, 16) });
    save();
    audit('Record erased (Art. 17)', `Tombstone ${short(tomb, 16)}; identifiable data destroyed`, 'warn');
    PV.rec = null; PV.plain = null; PV.token = '';
    closeModal();
    modal({ tone: 'ok', title: 'Your data has been deleted', body: '<p>Your record is gone from ReliefLink. Your voucher token no longer works anywhere in the system, including at distribution counters.</p>', actions: [{ label: 'Close', act: 'close-modal', cls: 'btn-primary' }] });
    rerender();
  },

  /* security */
  'sec-tab': (el) => { SEC.tab = el.dataset.k; SEC.verify = null; rerender(); },
  sim: (el) => {
    const k = el.dataset.k;
    const map = {
      bulk: ['Bulk read', '42 identity records opened in 50 s by caseworker account farhan.k', 'high', 'Session suspended pending review'],
      offhours: ['Off-hours access', 'Caseworker login at 02:14 from a new device in Karachi', 'medium', 'Step-up MFA challenge issued'],
      canary: ['Canary record accessed', 'Decoy record HH-9999 was read; possible database dump', 'critical', 'Incident opened, DB credentials rotated'],
      phone: ['Device reported stolen', 'Field phone FW-DADU-07 (offline cache ≤ 48 h)', 'high', 'Remote wipe sent, device keys revoked'],
      leak: ['Credential leak detected', 'Staff email + password hash in a commercial leak-monitor feed', 'high', 'Forced password reset, sessions revoked'],
      sms: ['Spoofed sender', 'SMS impersonating ReliefLink asks beneficiaries for PINs', 'medium', 'Takedown request to PTA, awareness SMS sent'],
    }[k];
    alert(map[0], map[1], map[2]);
    audit('Automated response', map[3], 'warn');
    toast(`${map[0]} → ${map[3]}`, 'danger');
    rerender();
  },
  'resolve-all': () => { S.alerts.forEach((a) => (a.open = false)); save(); audit('Alerts resolved', 'All open alerts triaged'); rerender(); },
  'verify-audit': async () => { await audit('Audit log verified', 'Integrity check run'); SEC.verify = await verifyChain(S.audit); rerender(); },
  'ir-start': () => { SEC.ir = { phase: 0, t: Date.now() }; alert('Incident declared', 'Field phone FW-DADU-07 stolen with offline cache', 'critical'); rerender(); },
  'ir-next': () => { audit('IR phase completed', IR_PHASES[SEC.ir.phase].t); SEC.ir.phase++; if (SEC.ir.phase >= 6) toast('Incident closed. Review scheduled in 14 days.'); rerender(); },
  'ir-reset': () => { SEC.ir = null; rerender(); },

  /* compliance */
  'cm-tab': (el) => { CM.tab = el.dataset.k; rerender(); },
};

/* input / change handlers */
export const ON = {
  teachback: (el) => { W.teachBack = el.checked; rerender(); },
  noid: (el) => {
    const f = document.getElementById('hh-form');
    f.cnic.disabled = el.checked;
    if (el.checked) f.cnic.value = '';
    document.getElementById('verifier-wrap').classList.toggle('hidden', !el.checked);
  },
  district: (el) => {
    document.getElementById('uc-select').innerHTML = GEO[el.value].map((u) => `<option>${u}</option>`).join('');
  },
  cfilter: (el) => { C[el.dataset.k] = el.value; C.page = 1; C.sel = null; rerender(); },
  biased: (el) => {
    M.biased = el.checked;
    M.audit = fairnessAudit({ biased: M.biased });
    audit('Fairness gate run', `Model ${M.biased ? 'variant with district penalty' : MODEL.version}: ${M.audit.pass ? 'PASS' : 'BLOCKED'} (max gap ${M.audit.worst.toFixed(1)} pp)`, M.audit.pass ? 'info' : 'warn');
    rerender();
  },
  wi: (el) => {
    const k = el.dataset.k;
    M.wi[k] = el.type === 'checkbox' ? el.checked : +el.value;
    const out = document.querySelector(`[data-out="${k}"]`);
    if (out) out.textContent = el.value;
    document.getElementById('wi-out').innerHTML = whatIfOut();
  },
  'pv-consent': async (el) => {
    const h = PV.rec, k = el.dataset.k;
    if (k === 'research') {
      h.consent.research = el.checked;
      if (!el.checked) h.femaleHeaded = null;
      toast(el.checked ? 'Research consent given' : 'Research consent withdrawn. Audit attributes erased.');
    }
    if (k === 'sensitive') {
      if (!el.checked) {
        h.consent.sensitive = false;
        h.disabilityEnc = null;
        PV.plain.disability = null;
        Object.assign(h, (({ score: s, band: b, contribs }) => ({ score: s, band: b, contribs }))(score({ ...h, disability: false })));
        toast('Disability data deleted and score recalculated');
      } else {
        el.checked = false;
        return toast('To add disability information, visit a field desk so it can be recorded with explicit consent.', 'info');
      }
    }
    save();
    audit('Consent changed by data subject', `${h.id}: ${k}=${el.checked}`);
    rerender();
  },
};

export function setRole(role, page) {
  S.role = role;
  save();
  audit('Role session started', `${ROLES[role].name} (${ROLES[role].who})`);
  go(page || ROLES[role].home);
}
