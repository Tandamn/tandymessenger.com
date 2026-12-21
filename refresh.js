// Shows every deploy at once. GitHub Pages lets browsers reuse files for 10 minutes and we cannot change that, so this
// compares the copies the browser holds with the live ones, and if any is older fetches new ones and reloads once.
(() => {
  const MINUTE = 60000;
  let last = -MINUTE;

  const time = response => (response.ok && Date.parse(response.headers.get('last-modified'))) || 0;
  const live = url => fetch(url, { method: 'HEAD', cache: 'no-store' }).then(time);
  const held = url => fetch(url, { cache: 'force-cache' }).then(time);
  const own = urls => urls.filter(url => url.startsWith(location.origin + '/'));
  const inPage = selector => own([...document.querySelectorAll(selector)].map(e => e.src || e.href));

  // document.lastModified is local clock time, so compare clock times: one hour a year happens twice
  const clock = t => t - new Date(t).getTimezoneOffset() * MINUTE;
  const pageClock = Date.parse(document.lastModified + ' UTC');

  // true once, right after our own reload, so a page never reloads itself twice in a row
  function justRefreshed() {
    if (!history.state?.refreshed) return false;
    const { refreshed, ...state } = history.state;
    history.replaceState(state, '');
    return true;
  }

  async function check() {
    const now = performance.now();
    if (now - last < MINUTE) return;
    last = now;
    if (justRefreshed()) return;

    const page = location.origin + location.pathname;
    const code = inPage('script[src], link[rel="stylesheet"]');
    const old = await Promise.all([
      live(page).then(t => clock(t) > pageClock),
      ...code.map(async url => { const [mine, theirs] = await Promise.all([held(url), live(url)]); return mine > 0 && theirs > mine; }),
    ]);
    if (!old.includes(true)) return;

    const loaded = own(performance.getEntriesByType('resource').map(entry => entry.name));  // also fonts and CSS images
    const files = new Set([page, location.href.split('#')[0], ...code, ...inPage('img'), ...loaded]);
    const answers = await Promise.all([...files].map(url => fetch(url, { cache: 'reload' })));
    // the server is struggling: keep the working page
    if (answers.some(({ status }) => status >= 500 || status === 429)) return;
    history.replaceState({ ...history.state, refreshed: true }, '');
    location.reload();
  }

  // offline or a failed request: the visitor keeps the page they have
  const run = () => check().catch(() => {});
  addEventListener('load', run);
  addEventListener('pageshow', e => { if (e.persisted) run(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
})();
