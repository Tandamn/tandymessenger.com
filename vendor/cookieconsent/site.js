// Our settings for the cookie bar (cookieconsent.umd.js is the unmodified package).
// These sites keep only essential settings, so there is nothing to refuse. Before adding analytics or any other
// optional storage: add a category here with an equal "Reject" button, load the tool only after consent, raise `revision`.
(() => {
  const root = document.documentElement;
  // the accessibility button sits above the bar while the bar is open
  const place = () => {
    const bar = document.querySelector('#cc-main .cm');
    root.style.setProperty('--cookie-bar', (bar ? bar.offsetHeight : 0) + 'px');
  };
  addEventListener('resize', place);
  addEventListener('nagishon:change', () => setTimeout(place, 100));

  CookieConsent.run({
    revision: 1,
    cookie: { name: 'cookie_consent', useLocalStorage: true, expiresAfterDays: 182 },
    guiOptions: {
      consentModal: { layout: 'bar inline', position: 'bottom' },
      preferencesModal: { layout: 'box' },
    },
    onModalShow: ({ modalName }) => { if (modalName === 'consentModal') place(); },
    categories: { necessary: { enabled: true, readOnly: true } },
    language: {
      default: 'en',
      translations: {
        en: {
          consentModal: {
            title: 'Cookies and privacy',
            description: 'We use no advertising or tracking cookies. This site only keeps essential settings in your browser: your accessibility choices and your answer here. <a href="/privacy.html#cookies">Read more in our privacy policy</a>.',
            acceptAllBtn: 'OK, got it',
            showPreferencesBtn: 'See details',
          },
          preferencesModal: {
            title: 'Cookie settings',
            acceptAllBtn: 'OK, got it',
            closeIconLabel: 'Close cookie settings',
            sections: [
              { description: 'This site sets no cookies. It keeps the two essential settings below in your browser\'s local storage. They are not sent to us or to anyone else.' },
              {
                title: 'Essential (always on)',
                description: 'Needed to remember what you chose. You can delete them at any time in your browser settings.',
                linkedCategory: 'necessary',
                cookieTable: {
                  caption: 'What is kept in your browser',
                  headers: { name: 'Name', purpose: 'Purpose', time: 'Kept for' },
                  body: [
                    { name: 'nagishon:v1', purpose: 'Your choices in the accessibility menu. Saved only if you change something there.', time: 'Until you reset the menu or clear your browser' },
                    { name: 'cookie_consent', purpose: 'Your answer to this message, so we do not ask on every page. It includes the date and a random ID.', time: '6 months' },
                  ],
                },
              },
              { title: 'More information', description: 'See our <a href="/privacy.html">privacy policy</a> or write to <a href="mailto:support@tandamn.com">support@tandamn.com</a>.' },
            ],
          },
        },
      },
    },
  });
})();
