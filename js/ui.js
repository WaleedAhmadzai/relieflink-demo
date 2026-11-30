// Small UI kit: icons, modal, toast, shared components.
import { esc } from './core.js';

const P = {
  home: '<path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  register: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M19 8v6M16 11h6"/>',
  cases: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  model: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  distribute: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  donor: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
  privacy: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><circle cx="12" cy="10" r="2.5"/><path d="M8 16c1-1.5 2.3-2 4-2s3 .5 4 2"/>',
  security: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/>',
  compliance: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M9 8l2 2 4-4"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
  refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M17 6l3 3M14 9l2 2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  drop: '<path d="M12 2.7c4.5 5.4 7 9.3 7 12.3a7 7 0 0 1-14 0c0-3 2.5-6.9 7-12.3z"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="M4.9 4.9l14.2 14.2"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  users: '<circle cx="9" cy="7" r="4"/><path d="M1 21c0-4 3.5-6 8-6s8 2 8 6"/><path d="M17 3.1a4 4 0 0 1 0 7.8M23 21c0-3-2-5-5-5.7"/>',
  volume: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  sms: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  switch: '<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  scale: '<path d="M12 3v18M5 21h14M3 8l4-5 4 5a4 4 0 0 1-8 0zM13 8l4-5 4 5a4 4 0 0 1-8 0z"/><path d="M7 3h10"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  wifioff: '<path d="M1 1l22 22M16.7 11.1A10.9 10.9 0 0 1 19 12.6M5 12.6a10.9 10.9 0 0 1 5.2-2.5M10.7 5A16 16 0 0 1 22.6 9M1.4 9a16 16 0 0 1 4.4-2.7M8.5 16.1a5 5 0 0 1 7 0M12 20h.01"/>',
};
export const icon = (n, cls = '') =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- toast ---------- */
export function toast(msg, type = 'ok') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = `toast t-${type}`;
  el.innerHTML = `${icon(type === 'ok' ? 'check' : type === 'warn' ? 'alert' : type === 'danger' ? 'ban' : 'sparkle')}<span>${esc(msg)}</span>`;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => {
    el.classList.remove('in');
    setTimeout(() => el.remove(), 300);
  }, 3600);
}

/* ---------- modal ---------- */
export function modal({ title, body, tone = 'info', actions = [] }) {
  const root = document.getElementById('modal-root');
  const ic = { info: 'sparkle', warn: 'alert', danger: 'ban', ok: 'check' }[tone];
  root.innerHTML = `
    <div class="modal-backdrop" data-act="close-modal"></div>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-icon m-${tone}">${icon(ic)}</div>
      <h3 id="modal-title">${title}</h3>
      <div class="modal-body">${body}</div>
      <div class="modal-actions">
        ${actions.map((a) => `<button class="btn ${a.cls || 'btn-ghost'}" data-act="${a.act}" ${a.data || ''}>${a.label}</button>`).join('')}
      </div>
    </div>`;
  root.classList.add('open');
  root.querySelector('.modal-actions .btn:last-child')?.focus();
}
export function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.remove('open');
  root.innerHTML = '';
}

/* ---------- shared components ---------- */
export const badgeFor = (band) => `<span class="badge b-${band.toLowerCase()}">${band}</span>`;

export function ring(value, size = 112, label = 'priority') {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const tone = value >= 70 ? 'var(--high)' : value >= 40 ? 'var(--med)' : 'var(--low)';
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" style="stroke:${tone};stroke-dasharray:${c};stroke-dashoffset:${c * (1 - value / 100)}"/></svg>
    <div class="ring-label"><b>${value}</b><span>${label}</span></div></div>`;
}

export function explain(contribs, bias) {
  const max = Math.max(1.2, ...contribs.map((c) => Math.abs(c.value)), Math.abs(bias));
  const row = (label, v, cls = '') => `
    <div class="xrow ${v === 0 ? 'zero' : ''} ${cls}">
      <span class="xlabel">${esc(label)}</span>
      <span class="xtrack"><span class="xmid"></span><span class="xbar ${v < 0 ? 'neg' : 'pos'}" style="width:${(Math.abs(v) / max) * 50}%;${v < 0 ? 'right:50%' : 'left:50%'}"></span></span>
      <span class="xval">${v > 0 ? '+' : ''}${v.toFixed(2)}</span>
    </div>`;
  return `<div class="explain">
    ${row('Baseline (population average)', bias, 'base')}
    ${contribs.map((c) => row(c.label, c.value, c.key === 'bias' ? 'buggy' : '')).join('')}
    <div class="xlegend"><span><i class="neg"></i>lowers priority</span><span><i class="pos"></i>raises priority</span><span class="muted">log-odds contribution (SHAP-style)</span></div>
  </div>`;
}

/** Deterministic pseudo-code made from the token hash (visual only, not a real QR). */
export function tokenArt(hashHex, cells = 11) {
  let bits = '';
  for (const ch of hashHex) bits += parseInt(ch, 16).toString(2).padStart(4, '0');
  const sz = 8;
  let rects = '';
  const half = Math.ceil(cells / 2);
  for (let y = 0; y < cells; y++)
    for (let x = 0; x < half; x++) {
      if (bits[(y * half + x) % bits.length] === '1') {
        rects += `<rect x="${x * sz}" y="${y * sz}" width="${sz}" height="${sz}" rx="1.6"/>`;
        if (x !== cells - 1 - x) rects += `<rect x="${(cells - 1 - x) * sz}" y="${y * sz}" width="${sz}" height="${sz}" rx="1.6"/>`;
      }
    }
  const w = cells * sz;
  return `<svg class="token-art" viewBox="-6 -6 ${w + 12} ${w + 12}" aria-label="Visual voucher code (demo, not a real QR)">${rects}</svg>`;
}
