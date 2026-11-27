/* Eden website: the holiday gift card pop-up. Shows a moment after a visitor arrives,
 * every time the home page is opened, through December 31, 2026.
 * Never on the in-restaurant iPad menu, the catering, Supper Club or privacy pages, or over the
 * "Join our list" box. "Give the gift of Eden" opens Eden's gift card page on Square. */
(function () {
  'use strict';
  var box = document.getElementById('giftPop'); if (!box) return;
  var LAST_DAY = new Date(2026, 11, 31, 23, 59, 59), KEY = 'eden-gift-pop', QUIET_MS = 30 * 86400000, DELAY = 1800;
  var go = document.getElementById('gpGo'), lastFocus = null;
  function get() { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } }
  function remember() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
  function wrongPage() {
    var b = document.body.classList, h = location.hash;
    return b.contains('on-ipad') || b.contains('on-cater') || b.contains('on-supper') || b.contains('on-privacy') || /^#(ipad|exit-ipad|privacy)/.test(h);
  }
  function busy() { var jb = document.getElementById('joinBox'); return (jb && !jb.hidden) || document.querySelector('dialog[open]'); }
  if (new Date() > LAST_DAY || navigator.webdriver) return;
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {   // keep the keyboard inside the pop-up
      var f = box.querySelectorAll('a[href],button'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  function snow() {   // same falling snow as the Instagram post: soft flakes behind the words, a few big blurred ones in front
    var back = document.getElementById('gpSnow'); if (!back || back.childNodes.length) return;
    var card = box.querySelector('.gp-card'), front = back.cloneNode(false), small = window.innerWidth < 600;
    front.removeAttribute('id'); front.className = 'gp-snow front'; card.appendChild(front);
    function r(s) { var x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); }
    function fill(el, n, seed, minR, maxR, minDur, maxDur, blur, maxOp) {
      var html = '';
      for (var i = 0; i < n; i++) {
        var size = minR + r(seed + i * 1.3) * (maxR - minR), dur = minDur + r(seed + i * 2.7) * (maxDur - minDur), sway = 3 + r(seed + i * 4.1) * 4;
        html += '<div class="gp-flake" style="left:' + (r(seed + i * 3.1) * 100).toFixed(2) + '%;animation-duration:' + dur.toFixed(2) + 's;animation-delay:-' + (r(seed + i * 7.7) * dur).toFixed(2) + 's;opacity:' + (0.3 + r(seed + i * 8.8) * maxOp).toFixed(2) + (blur ? ';filter:blur(' + blur + 'px)' : '') + '">' +
          '<i style="width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) + 'px;--sway:' + ((r(seed + i * 5.5) > 0.5 ? 1 : -1) * (8 + r(seed + i * 6.6) * 22)).toFixed(0) + 'px;animation-duration:' + sway.toFixed(2) + 's;animation-delay:-' + (r(seed + i * 9.9) * sway).toFixed(2) + 's"></i></div>';
      }
      el.innerHTML = html;
    }
    fill(back, small ? 45 : 70, 11, 2.5, 7, 7, 13, 0, 0.6);
    fill(front, small ? 4 : 6, 71, 9, 15, 5, 8, 1.2, 0.3);
  }
  function open() {
    if (wrongPage() || busy()) return;
    remember(); lastFocus = document.activeElement; snow();
    box.hidden = false; document.documentElement.classList.add('gp-open');
    requestAnimationFrame(function () { box.classList.add('on'); box.querySelector('.gp-card').focus({ preventScroll: true }); });
    document.addEventListener('keydown', onKey, true);
  }
  function close() {
    remember(); box.classList.remove('on'); document.documentElement.classList.remove('gp-open');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(function () { box.hidden = true; }, 300);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  document.getElementById('gpClose').addEventListener('click', close);
  document.getElementById('gpLater').addEventListener('click', close);
  go.addEventListener('click', function () { setTimeout(close, 50); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  window.addEventListener('hashchange', function () { if (!box.hidden && wrongPage()) close(); });
  function arm() {   // fetch the kitchen photo first so the pop-up opens with it in place
    var img = new Image(); img.src = 'assets/images/gift-kitchen-fire' + (window.innerWidth <= 600 ? '-800' : '') + '.jpg';
    setTimeout(open, DELAY);
  }
  if (document.readyState === 'complete') arm(); else window.addEventListener('load', arm);
})();
