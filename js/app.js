// ReliefLink demo: boot, shell, router and event delegation.
import { initKeys, esc } from './core.js';
import { S, load, seed, audit, alert, resetAll } from './store.js';
import { icon, toast, modal, closeModal } from './ui.js';
import * as P from './pages.js';

const app = document.getElementById('app');
const VIEWS = { register: P.register, cases: P.cases, model: P.model, distribute: P.distribute, donor: P.donor, privacy: P.privacy, security: P.security, compliance: P.compliance };

/* ---------- theme ---------- */
const savedTheme = localStorage.getItem('rl.theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.dataset.theme = savedTheme;

/* ---------- router ---------- */
const route = () => (location.hash.startsWith('#/') ? location.hash.slice(2).split('?')[0] : '');
let lastDenied = null;
let lastView = null;

function shell(page, inner, fresh) {
  const role = P.ROLES[S.role];
  const open = S.alerts.filter((a) => a.open).length;
  return `
  <div class="shell">
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="#/">${icon('drop')}<span>ReliefLink</span></a>
      <nav class="nav">
        <span class="nav-label">Workspace</span>
        ${P.NAV.map((n) => {
          const ok = n.roles.includes(S.role);
          return `<a class="nav-item ${page === n.id ? 'active' : ''} ${ok ? '' : 'locked'}" href="#/${n.id}">${icon(n.icon)}<span>${n.title}</span>${ok ? (n.id === 'security' && open ? `<i class="dot-n">${open}</i>` : '') : icon('lock', 'lk')}</a>`;
        }).join('')}
      </nav>
      <div class="side-foot">
        <div class="synthetic">${icon('sparkle')}<div><b>Demo mode</b><small>Synthetic data, stored only in this browser</small></div></div>
        <button class="btn btn-ghost btn-sm btn-block" data-act="reset">${icon('refresh')} Reset demo data</button>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="icon-btn menu-btn" data-act="menu" aria-label="Menu">${icon('menu')}</button>
        <div class="crumb"><a href="#/">Home</a><span>/</span><b>${esc(P.NAV.find((n) => n.id === page)?.title || '')}</b></div>
        <div class="top-right">
          <span class="chip chip-live"><i></i> 0 third-party requests</span>
          <button class="icon-btn" data-act="theme" aria-label="Toggle theme">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
          <details class="rolemenu">
            <summary><span class="avatar sm">${icon(role?.icon || 'users')}</span><span class="rm-text"><b>${role ? role.name : 'Choose role'}</b><small>${role ? role.who : 'Not signed in'}</small></span>${icon('switch')}</summary>
            <div class="rm-pop">
              <span class="nav-label">Switch role</span>
              ${Object.entries(P.ROLES).map(([k, r]) => `<button class="rm-item ${k === S.role ? 'on' : ''}" data-act="pick-role" data-role="${k}">${icon(r.icon)}<span><b>${r.name}</b><small>${r.who}</small></span></button>`).join('')}
            </div>
          </details>
        </div>
      </header>
      <main class="content ${fresh ? 'enter' : ''}" id="content">${inner}</main>
    </div>
    <div class="scrim" data-act="menu"></div>
  </div>`;
}

function denied(page) {
  const n = P.NAV.find((x) => x.id === page);
  const who = n.roles.map((r) => P.ROLES[r].name).join(' or ');
  return `<div class="card card-pad center-card denied">
    <div class="big-ic ic-danger">${icon('lock')}</div>
    <h2>Access denied</h2>
    <p class="muted"><b>${esc(P.ROLES[S.role].name)}</b> cannot open <b>${esc(n.title)}</b>. Each role sees only what its job needs (least privilege).</p>
    <div class="callout c-warn">${icon('alert')}<div>This attempt was written to the audit log. Unauthorised access to an information system is an offence under <b>PECA 2016 s.3</b>.</div></div>
    <div class="row-gap center">
      <a class="btn btn-ghost" href="#/${P.ROLES[S.role].home}">${icon('back')} Back to my workspace</a>
      <button class="btn btn-primary" data-act="pick-role" data-role="${n.roles[0]}" data-page="${page}">Switch to ${esc(P.ROLES[n.roles[0]].name)}</button>
    </div>
    <p class="tiny">Allowed: ${esc(who)}</p>
  </div>`;
}

function chooseRole() {
  return `<div class="card card-pad center-card wide"><div class="big-ic">${icon('users')}</div><h2>Choose a role to continue</h2>
    <div class="role-grid compact">${Object.entries(P.ROLES).map(([k, r]) => `<button class="role-card" data-act="pick-role" data-role="${k}" data-page="${P.NAV.find((n) => n.id === route()).roles.includes(k) ? route() : ''}"><span class="role-ic">${icon(r.icon)}</span><b>${r.name}</b><small>${r.who}</small></button>`).join('')}</div></div>`;
}

function render() {
  const page = route();
  if (!VIEWS[page]) {
    app.innerHTML = P.landing();
    lastView = null;
    document.title = 'ReliefLink — Privacy-first flood-relief coordination (demo)';
    return;
  }
  let inner;
  if (!S.role) inner = chooseRole();
  else if (!P.canSee(page)) {
    if (lastDenied !== page + S.role) {
      lastDenied = page + S.role;
      audit('Access denied', `${P.ROLES[S.role].name} tried to open “${P.NAV.find((n) => n.id === page).title}”`, 'warn');
      alert('RBAC: access denied', `${P.ROLES[S.role].name} attempted to open ${page}`, 'medium');
    }
    inner = denied(page);
  } else {
    lastDenied = null;
    inner = VIEWS[page]();
  }
  const view = page + '|' + S.role;
  app.innerHTML = shell(page, inner, view !== lastView);
  lastView = view;
  document.title = `${P.NAV.find((n) => n.id === page).title} · ReliefLink`;
}
P.setRender(render);

/* ---------- global actions ---------- */
const GLOBAL = {
  theme: () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    localStorage.setItem('rl.theme', t);
    render();
  },
  'pick-role': (el) => P.setRole(el.dataset.role, el.dataset.page || undefined),
  'close-modal': closeModal,
  menu: () => document.querySelector('.shell')?.classList.toggle('nav-open'),
  reset: () => modal({
    tone: 'warn', title: 'Reset the demo?',
    body: '<p>This erases every household, the ledger, the audit log and the encryption keys stored in this browser, then generates a fresh synthetic dataset.</p>',
    actions: [{ label: 'Cancel', act: 'close-modal' }, { label: 'Reset everything', act: 'reset-yes', cls: 'btn-danger' }],
  }),
  'reset-yes': () => { resetAll(); location.hash = '#/'; location.reload(); },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = GLOBAL[el.dataset.act] || P.ACTIONS[el.dataset.act];
  if (!fn) return;
  ev.preventDefault();
  Promise.resolve()
    .then(() => fn(el, ev))
    .catch((e) => { console.error(e); toast('Something went wrong: ' + e.message, 'danger'); });
});
const onInput = (ev) => {
  const el = ev.target.closest?.('[data-on]');
  if (!el) return;
  const live = el.dataset.on === 'wi' && el.type === 'range';
  if (ev.type === 'input' && !live) return;
  if (ev.type === 'change' && live) return;
  Promise.resolve()
    .then(() => P.ON[el.dataset.on]?.(el, ev))
    .catch((e) => { console.error(e); toast(e.message, 'danger'); });
};
document.addEventListener('change', onInput);
document.addEventListener('input', onInput);
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') closeModal();
  if (ev.key === 'Enter' && ev.target.id === 'tok') P.ACTIONS.lookup();
  if (ev.key === 'Enter' && ev.target.id === 'pv-tok') P.ACTIONS['pv-open']();
});
window.addEventListener('hashchange', () => {
  const anchor = !location.hash.startsWith('#/') && location.hash.length > 1;
  if (anchor && document.querySelector('.landing')) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  render();
  window.scrollTo(0, 0);
});

/* ---------- boot ---------- */
(async function boot() {
  try {
    if (!globalThis.crypto?.subtle) throw new Error('Web Crypto needs a secure context (https or localhost).');
    await initKeys();
    if (!load() || !S.households?.length) await seed();
    render();
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="boot"><p><b>ReliefLink could not start.</b><br/>${esc(e.message)}</p></div>`;
  }
})();
