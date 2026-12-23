// Language. English is at / and Italian at /it/: an Italian browser that
// opens the English home goes to the Italian one, unless English was chosen.
// The other pages hold both languages and show one: the one in the address
// (#en or #it), otherwise the last one chosen, otherwise the browser's.
// Without this script the other pages show both, English first.
(function () {
  var root = document.documentElement;
  var KEY = 'chorefox-lang';

  // Never inside another site's page (clickjacking). GitHub Pages can't send
  // the X-Frame-Options header, so a framed page hides itself.
  if (window.top !== window.self) {
    root.style.visibility = 'hidden';
    try { window.top.location.replace(window.location.href); } catch (e) {}
    return;
  }

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function store(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  function browser() {
    var first = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    return String(first).toLowerCase().indexOf('it') === 0 ? 'it' : 'en';
  }

  // Choosing a language with a link remembers it.
  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a[data-lang]') : null;
    if (link) store(link.getAttribute('data-lang'));
  }, true);

  if (root.getAttribute('data-page') === 'home') {
    var choice = stored();
    if (root.lang === 'en' && (choice || browser()) === 'it') {
      location.replace(new URL('it/', location.href).href + location.hash);
    } else if (root.lang === 'it' && choice === 'en') {
      location.replace(new URL('../', location.href).href + location.hash);
    }
    return;
  }

  var englishTitle = document.title;

  function fromHash() {
    var lang = location.hash.slice(1);
    return lang === 'en' || lang === 'it' ? lang : null;
  }

  function show(lang) {
    root.classList.remove('show-en', 'show-it');
    root.classList.add('show-' + lang);
    root.lang = lang;
    document.title = (lang === 'it' && root.getAttribute('data-title-it')) || englishTitle;
    var homes = document.querySelectorAll('a[data-home]');
    for (var i = 0; i < homes.length; i++) {
      var link = homes[i];
      if (!link.hasAttribute('data-home-en')) link.setAttribute('data-home-en', link.getAttribute('href'));
      var en = link.getAttribute('data-home-en');
      link.setAttribute('href', lang === 'it' ? en + 'it/' : en);
    }
  }

  var chosen = fromHash();
  if (chosen) store(chosen);
  var lang = chosen || stored() || browser();
  show(lang);
  document.addEventListener('DOMContentLoaded', function () { show(lang); });

  window.addEventListener('hashchange', function () {
    var next = fromHash();
    if (!next) return;
    lang = next;
    store(next);
    show(next);
    window.scrollTo(0, 0);
  });
})();
