// Shows every deploy at once. GitHub Pages lets browsers reuse files for 10 minutes and we cannot change that, so this
// compares the copies the browser holds with the live ones, and if any is older fetches new ones and reloads once.
(() => {
  const MINUTE = 60000;
  let last = -MINUTE;

  const time = response => (response.ok && Date.parse(response.headers.get('last-modified'))) || 0;
  const live = url => fetch(url, { method: 'HEAD', cache: 'no-store' }).then(time);
  const held = url => fetch(url, { cache: 'force-cache' }).then(time);
  const own = selector => [...document.querySelectorAll(selector)].map(e => e.src || e.href).filter(u => u.startsWith(location.origin));

  async function check() {
    const now = performance.now();
    if (now - last < MINUTE) return;
    last = now;
    // never twice in a row, whatever the server answers
    if (now < MINUTE && performance.getEntriesByType('navigation')[0]?.type === 'reload') return;

    const page = location.origin + location.pathname;
    const code = own('script[src], link[rel="stylesheet"]');
    const old = await Promise.all([
      live(page).then(t => t > Date.parse(document.lastModified)),
      ...code.map(async url => { const [mine, theirs] = await Promise.all([held(url), live(url)]); return mine > 0 && theirs > mine; }),
    ]);
    if (!old.includes(true)) return;
    await Promise.all([page, ...code, ...own('img')].map(url => fetch(url, { cache: 'reload' })));
    location.reload();
  }

  // offline or a failed request: the visitor keeps the page they have
  const run = () => check().catch(() => {});
  addEventListener('load', run);
  addEventListener('pageshow', e => { if (e.persisted) run(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
})();
