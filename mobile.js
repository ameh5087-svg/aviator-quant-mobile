/* Mobile bootstrap: layout mode, quick-add placement, service worker. Loaded before first paint. */
(function () {
  'use strict';
  var root = document.documentElement;
  var query = window.matchMedia('(max-width: 820px), (pointer: coarse) and (max-height: 520px)');
  var landscape = window.matchMedia('(orientation: landscape)');

  function placeQuickAdd(mobile) {
    var form = document.getElementById('quickAddForm');
    var bar = document.getElementById('addbar');
    var header = document.querySelector('.topbar');
    var pill = document.getElementById('capturePill');
    if (!form || !bar || !header) return;
    if (mobile) { if (form.parentNode !== bar) bar.appendChild(form); }
    else if (form.parentNode !== header) header.insertBefore(form, pill ? pill.previousElementSibling : null);
  }
  function apply() {
    var mobile = query.matches;
    root.classList.toggle('mobile', mobile);
    root.classList.toggle('land', mobile && landscape.matches);
    if (document.readyState !== 'loading') placeQuickAdd(mobile);
    window.dispatchEvent(new Event('aviator-layout'));
  }
  function onChange() { apply(); }
  if (query.addEventListener) { query.addEventListener('change', onChange); landscape.addEventListener('change', onChange); }
  root.classList.toggle('mobile', query.matches);
  root.classList.toggle('land', query.matches && landscape.matches);
  document.addEventListener('DOMContentLoaded', function () { placeQuickAdd(query.matches); });

  var native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (!native && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('service-worker.js').catch(function () {}); });
  }
}());
