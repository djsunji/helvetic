/* Liquid Glass: echte Lichtbrechung an den Kanten.
   Für jede Glasfläche wird eine Verschiebungskarte in ihrer Grösse und Rundung berechnet
   und als SVG-Filter in backdrop-filter eingesetzt (Chrome und Edge). Andere Browser zeigen
   dasselbe Glas ohne Brechung, nur mit Unschärfe (siehe styles.css, Abschnitt Glas). */
(function () {
  var SEL = '.tnav, .valc, .cb, .pills3 button, .next3, .c3, .box3, .card, .cc, .se3, .tabbar, .rolesw, .pop, .sres, .menu5, .toast, .seg, .btn.s, .bandin .btn, .lg-form, .sbar .search input, .walk3 .go, .avb';
  var NS = 'http://www.w3.org/2000/svg', svg = null, cache = {}, n = 0, pend = false;
  var ua = navigator.userAgent, ok = /Chrome\/\d+/.test(ua) && !/Firefox|FxiOS/.test(ua) && typeof ResizeObserver !== 'undefined';
  document.documentElement.classList.add(ok ? 'lg-on' : 'lg-off');
  function host() {
    if (svg) return svg;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    document.body.appendChild(svg); return svg;
  }
  /* Karte: Rot = Verschiebung x, Grün = Verschiebung y, 128 = keine. Nur im Randbereich (bz Pixel) gebogen,
     am Rand am stärksten, zur Mitte hin flach wie die Kante einer dicken Glasscheibe. */
  function mapUrl(w, h, r, bz) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for (var k = 0; k < d.length; k += 4) { d[k] = 128; d[k + 1] = 128; d[k + 2] = 128; d[k + 3] = 255; }
    r = Math.min(r, w / 2, h / 2);
    for (var j = 0; j < h; j++) {
      var py = j + .5, nearY = py < bz + r || py > h - bz - r;
      for (var i = 0; i < w; i++) {
        var px = i + .5;
        if (!nearY && px > bz + r && px < w - bz - r) { i = Math.floor(w - bz - r) - 1; continue; }
        var qx = Math.max(r - px, 0, px - (w - r)), qy = Math.max(r - py, 0, py - (h - r)), dist, nx, ny;
        if (qx > 0 && qy > 0) {
          var L = Math.sqrt(qx * qx + qy * qy); dist = r - L;
          nx = (px < w / 2 ? 1 : -1) * qx / L; ny = (py < h / 2 ? 1 : -1) * qy / L;
        } else {
          var dl = px, dr = w - px, dt = py, db = h - py, m = Math.min(dl, dr, dt, db); dist = m;
          nx = m === dl ? 1 : m === dr ? -1 : 0; ny = nx ? 0 : (m === dt ? 1 : -1);
        }
        var t = dist / bz; if (t <= 0 || t >= 1) continue;
        var mag = Math.pow(1 - t, 2.4), o = 4 * (j * w + i);
        d[o] = 128 + Math.round(nx * mag * 127); d[o + 1] = 128 + Math.round(ny * mag * 127);
      }
    }
    x.putImageData(im, 0, 0); return c.toDataURL('image/png');
  }
  function filterFor(w, h, r, bz, sc) {
    var key = w + 'x' + h + 'x' + r + 'x' + bz + 'x' + sc;
    if (cache[key]) return cache[key];
    var id = 'lgf' + (++n), f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id); f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', w); f.setAttribute('height', h);
    f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = '<feImage href="' + mapUrl(w, h, r, bz) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="m"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="m" scale="' + sc + '" xChannelSelector="R" yChannelSelector="G"/>';
    host().appendChild(f); cache[key] = id; return id;
  }
  var ro = ok ? new ResizeObserver(function (es) { es.forEach(function (e) { apply(e.target); }); }) : null;
  function apply(el) {
    if (!el.isConnected) return;
    var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (w < 8 || h < 8 || w * h > 3000000) return;
    var r = Math.round(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0), small = h < 80;
    var bz = Math.round(Math.min(small ? 16 : 26, h / 2, w / 2)), sc = small ? 46 : 60;
    var blur = small ? 2 : 16, id = filterFor(w, h, r, bz, sc);
    el.style.backdropFilter = el.style.webkitBackdropFilter = 'url(#' + id + ') blur(' + blur + 'px) saturate(1.7) brightness(1.06)';
  }
  function scan() {
    pend = false;
    document.querySelectorAll(SEL).forEach(function (el) {
      if (el.__lg) return;
      var p = el.parentElement && el.parentElement.closest(SEL);
      el.__lg = 1;
      if (p) { el.classList.add('lgx-in'); return; } // Glas auf Glas: nur getönt, ohne eigene Brechung
      el.classList.add('lgx'); ro.observe(el); apply(el);
    });
  }
  function later() { if (!pend) { pend = true; requestAnimationFrame(scan); } }
  window.liquidGlass = { ok: ok, scan: function () { if (ok) scan(); } };
  if (!ok) return;
  function start() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
