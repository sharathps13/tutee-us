/* Phones: every section is one screen tall (100svh, sized for iPhone 16 and fluid for other phones).
   Nothing is removed: text that does not fit is clamped with a "More" button that opens it in full in a
   bottom sheet, and secondary blocks (rules, eligibility, offices, quick answers…) open in that sheet. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('m-flat')) return;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- bottom sheet ---------- */
  var sh = document.createElement('div'); sh.className = 'msh'; sh.hidden = true;
  sh.innerHTML = '<div class="msh__panel" role="dialog" aria-modal="true" aria-label="More"><span class="msh__grab" aria-hidden="true"></span><button type="button" class="msh__x" aria-label="Close"><svg class="ico"><use href="#i-close"/></svg></button><div class="msh__body"></div></div>';
  document.body.appendChild(sh);
  var body = $('.msh__body', sh), park = document.createElement('div'); park.hidden = true; park.className = 'msh__park'; document.body.appendChild(park);
  var parked = [], lastFocus = null;
  function close() {
    sh.classList.remove('is-on'); document.body.classList.remove('msh-lock');
    setTimeout(function () { sh.hidden = true; parked.forEach(function (n) { park.appendChild(n); }); parked = []; body.textContent = ''; }, 280);
    if (lastFocus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  function open(content, theme) {
    body.textContent = ''; parked.forEach(function (n) { park.appendChild(n); }); parked = [];
    if (typeof content === 'string') body.innerHTML = content;
    else (Array.isArray(content) ? content : [content]).forEach(function (n) { body.appendChild(n); parked.push(n); });
    sh.className = 'msh msh--' + (theme || 'light'); sh.hidden = false; lastFocus = document.activeElement;
    document.body.classList.add('msh-lock');
    requestAnimationFrame(function () { sh.classList.add('is-on'); $('.msh__x', sh).focus({ preventScroll: true }); });
  }
  sh.addEventListener('click', function (e) { if (e.target === sh || e.target.closest('.msh__x')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sh.hidden) close(); });
  // links inside the sheet that go somewhere on the page close it first
  body.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"], [data-quick]'); if (a) close(); });
  window.TCSheet = { open: open, close: close };

  function btn(label, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mmore ' + (cls || ''); b.innerHTML = label; return b; }
  // clamp a block of text to n lines; "More" opens the whole block
  function clamp(el, n, title, theme) {
    if (!el) return; el.classList.add('mclamp'); el.style.setProperty('--l', n);
    var b = btn('More'); el.insertAdjacentElement('afterend', b);
    b.addEventListener('click', function () { open((title ? '<h3 class="msh__h">' + title + '</h3>' : '') + '<div class="msh__txt">' + el.innerHTML + '</div>', theme); });
    return b;
  }
  // move whole blocks into the sheet; a button where they were opens them
  function parkAs(nodes, label, where, theme, cls) {
    nodes = nodes.filter(Boolean); if (!nodes.length) return null;
    var b = btn(label, cls || 'mmore--pill'); where = where || nodes[0]; if (where.nodeType !== 1) where = where.parentNode; where.insertAdjacentElement('beforebegin', b);
    nodes.forEach(function (n) { park.appendChild(n); });
    b.addEventListener('click', function () { open(nodes, theme); });
    return b;
  }
  function screen(el, cls) { if (el) el.classList.add('m1', cls || 'm1x'); return el; }

  /* ---------- 1 hero + 2 passport ---------- */
  screen($('.hero__frame'), 'm1-hero'); screen($('.hero__after'), 'm1-pp');

  /* ---------- 3 why ---------- */
  screen($('.why__pin'), 'm1-why');
  var whyAfter = $('.why__after'); if (whyAfter) whyAfter.classList.add('m-hide'); // same line and button as .why__cta, which now shows in the screen

  /* ---------- 4 destinations ---------- */
  screen($('#destinations .dx__pin'), 'm1-dx');

  /* ---------- 5 finder ---------- */
  var fin = screen($('#finder'), 'm1-fin');
  if (fin) {
    clamp($('.finder__head p', fin), 2, 'Top universities in the USA');
    var mapw = $('.finder__mapwrap', fin), panel = $('.finder__panel', fin);
    if (mapw && panel) { var fields = $('.fields', panel), mb = parkAs([fields, mapw], '<svg class="ico"><use href="#i-pin"/></svg> Fields &amp; map', $('.finder__status', panel), 'light', 'mmore--chip'); if (mb) $('.finder__filters', panel).appendChild(mb); }
    var cb = $('.cb', fin); if (cb) { clamp($('.cb__txt p', cb), 1, $('.cb__txt h3', cb).textContent); }
  }

  /* ---------- 6 services ---------- */
  var svc = screen($('#services'), 'm1-svc');
  if (svc) {
    clamp($('.svc__head p', svc), 2, 'Nine services. One route to your US campus.', 'dark');
    $$('.xp__p', svc).forEach(function (p) { var name = $('.xp__name', p); clamp($('.xp__copy', p), 3, name ? name.textContent : '', 'dark'); });
  }

  /* ---------- 7 funding: scholarships screen, loans screen, earn screen ---------- */
  var fh = $('.fund__hero'), sch = $('#scholarships');
  if (fh && sch) { var w = document.createElement('div'); w.className = 'm1 m1-sch'; fh.parentNode.insertBefore(w, fh); w.appendChild(fh); w.appendChild(sch);
    clamp($('.fund__intro > p', sch), 2, 'Unlock your potential with scholarships & grants');
    $$('.fund__list li', sch).forEach(function (li) { clamp($('p', li), 2, $('h4', li).textContent); }); }
  var loans = screen($('.loans'), 'm1-loans');
  var earn = screen($('.earn'), 'm1-earn');
  if (earn) {
    var calc = $('.calc', earn), note = $('.calc__note', earn);
    var rules = parkAs([$('.earn__intro p', earn), $('.earn__more', earn)], 'Read the F-1 work rules', null, 'light', 'mmore--chip');
    if (rules) $('.earn__intro', earn).appendChild(rules);
    if (note) clamp(note, 1, 'About this estimate');
    var ecb = earn.parentNode && $('#funding > .wrap > .cb'); if (ecb) { earn.appendChild(ecb.parentNode); clamp($('.cb__txt p', ecb), 1, $('.cb__txt h3', ecb).textContent); }
  }

  /* ---------- 9 visa ---------- */
  var visa = screen($('#visa'), 'm1-visa');
  if (visa) { clamp($('.visa__head p', visa), 2, 'The F-1 visa, step by step'); clamp($('.visa__note', visa), 1, 'About this information'); }

  /* ---------- 10 STEM OPT ---------- */
  var opt = screen($('#stem-opt'), 'm1-opt');
  if (opt) {
    clamp($('.opt__lede', opt), 2, 'Up to 3 years. More room to grow.', 'dark');
    // highlights: each opens its details in the sheet instead of inline
    $$('[data-hl]', opt).forEach(function (h) {
      var b = $('.opt__hl-btn', h), pop = $('.opt__pop', h);
      b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); h.classList.remove('is-open');
        open('<p class="msh__k">Highlight</p><h3 class="msh__h">' + $('.opt__hl-t', h).textContent + '</h3><p class="msh__lead">' + $('.opt__hl-p', h).textContent + '</p><div class="msh__txt">' + pop.innerHTML + '</div>', 'dark'); }, true);
    });
    var fine = $('.opt__fine', opt), octa = $('.optcta', opt), bar = document.createElement('div'); bar.className = 'm1-opt__foot';
    opt.querySelector('.wrap').appendChild(bar);
    var eb = parkAs([fine, octa], 'Eligibility', bar, 'dark', 'mmore--pill'); if (eb) bar.appendChild(eb);
    var ex = document.createElement('a'); ex.className = 'btn btn--primary'; ex.href = '#evaluate-usa'; ex.innerHTML = '<span>Explore STEM</span><svg class="ico"><use href="#i-arrow"/></svg>'; bar.appendChild(ex);
  }

  /* ---------- 11 reviews ---------- */
  screen($('#reviews'), 'm1-rev');

  /* ---------- 12 at a glance: one row open at a time ---------- */
  var gl = screen($('#usa-at-a-glance'), 'm1-gl');
  if (gl) {
    clamp($('.glance__note', gl), 2, 'Study in the USA at a glance');
    var rows = $$('.glance__table tr', gl);
    rows.forEach(function (tr, i) { tr.classList.toggle('is-open', i === 0); tr.tabIndex = 0; tr.setAttribute('role', 'button'); tr.setAttribute('aria-expanded', String(i === 0));
      var go = function () { rows.forEach(function (r) { var on = r === tr; r.classList.toggle('is-open', on); r.setAttribute('aria-expanded', String(on)); }); };
      tr.addEventListener('click', go); tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  }

  /* ---------- 13 ask: the chat fills the screen; quick answers open in the sheet ---------- */
  var ask = screen($('#faq'), 'm1-ask');
  if (ask) {
    var quick = $('.quick', ask), frame = $('.ask__frame', ask);
    var tops = $('.ask__topics', ask); if (quick && tops) { var qb = parkAs([quick], 'Quick answers <small>8</small>', null, 'light', 'mmore--chip'); if (qb) { var li = document.createElement('li'); li.appendChild(qb); tops.insertBefore(li, tops.firstChild); } }
  }

  /* ---------- 14 evaluate ---------- */
  var fin2 = screen($('#evaluate-usa'), 'm1-eval');
  if (fin2) { var info = $('.final__info', fin2); if (info) { var ib = parkAs([info], '<svg class="ico"><use href="#i-phone"/></svg> Call · Email · Offices', info, 'light', 'mmore--pill'); if (ib) $('.final__copy', fin2).appendChild(ib); } }

  /* ---------- 15 footer: brand on top, Explore | Destinations | Talk to us as tabs ---------- */
  var ft = screen($('footer.foot'), 'm1-foot');
  if (ft) {
    var cols = $$('.tcf-col', ft), grid = $('.tcf-grid', ft);
    if (cols.length && grid) {
      var tb = document.createElement('div'); tb.className = 'mtabs'; tb.setAttribute('role', 'tablist');
      cols.forEach(function (c, i) { var h = $('.tcf-h', c), b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = h ? h.textContent.trim() : 'Tab'; b.setAttribute('aria-selected', String(i === 0)); tb.appendChild(b); c.classList.toggle('is-on', i === 0);
        b.addEventListener('click', function () { cols.forEach(function (x, k) { x.classList.toggle('is-on', k === i); }); $$('button', tb).forEach(function (x, k) { x.setAttribute('aria-selected', String(k === i)); }); }); });
      grid.insertBefore(tb, cols[0]);
    }
    var band = $('.foot__band', ft), cred = band && $('.wrap:not(.foot__base)', band);
    if (cred && cred.textContent.trim()) { var cbn = parkAs([cred], 'Photo credits', $('.foot__base', band), 'light', 'mmore--link'); if (cbn) $('.foot__base', band).appendChild(cbn); }
  }

  /* keep a section's own height exact when the phone's address bar shows or hides */
  var rf = function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); }; setTimeout(rf, 600); setTimeout(rf, 1800); window.addEventListener('load', function () { setTimeout(rf, 200); });
})();
