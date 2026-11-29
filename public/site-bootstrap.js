/* Runs before paint: restores theme and GitHub-Pages-style SPA redirect without a flash. */
(function () {
  'use strict';
  try {
    var saved = window.localStorage.getItem('sam-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', saved === 'dark' || (!saved && Boolean(prefersDark)));
  } catch (e) { /* storage may be blocked */ }
  try {
    var p = new URLSearchParams(window.location.search).get('p');
    if (p && p.charAt(0) === '/' && p.charAt(1) !== '/') window.history.replaceState(null, '', p);
  } catch (e) { /* ignore malformed redirect */ }
})();
