/* Language switch (English / Korean). Pages are written in English; Korean text lives in js/ko.js and is swapped in
   before main.js and MathJax run. Order of choice: ?lang=ko or ?lang=en in the address, then the saved choice, then English. */
(function () {
  var KEY = 'lang', root = document.documentElement, q = /[?&]lang=(ko|en)\b/.exec(location.search), lang = q && q[1];
  try { if (lang) localStorage.setItem(KEY, lang); else lang = localStorage.getItem(KEY); } catch (e) {}
  var ko = lang === 'ko';
  /* reuse this file's ?v=... for ko.js, so browsers never pair a new page with an old translation file */
  var me = document.currentScript, ver = me && me.src.indexOf('?') > 0 ? me.src.slice(me.src.indexOf('?')) : '';
  if (ko) {
    root.lang = 'ko';
    root.style.visibility = 'hidden'; /* avoid a flash of English; apply() shows the page, the timer is a fallback */
    setTimeout(function () { root.style.visibility = ''; }, 3000);
    document.write('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600&display=swap"><script src="js/ko.js' + ver + '"><\/script>');
  }
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

  function translate() {
    var T = window.KO_TEXT; if (!T) return;
    var has = function (k) { return Object.prototype.hasOwnProperty.call(T, k); };
    (function walk(el) {
      Array.prototype.slice.call(el.children).forEach(function (c) {
        if (/^(SCRIPT|STYLE|svg|CANVAS)$/i.test(c.tagName) || c.classList.contains('lang') || c.classList.contains('cite')) return;
        var k = norm(c.innerHTML);
        if (has(k)) c.innerHTML = T[k]; else walk(c);
      });
    })(document.body);
    ['alt', 'aria-label', 'data-text'].forEach(function (a) {
      document.querySelectorAll('[' + a + ']').forEach(function (e) { var k = norm(e.getAttribute(a)); if (has(k)) e.setAttribute(a, T[k]); });
    });
    document.querySelectorAll('[data-href-ko]').forEach(function (e) { e.href = e.getAttribute('data-href-ko'); });
    if (has(document.title)) document.title = T[document.title];
    var d = document.querySelector('meta[name="description"]'); if (d && has(d.content)) d.content = T[d.content];
  }

  window.applyLang = function () {
    try { if (ko) translate(); } finally { root.style.visibility = ''; }
    var b = document.querySelector('.lang'); if (!b) return;
    if (ko) { b.textContent = 'English'; b.lang = 'en'; b.hreflang = 'en'; b.setAttribute('href', '?lang=en'); }
    b.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var next = ko ? 'en' : 'ko', p = new URLSearchParams(location.search); p.set('lang', next);
      try { localStorage.setItem(KEY, next); p.delete('lang'); } catch (err) {}
      var s = p.toString(), url = location.pathname + (s ? '?' + s : '');
      try { sessionStorage.setItem('langY', String(window.scrollY / Math.max(1, root.scrollHeight))); } catch (err) {}
      if (url === location.pathname + location.search) location.reload(); else location.replace(url);
    });
    /* keep the reading position across the switch */
    window.addEventListener('load', function () {
      var y = null; try { y = sessionStorage.getItem('langY'); sessionStorage.removeItem('langY'); } catch (err) {}
      if (y !== null) window.scrollTo({ top: y * root.scrollHeight, behavior: 'instant' });
    });
  };
})();
