/* Smalsusis Vilkelis menu kit (look 1 paper sky, Filmukai look A): two helpers for the website, no dependencies.
   VK.menu(on, kind)          -> the menu's HTML. on = 'ratas' | 'zemelapis' | 'knyga' | 'filmukai' (the chosen one),
                                 kind = 'bottom' (phone) | 'top' (wide page without the book) | 'cards' (wide home on the book).
   VK.films(el, url, opts)    -> fills el with the Filmukai page from films.json (url). On the website every film opens
                                 YouTube in a new tab; nothing plays here, nothing autoplays. opts.now (Date) for tests.
   Paths: VK.base = where kit.css, img/ live (default: this script's folder). */
(function () {
  'use strict';
  const me = document.currentScript && document.currentScript.src;
  const VK = window.VK = window.VK || {};
  VK.base = VK.base || (me ? me.replace(/[^/]*$/, '') : '');
  const LABEL = { ratas: 'Metų ratas', zemelapis: 'Žemėlapis', knyga: 'Mano knyga', filmukai: 'Filmukai' };
  const ORDER = VK.items || ['ratas', 'zemelapis', 'filmukai'];
  VK.href = VK.href || { ratas: '#ratas', zemelapis: '#zemelapis', knyga: '#knyga', filmukai: '#filmukai' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (f, cls, alt = '') => `<img class="${cls}" src="${VK.base}img/${f}" alt="${alt}" draggable="false">`;

  function icon(k) {
    if (k === 'filmukai') return `<span class="vk-ic-filmukai">${img('th-back.webp', 'b')}${img('cur-l.webp', 'l')}${img('cur-r.webp', 'r')}${img('th-front.webp', 'f')}</span>`;
    const f = { ratas: 'wheel.webp', zemelapis: 'map.webp', knyga: 'book.webp' }[k];
    return img(f, 'vk-ic-' + k);
  }
  function item(k, on) {
    return `<a class="vk-item" href="${esc(VK.href[k])}" data-k="${k}"${k === on ? ' aria-current="page"' : ''}>
      <span class="vk-item__icon">${icon(k)}</span><span class="vk-item__label">${LABEL[k]}</span></a>`;
  }
  VK.menu = function (on, kind = 'bottom') {
    if (kind === 'cards') {
      return `<nav class="vk-menu vk-menu--cards" aria-label="Meniu">${[ORDER.slice(0, 2), ORDER.slice(2)].map(ks =>
        `<div class="vk-card"><div class="vk-menu__items">${ks.map(k => item(k, on)).join('')}</div></div>`).join('')}</nav>`;
    }
    const tear = kind === 'top' ? 'vk-tear-bottom' : 'vk-tear-top';
    return `<nav class="vk-menu vk-menu--${kind}" aria-label="Meniu">
      <div class="vk-menu__back ${tear}"></div><div class="vk-menu__front ${tear} vk-grain"></div>
      ${kind === 'top' ? '<div class="vk-brand">Smalsusis Vilkelis</div>' : ''}
      <div class="vk-menu__items">${ORDER.map(k => item(k, on)).join('')}</div></nav>`;
  };

  const SVG = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" style="fill:var(--vk-velvet,#2b4a86);stroke:var(--vk-velvet,#2b4a86)" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    out: c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
  const isNew = (f, now) => !!f.new_until && now < new Date(f.new_until + 'T23:59:59');
  const out = 'target="_blank" rel="noopener noreferrer"';

  function stage(f, now, rel) {
    return `<div class="vk-stage">
      <div class="vk-stage__box">
        <a class="vk-stage__screen" href="${esc(f.youtube)}" ${out} aria-label="${esc(f.title)}: žiūrėti YouTube">
          ${f.thumb ? `<img src="${esc(rel(f.thumb))}" alt="" loading="eager">` : ''}
          ${isNew(f, now) ? '<span class="vk-new">Nauja</span>' : ''}
          <span class="vk-play"><span class="vk-round">${SVG.play}</span></span></a>
        <div class="vk-velvet vk-velvet--l"></div><div class="vk-velvet vk-velvet--r"></div><div class="vk-pelmet"></div><div class="vk-stage__floor"></div>
      </div>
      <div class="vk-stage__label"><b>${esc(f.title)}</b><a class="vk-yt" href="${esc(f.youtube)}" ${out}>${SVG.out('#22396b')}Žiūrėti YouTube</a></div>
    </div>`;
  }
  function poster(f, now, rel) {
    const tickets = (f.shorts || []).map(s => `<a class="vk-ticket" href="${esc(s.youtube)}" ${out}>
        <span class="vk-ticket__pic">${s.thumb ? `<img src="${esc(rel(s.thumb))}" alt="" loading="lazy">` : ''}</span><span class="vk-ticket__t">${esc(s.title)}</span></a>`).join('');
    return `<article class="vk-poster"><i class="vk-pp"></i>
      <a class="vk-poster__pic" href="${esc(f.youtube)}" ${out} aria-label="${esc(f.title)}: žiūrėti YouTube">
        ${f.thumb ? `<img src="${esc(rel(f.thumb))}" alt="" loading="lazy">` : ''}${isNew(f, now) ? '<span class="vk-new">Nauja</span>' : ''}
        <span class="vk-poster__go vk-yt">${SVG.out('#22396b')}YouTube</span></a>
      ${f.year ? `<span class="vk-poster__year">${esc(f.year)}</span>` : ''}
      <div class="vk-poster__title">${esc(f.title)}</div>
      ${tickets ? `<div class="vk-tickets">${tickets}</div>` : ''}</article>`;
  }
  VK.renderFilms = function (data, { now = new Date(), base = '' } = {}) {
    const rel = p => /^(https?:)?\/\//.test(p) ? p : base + p;
    const films = (data && data.films) || [];
    const top = films.find(f => f.yt === data.stage) || films.slice().sort((a, b) => String(b.posted).localeCompare(String(a.posted)))[0];
    if (!top) {
      return `<div class="vk-films"><h1 class="vk-title">Filmukai</h1><div class="vk-stage vk-stage--closed"><div class="vk-stage__box">
        <div class="vk-velvet vk-velvet--l"></div><div class="vk-velvet vk-velvet--r"></div><div class="vk-pelmet"></div>
        <span class="vk-pup">${['b', 't', 'h', 'el', 'er'].map(p => img('pup-' + p + '.webp', '')).join('')}</span></div></div>
        <div class="vk-empty"><b>Filmukai jau pakeliui!</b><span>Netrukus jie atsiras čia patys.</span></div></div>`;
    }
    const row = r => films.filter(f => (f.row || 'history') === r).map(f => poster(f, now, rel)).join('');
    const hist = row('history'), hol = row('holidays');
    return `<div class="vk-films"><h1 class="vk-title">Filmukai</h1><div class="vk-films__grid">
      <div class="vk-films__stage">${stage(top, now, rel)}<p class="vk-films__note">Paliesk filmuką ir žiūrėk jį „YouTube“.</p></div>
      <div>${hist ? `<h2 class="vk-heading">Istorija iš eilės</h2>${hist}` : ''}${hol ? `<h2 class="vk-heading">Šventės</h2>${hol}` : ''}</div>
    </div></div>`;
  };
  VK.films = async function (el, url, opts = {}) {
    const base = url.replace(/[^/]*$/, '');
    let data = null;
    try { const r = await fetch(url, { cache: 'no-cache' }); if (r.ok) data = await r.json(); } catch (e) { /* the empty page below */ }
    el.innerHTML = VK.renderFilms(data, { ...opts, base });
    return data;
  };
})();
