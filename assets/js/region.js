/* Regional content — India (default, also shown to the rest of the world) and UAE.
   Same approach as the other Tutee Connect country pages (Germany page, region.js):
     1. the UAE page has its own address, /ae (netlify.toml rewrites it to this page)
     2. ?region=ae or ?region=in in the address (for testing)
     3. "See our UAE page" / "See our India page" in the footer (this browser session only)
     4. the visitor's country from Netlify geolocation (/api/geo → netlify/functions/geo.mjs)
     5. until that answer arrives: the device time zone (Dubai/Muscat → UAE), else the last answer, else India
   In the HTML, region-specific text sits in data-only="in" / data-only="ae" pairs (CSS hides the other one);
   footer country links go to each country's /ae page for UAE visitors. The lead form reads window.TC_REGION
   (forms.js) and listens for the 'tc-region' event. This file is loaded in <head>, before the page paints. */
(function () {
  'use strict';
  var KEY = 'tc-region', root = document.documentElement, cur = null;
  var q = (location.search.match(/[?&]region=(ae|in)\b/i) || [])[1];
  var saved = ''; try { saved = localStorage.getItem(KEY) || ''; } catch (e) {}
  var path = location.pathname;
  var onAE = /^\/ae\/?$/i.test(path), pick = '';
  try { pick = sessionStorage.getItem('tc-region-pick') || ''; } catch (e) {}
  if (onAE) q = 'ae'; else if (!q && (pick === 'in' || pick === 'ae')) q = pick;
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  function links(r) {
    // footer destinations: UAE visitors go to each country's UAE page (…netlify.app/ae)
    [].forEach.call(document.querySelectorAll('.tcf-chip[href*=".netlify.app"]'), function (a) {
      if (!a.hasAttribute('data-in-href')) a.setAttribute('data-in-href', a.getAttribute('href'));
      var h = a.getAttribute('data-in-href');
      a.setAttribute('href', r === 'ae' && !/uaetutee/.test(h) ? h.replace(/\/?$/, '/ae') : h);
    });
    [].forEach.call(document.querySelectorAll('[data-ae-href]'), function (a) {
      if (!a.hasAttribute('data-in-href')) a.setAttribute('data-in-href', a.getAttribute('href'));
      a.setAttribute('href', a.getAttribute(r === 'ae' ? 'data-ae-href' : 'data-in-href'));
    });
    // WhatsApp: tell the advisor the visitor writes from the UAE
    [].forEach.call(document.querySelectorAll('a[href*="wa.me/"]'), function (a) {
      var h = a.getAttribute('href'), m = h.match(/^(.*[?&]text=)([^&#]*)(.*)$/); if (!m) return;
      var t = decodeURIComponent(m[2]), tag = 'I\u2019m in the UAE. ', has = t.indexOf(tag) > -1;
      if (r === 'ae' && !has) t = t.replace(/^(Hi Tutee Connect, )/, '$1' + tag);
      else if (r !== 'ae' && has) t = t.replace(tag, '');
      a.setAttribute('href', m[1] + encodeURIComponent(t) + m[3]);
    });
  }
  function apply(r) {
    if (r === cur) return; cur = r; window.TC_REGION = r;
    root.classList.toggle('r-ae', r === 'ae'); root.classList.toggle('r-in', r !== 'ae'); root.setAttribute('data-region', r);
    ready(function () {
      links(r);
      try { document.dispatchEvent(new CustomEvent('tc-region', { detail: r })); } catch (e) {}
    });
  }
  function save(r) { try { localStorage.setItem(KEY, r); } catch (e) {} }

  // "See our UAE page" / "See our India page": remembered for this browser session
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-region-pick]'); if (!a) return;
    var r = a.getAttribute('data-region-pick');
    try { sessionStorage.setItem('tc-region-pick', r); } catch (x) {}
    // opened from a file (not the website): there is no /ae address, so switch the page in place
    if (!/^https?:/i.test(location.href)) { e.preventDefault(); save(r); apply(r); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { window.scrollTo(0, 0); } }
  });

  var tzr = /^Asia\/(Dubai|Muscat)$/.test(tz) ? 'ae' : /^Asia\/(Kolkata|Calcutta)$/.test(tz) ? 'in' : '';
  apply(q ? q.toLowerCase() : tzr || ((saved === 'ae' || saved === 'in') ? saved : 'in'));
  if (q) { if (!onAE) save(q.toLowerCase()); return; }
  if (!window.fetch || !/^https?:/.test(location.href)) return; // opened from disk: keep the guess
  fetch('/api/geo', { cache: 'no-store', credentials: 'same-origin' })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (j) {
      if (!j || !j.country) return;
      var r = String(j.country).toUpperCase() === 'AE' ? 'ae' : 'in'; save(r);
      apply(r);
      // UAE visitors see the UAE page's own address in the bar (/ae), as on the other country pages
      if (r === 'ae' && /^\/(index\.html)?$/i.test(path)) try { history.replaceState(history.state, '', '/ae' + location.search + location.hash); path = '/ae'; } catch (x) {}
    })
    .catch(function () {});
})();
