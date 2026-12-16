/*
 * tenderin.online - pembungkus iframe untuk Web App Google Apps Script.
 * - Menampilkan aplikasi layar penuh di domain sendiri.
 * - Meneruskan menu dari alamat (#peserta, /peserta, ?p=peserta) ke aplikasi.
 * - Menyamakan alamat di browser dengan menu yang sedang dibuka di aplikasi.
 */
(function () {
  'use strict';
  var C = window.TENDERIN_CONFIG || {};
  var EXEC = String(C.EXEC_URL || '').trim();
  var frame = document.getElementById('app');
  var loader = document.getElementById('loader');
  var VIEW_RE = /^(beranda|katalog|alur|daftar|masuk|peserta|admin|lot-[\w-]{1,40})$/;
  var extra = (C.EXTRA_ORIGINS || []).map(String);

  // Folder dasar situs: "/" untuk domain sendiri, "/nama-repo/" untuk username.github.io/nama-repo/.
  var path = location.pathname, last = path.split('/').pop();
  var base = (VIEW_RE.test(last) || /\.html?$/.test(last)) ? path.slice(0, path.length - last.length) : path.replace(/[^/]*$/, '');

  function viewFromUrl() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (VIEW_RE.test(h)) return h;
    if (VIEW_RE.test(last)) return last;                         // tenderin.online/peserta (lewat 404.html)
    var m = /[?&]p=([\w-]+)/.exec(location.search);
    return m && VIEW_RE.test(m[1]) ? m[1] : '';
  }
  function setUrl(v) {
    var want = base + (v && v !== 'beranda' ? '#' + v : '');
    if (location.pathname + location.hash !== want) history.replaceState(null, '', want + '');
  }
  function hideLoader() { if (loader) loader.classList.add('done'); }
  function showSetup(msg) {
    hideLoader(); frame.style.display = 'none';
    var d = document.getElementById('setup'); d.style.display = 'block'; d.querySelector('p').textContent = msg;
  }

  var realExec = /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+\/|macros\/)s\/[\w-]{30,}\/exec$/.test(EXEC) && !/GANTI/i.test(EXEC);
  if (!realExec && extra.indexOf(EXEC.replace(/\/[^/]*$/, '')) < 0 && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(EXEC)) {
    return showSetup('EXEC_URL di config.js belum diisi dengan benar. Isi dengan Web App URL Apps Script yang berakhiran /exec.');
  }

  var current = viewFromUrl() || 'beranda', acked = false;
  if (current !== 'beranda' || last) setUrl(current);         // rapikan /peserta -> /#peserta
  frame.src = EXEC + (current !== 'beranda' ? (EXEC.indexOf('?') < 0 ? '?' : '&') + 'p=' + encodeURIComponent(current) : '');
  frame.addEventListener('load', function () { setTimeout(hideLoader, 600); });
  setTimeout(hideLoader, 12000);

  function originOk(o) {
    return /^https:\/\/[\w-]+\.script\.googleusercontent\.com$/.test(o) || /^https:\/\/script\.google\.com$/.test(o) || extra.indexOf(o) >= 0;
  }
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!originOk(e.origin) || !d || d.tenderin !== 1) return;
    if (d.type === 'ready') hideLoader();
    if (d.type === 'ack') acked = true;
    if (d.type === 'nav' && typeof d.view === 'string' && VIEW_RE.test(d.view)) { current = d.view; setUrl(d.view); hideLoader(); }
  });

  // Kirim pesan ke semua frame di dalam iframe (aplikasi Apps Script berada beberapa lapis di dalamnya).
  function broadcast(w, msg, depth) {
    try { w.postMessage(msg, '*'); } catch (x) {}
    if (depth > 3) return;
    try { for (var i = 0; i < w.frames.length; i++) broadcast(w.frames[i], msg, depth + 1); } catch (x) {}
  }
  // Alamat diubah manual / link #menu di halaman yang sama: pindahkan aplikasi tanpa memuat ulang.
  window.addEventListener('hashchange', function () {
    var v = decodeURIComponent(location.hash.slice(1)) || 'beranda';
    if (!VIEW_RE.test(v) || v === current) return;
    current = v; acked = false;
    broadcast(frame.contentWindow, { tenderin: 1, type: 'go', view: v }, 0);
    setTimeout(function () { if (!acked) frame.src = EXEC + '?p=' + encodeURIComponent(v); }, 1500);   // versi aplikasi lama: muat ulang
  });
})();
