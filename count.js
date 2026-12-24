/* How many opened the book and what they tapped: no cookies, nothing kept on the phone. Only on the live address. */
(() => {
  if (location.hostname !== 'vilkelis.gytis.here') return;
  const S = Math.random().toString(36).slice(2, 10), last = {};
  const send = (n, x) => { try { const k = n + '|' + (x || ''), t = Date.now(); if (t - (last[k] || 0) < 1500) return; last[k] = t; let r = ''; if (n === 'open') try { r = new URLSearchParams(location.search).get('utm_source') || new URL(document.referrer).hostname; } catch { } navigator.sendBeacon('https://vilkelis-count.pages.dev/b', JSON.stringify({ n, x: x || '', s: S, r })); } catch { } };
  send('open');
  const ask = window.vkCanOpen; window.vkCanOpen = k => { const ok = !ask || ask(k); if (ok) send('story', k); return ok; };
  addEventListener('click', e => {
    const a = e.target.closest?.('a,button'); if (!a) return;
    if (a.matches('.vk-item')) send('place', a.dataset.k); else if (a.id === 'home') send('home'); else if (a.id === 'mute') send('sound');
    else if (/youtu/.test(a.href || '')) send('video', (a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60));
  }, true);
  /* the cover opens by a tap on the canvas, the button or a key: its button is hidden then */
  const o = document.getElementById('open'); if (o) { const m = new MutationObserver(() => { if (o.hidden) { m.disconnect(); send('book'); } }); m.observe(o, { attributes: true, attributeFilter: ['hidden'] }); }
  /* seconds the page was really seen, told each time it is left */
  let from = document.hidden ? 0 : Date.now(); const leave = () => { if (from) { const s = Math.round((Date.now() - from) / 1000); from = 0; if (s > 0) send('time', String(s)); } };
  document.addEventListener('visibilitychange', () => document.hidden ? leave() : from = Date.now()); addEventListener('pagehide', leave);
})();
