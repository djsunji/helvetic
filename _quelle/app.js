(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function fmt(d) { return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }
function days(d) { return Math.round((d - TODAY) / 864e5); }
function nowStr() { var n = new Date(); return fmt(TODAY) + ' ' + pad(n.getHours()) + ':' + pad(n.getMinutes()); }
function tm(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + pad(s % 60); }
function C(id) { return COURSES.filter(function (c) { return c.id === id; })[0]; }
function M(id) { return MANUALS.filter(function (m) { return m.id === id; })[0]; }
function greet() { var h = new Date().getHours(); return h < 11 ? 'Guten Morgen' : h < 18 ? 'Guten Tag' : 'Guten Abend'; }
function ease(x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
var seed = 11;
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

/* ---------- Zustand ---------- */
var S = {
  route: 'home', course: 'winter',
  p: { step: 0, done: [false, false, false, false, false], t: 0, max: 0, playing: false, rate: 1, cc: true, slide: 0, seen: { 0: true }, notes: false, found: {}, read: false, ans: {}, sub: false, score: 0 },
  trTab: 'open', cat: { g: 'Alle', t: 'Alle', q: '' },
  man: { id: 'oma', sec: '8.2.4', diff: false, q: '', scroll: false },
  vis: { tab: 'flow', node: 'd', auto: null, wk: 1, ok: {}, winter: true },
  adm: { sel: {}, course: 'winter', ed: {}, uploads: [] },
  notifSeen: false,
  fb: { stars: 0, sent: {} }, qa: { open: false, mine: {}, done: {} },
  role: 'pilot', lead: { reminded: false },
  authed: (function () { try { return sessionStorage.getItem('ca-auth') === '1'; } catch (x) { return false; } })(),
  sync: '06:00',
  log: [
    { tm: '20.11.2026 18:22', t: 'Datenschutz und Informationssicherheit abgeschlossen', s: 'Test 9 von 10 · gültig bis 30.11.2027', i: 'award' },
    { tm: '03.11.2026 19:40', t: 'OM-C Revision 22 bestätigt', s: 'Lesebestätigung', i: 'book' },
    { tm: '14.10.2026 16:05', t: 'Technical Refresher E-Jet abgeschlossen', s: 'Test 18 von 20 · gültig bis 31.10.2027', i: 'award' },
    { tm: '02.10.2026 08:15', t: 'GOM Revision 5 bestätigt', s: 'Lesebestätigung', i: 'book' },
    { tm: '10.09.2026 09:05', t: 'Upset Prevention & Recovery abgeschlossen', s: 'Test 12 von 12 · gültig bis 30.09.2027', i: 'award' },
    { tm: '18.08.2026 07:12', t: 'OM-B Revision 9 bestätigt', s: 'Lesebestätigung', i: 'book' },
    { tm: '02.06.2026 21:30', t: 'Fatigue Management abgeschlossen', s: 'Test 8 von 8 · gültig bis 30.06.2027', i: 'award' }
  ]
};
function addLog(t, s, i) { S.log.unshift({ tm: nowStr(), t: t, s: s, i: i }); }
function toast(m, i) {
  var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = ic(i || 'check') + '<span></span>'; t.lastChild.textContent = m;
  $('#toasts').appendChild(t); setTimeout(function () { t.remove(); }, 3400);
}

/* ---------- Status ---------- */
function openC() { return COURSES.filter(function (c) { return c.mine && c.due && !c.until; }).sort(function (a, b) { return a.due - b.due; }); }
function doneC() { return COURSES.filter(function (c) { return c.mine && c.until; }).sort(function (a, b) { return a.until - b.until; }); }
function st(c) {
  if (c.until) { var u = days(c.until); return u <= 90 ? ['c-amb', 'Läuft ab in ' + u + ' Tagen'] : ['c-grn', 'Gültig bis ' + fmt(c.until)]; }
  if (!c.due) return ['c-gr', c.type];
  var n = days(c.due);
  if (n < 0) return ['c-red', 'Überfällig seit ' + (-n) + ' Tagen'];
  if (n <= 30) return ['c-red', 'Fällig in ' + n + ' Tagen'];
  if (n <= 90) return ['c-amb', 'Fällig in ' + n + ' Tagen'];
  return ['c-gr', 'Fällig am ' + fmt(c.due)];
}
function chip(c) { var s = st(c); return '<span class="chip ' + s[0] + '">' + s[1] + '</span>'; }
function pDone() { return S.p.done.filter(Boolean).length; }
function cProg(c) { return c.id === 'winter' ? Math.round(pDone() / 5 * 100) : (c.prog || 0); }

/* ---------- Bausteine ---------- */
function cv(c, extra, par) { var ph = photo('c-' + c.id); return '<div class="cv' + (ph ? ' phc' : '') + '">' + (ph ? '<img src="' + ph + '" alt=""><i class="phg" aria-hidden="true"></i>' : cover(c.motif, c.c, par)) + (extra || '') + '</div>'; }
function card(c) {
  var fm = '<span class="fm">' + c.fmt.map(function (f) { return ic(FMT_IC[f]); }).join('') + '</span>';
  var tag = '<span class="tag">' + c.type + '</span>' + (c.isNew ? '<span class="tag new">Neu</span>' : '');
  var right = (c.mine || c.due || c.until) ? chip(c) : '<span class="chip n c-gr">' + c.groups.join(', ') + '</span>';
  return '<button class="cc" data-course="' + c.id + '">' + cv(c, tag + fm) + '<div class="ci"><h3>' + c.t + '</h3><p>' + c.sub + '</p><div class="ft"><span class="meta"><span>' + ic('clock') + c.dur + ' Min.</span></span>' + right + '</div></div></button>';
}
function row(c) {
  var p = cProg(c);
  return '<button class="row" data-course="' + c.id + '">' + cv(c) + '<div><h3>' + c.t + '</h3><div class="meta">' + chip(c) + '<span>' + ic('cal') + 'bis ' + fmt(c.due) + '</span><span>' + ic('clock') + c.dur + ' Min.</span><span>' + c.type + (c.every ? ' · alle ' + c.every : '') + '</span></div>' +
    (p ? '<div class="bar" style="max-width:260px;margin-top:10px"><i style="width:' + p + '%"></i></div>' : '') + '</div><span class="btn s sm">' + (p ? 'Weitermachen' : 'Öffnen') + '</span></button>';
}
function ring(pct) {
  var r = 34, L = 2 * Math.PI * r;
  return '<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="' + r + '" fill="none" stroke="rgb(255 255 255/.2)" stroke-width="8"/><circle cx="42" cy="42" r="' + r + '" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (L * pct / 100).toFixed(1) + ' ' + L.toFixed(1) + '" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" fill="#fff" font-size="16" font-weight="800" font-family="Plus Jakarta Sans,sans-serif">' + pct + '%</text></svg>';
}

/* ---------- Marke (brand.js): neutral leer, die interne Version setzt Logo und Fotos ---------- */
var PH_ALIAS = { 'c-tech': 'walk', 'c-diff': 'rumpf', bg: 'login' };
function photo(k) { var P = window.BRAND && BRAND.photos; return (P && (P[k] || (PH_ALIAS[k] && P[PH_ALIAS[k]]))) || null; }
/* Icon: Seitenleitwerk. Neutral mit weissen Streifen; die interne Version bringt icon.svg (mit Schweizerkreuz) und icon-32/-180.png mit */
var FIN_D = 'M13 55 L35 9.5 Q35.6 8.5 36.8 8.5 L49.6 8.5 Q51.3 8.5 51 10.2 L44.6 55 Z', MK_N = 0;
function markSvg(sz) {
  var n = 'mk' + (++MK_N);
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="' + n + 'g" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#EE2647"/><stop offset="1" stop-color="#C8022B"/></linearGradient><clipPath id="' + n + 'c"><path d="' + FIN_D + '"/></clipPath></defs><path d="' + FIN_D + '" fill="url(#' + n + 'g)"/><g clip-path="url(#' + n + 'c)"><path d="M8 50 L60 21 L60 26.5 L8 55.5 Z" fill="#fff"/><path d="M8 41.5 L60 12.5 L60 15.8 L8 44.8 Z" fill="#fff" opacity=".6"/></g></svg>';
}
function brandMark(sz) {
  if (window.BRAND && BRAND.logo) return '<img src="' + BRAND.logo + '" alt="">';
  if (photo('icon')) return '<img src="' + photo('icon') + '" alt="" width="' + sz + '" height="' + sz + '">';
  return markSvg(sz);
}
function setFav(id, u) { var l = document.getElementById(id); if (l && u) l.href = u; }
var BG_ROUTE = { home: 'login', trainings: 'heck', catalog: 'walk', records: 'rumpf', course: 'nose', player: 'nose' };
function pageBg() {
  var k = BG_ROUTE[S.route] || 'login', u = photo(k) || photo('bg');
  if (u) document.documentElement.style.setProperty('--page-photo', 'url("' + u + '")');
}
function brandApply() {
  if (photo('band')) { document.documentElement.classList.add('bph'); document.documentElement.style.setProperty('--band-img', 'url("' + photo('band') + '")'); }
  if (photo('bg')) document.documentElement.style.setProperty('--page-photo', 'url("' + photo('bg') + '")');
  if (photo('icon') && !(window.BRAND && BRAND.logo)) {
    document.querySelectorAll('.lm').forEach(function (l) { l.innerHTML = brandMark(24); });
    setFav('fav-svg', photo('icon')); setFav('fav-png', photo('icon-32')); setFav('fav-apple', photo('icon-180'));
  }
  if (!(window.BRAND && BRAND.logo)) return;
  document.querySelectorAll('.lm').forEach(function (l) { l.classList.add('wide'); l.innerHTML = brandMark(21); });
}

/* ---------- Ansichten ---------- */
var STEP_S = { video: 'Video', slides: 'Folien', exercise: 'Übung', manual: 'Manual', test: 'Test' };
var VAL_S = { sep: 'SEP', fat: 'Fatigue', upset: 'UPRT', gdpr: 'Datenschutz', tech: 'Tech Refresher', 'Medical Class 1': 'Medical', 'LPC/OPC Simulator': 'LPC/OPC', 'Line Check Kabine': 'Line Check', 'Medizinische Tauglichkeit': 'Medical' };
function dmy(str) { var p = str.split('.'); return new Date(+p[2], +p[1] - 1, +p[0]); }
function ringSvg(p) {
  var L = 2 * Math.PI * 15.5;
  return '<svg viewBox="0 0 36 36" aria-hidden="true"><defs><linearGradient id="rg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EA1C40"/><stop offset="1" stop-color="#C10226"/></linearGradient></defs><circle cx="18" cy="18" r="15.5" fill="none" stroke="#f1f1f4" stroke-width="4"/><circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#rg3)" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (L * p / 100).toFixed(1) + ' ' + L.toFixed(1) + '"/></svg><b>' + p + '%</b>';
}
function homeLead() {
  var w = C('winter'), own = openC();
  var nq = QOPEN.filter(function (q, i) { return !S.qa.done[i]; }).length, od7 = OVERDUE.filter(function (o) { return o.d > 7; }).length;
  var tot = 0, dn = 0; WINTER_ST.forEach(function (x) { tot += x.n; dn += x.d; });
  var pct = Math.round(dn / tot * 100), rest = tot - dn, wd = days(D(2026, 12, 20));
  var dateStr = TODAY.toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });
  var head = '<div class="ph hh"><div><p class="hd">' + dateStr + '</p><h1>Hallo ' + ME.name + ', ' + OVERDUE.length + ' Personen sind überfällig.</h1><div class="pills3">' +
    '<button data-go="compliance">' + ic('chart') + '93 % der Pflichttrainings gültig</button>' +
    '<button data-go="content">' + ic('mail') + nq + (nq === 1 ? ' Frage offen' : ' Fragen offen') + '</button>' +
    '<button data-go="trainings">' + ic('cap') + own.length + ' eigene Trainings offen</button></div></div></div>';
  var nx = '<article class="next3"><div class="img">' + cv(w) + '<span class="chip3">' + ic('clock') + 'Noch ' + wd + ' Tage</span></div>' +
    '<div class="txt"><span class="k3">Im Blick · fällig am 20. Dezember</span><h2>' + w.t + '</h2>' +
    '<div class="prog3"><div class="ring3">' + ringSvg(pct) + '</div><div><b>' + dn + ' von ' + tot + ' Personen fertig</b><p class="mute">' + rest + ' noch offen, Erinnerungen laufen automatisch</p></div></div>' +
    '<div class="steps3">' + WINTER_ST.map(function (x) { return '<span>' + x.g + ' ' + x.d + ' von ' + x.n + '</span>'; }).join('') + '</div>' +
    '<div class="acts3">' + (S.lead.reminded ? '<button class="btn p lg wide" disabled>' + ic('check') + ' Erinnerung gesendet</button>' : '<button class="btn p lg wide" id="leadrem">' + ic('mail') + ' Erinnerung an ' + rest + ' senden</button>') +
    '<button class="btn s lg" data-go="compliance">Compliance</button></div></div></article>';
  var todo = [
    { i: 'alert', t: OVERDUE.length + ' Personen überfällig', m: od7 + ' davon seit mehr als 7 Tagen', ch: 'Heute', r: true, a: 'data-go="compliance"' },
    { i: 'mail', t: nq + (nq === 1 ? ' offene Frage' : ' offene Fragen'), m: 'an die Training-Abteilung', ch: nq ? 'Neu' : 'Erledigt', r: nq > 0, a: 'data-go="content"' },
    { i: 'star', t: 'Dangerous Goods: ' + FEEDBACK.dg.avg.toFixed(1).replace('.', ',') + ' Sterne', m: 'Kommentare zu den Folien', ch: 'Prüfen', r: false, a: 'data-go="content" data-ed="dg"' },
    { i: 'cap', t: 'CRM Refresher 2027', m: 'startet am 01.01. für 242 Personen', ch: 'Neu', r: false, a: 'data-go="content" data-ed="crm"' }
  ];
  var cards = todo.map(function (x) { return '<button class="c3" ' + x.a + '><span class="ico">' + ic(x.i) + '</span><b>' + x.t + '</b><span class="m"><span>' + x.m + '</span><span class="chip3' + (x.r ? ' r' : '') + '">' + x.ch + '</span></span></button>'; }).join('');
  var grp = GROUPS.map(function (g) { var v = HEAT[g.n].filter(function (x) { return x !== null; }); return { n: g.n, p: g.p, a: Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) }; });
  var gbox = '<div class="box3"><div class="sh3"><h3>Erfüllung nach Gruppe</h3><button class="lnk3" data-go="compliance">Details</button></div><div class="gb3">' + grp.map(function (g) {
    return '<div class="' + (g.a < 90 ? 'lo' : '') + '"><span><b>' + g.n + '</b><small>' + g.p + ' Pers.</small></span><span class="bar"><i style="width:' + g.a + '%"></i></span><em>' + g.a + ' %</em></div>';
  }).join('') + '</div></div>';
  var fbs = Object.keys(FEEDBACK).map(function (k) { return { c: C(k), f: FEEDBACK[k] }; }).sort(function (a, b) { return a.f.avg - b.f.avg; });
  var fbox = '<div class="box3"><div class="sh3"><h3>Bewertungen</h3><button class="lnk3" data-go="content">Inhalte</button></div><div class="fb3">' + fbs.map(function (x) {
    return '<button data-go="content" data-ed="' + x.c.id + '"><span><b>' + x.c.t + '</b><small>' + x.f.n + ' Bewertungen</small></span><span class="sc">' + stars(x.f.avg) + '<em>' + x.f.avg.toFixed(1).replace('.', ',') + '</em></span></button>';
  }).join('') + '</div></div>';
  var sbox = '<div class="box3"><div class="sh3"><h3>Präsenzkurse</h3><span class="small mute">Belegung</span></div><div class="st3">' + SEATS.map(function (x) {
    return '<div><span class="dd"><b>' + x.d.getDate() + '</b>' + MON_S[x.d.getMonth()] + '</span><span class="tx"><b>' + x.t + '</b><small>' + x.b + ' von ' + x.n + ' Plätzen belegt</small><span class="bar"><i style="width:' + Math.round(x.b / x.n * 100) + '%"></i></span></span></div>';
  }).join('') + '</div></div>';
  return head + nx +
    '<section class="sec3"><div class="sh3"><h3>Handlungsbedarf</h3><button class="lnk3" data-go="compliance">Zur Compliance</button></div><div class="cards3">' + cards + '</div></section>' +
    '<section class="sec3 lead3">' + gbox + fbox + sbox + '</section>' +
    '<section class="sec3"><div class="sh3"><h3>Neu im Katalog</h3><button class="lnk3" data-go="catalog">Zum Katalog</button></div><div class="hscroll">' + COURSES.filter(function (c) { return c.isNew; }).map(card).join('') + '</div></section>';
}
function home() {
  if (S.role === 'leitung') return homeLead();
  var open = openC(), w = C('winter');
  var feat = w.mine && !w.until ? w : open[0];
  var urgent = open.filter(function (c) { return days(c.due) <= 14; }).length;
  var vals = COURSES.filter(function (c) { return c.mine && c.until && c.until >= TODAY; }).map(function (c) { return { t: VAL_S[c.id] || c.t, d: c.until }; })
    .concat(EXTERNAL.filter(function (e) { return e.until >= TODAY; }).map(function (e) { return { t: VAL_S[e.t] || e.t, d: e.until }; }))
    .sort(function (a, b) { return a.d - b.d; });
  var dateStr = TODAY.toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });
  var say = urgent === 1 ? 'eine Sache ist diese Woche wichtig.' : urgent > 1 ? urgent + ' Dinge sind bald fällig.' : 'alles ist im grünen Bereich.';
  var head = '<div class="ph hh"><div><p class="hd">' + dateStr + '</p><h1>Hallo ' + ME.name + ', ' + say + '</h1><div class="pills3">' +
    '<button data-go="trainings">' + ic('cap') + open.length + ' Trainings offen</button>' +
    '<button data-go="records">' + ic('check') + vals.length + ' Nachweise gültig</button></div></div></div>';
  var nx = '';
  if (feat) {
    var isW = feat.id === 'winter', fp = cProg(feat), dn = days(feat.due), L = 2 * Math.PI * 15.5;
    var left = Math.max(5, Math.round(feat.dur * (100 - fp) / 100 / 5) * 5);
    var steps = isW ? '<div class="steps3">' + STEPS.map(function (x, k) { var d = S.p.done[k], c = !d && k === pDone(); return '<span class="' + (d ? 'd' : c ? 'c' : '') + '">' + (d ? ic('check') : '') + STEP_S[x.k] + '</span>'; }).join('') + '</div>' : '';
    nx = '<article class="next3"><div class="img">' + cv(feat) +
      '<span class="chip3">' + ic('clock') + (dn < 0 ? 'Überfällig' : dn === 1 ? 'Noch 1 Tag' : 'Noch ' + dn + ' Tage') + '</span></div>' +
      '<div class="txt"><span class="k3">Als Nächstes · fällig am ' + feat.due.toLocaleDateString('de-CH', { day: 'numeric', month: 'long' }) + '</span><h2>' + feat.t + '</h2>' +
      '<div class="prog3"><div class="ring3"><svg viewBox="0 0 36 36" aria-hidden="true"><defs><linearGradient id="rg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EA1C40"/><stop offset="1" stop-color="#C10226"/></linearGradient></defs><circle cx="18" cy="18" r="15.5" fill="none" stroke="#f1f1f4" stroke-width="4"/><circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#rg3)" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (L * fp / 100).toFixed(1) + ' ' + L.toFixed(1) + '"/></svg><b>' + fp + '%</b></div>' +
      '<div><b>' + (isW ? pDone() + ' von 5 Schritten' : fp + ' % erledigt') + '</b><p class="mute">Noch etwa ' + left + ' Minuten</p></div></div>' + steps +
      '<div class="acts3">' + (isW ? '<button class="btn p lg" data-play="winter">' : '<button class="btn p lg" data-course="' + feat.id + '">') + ic('play') + (fp ? ' Weitermachen' : ' Starten') + '</button><button class="btn s lg" data-course="' + feat.id + '">Details</button></div></div></article>';
  }
  var later = [];
  open.forEach(function (c) { if (c !== feat) later.push({ i: IC[c.motif] ? c.motif : 'cap', t: c.t, m: 'bis ' + fmt(c.due).slice(0, 6) + ' · ' + c.dur + ' Min.', n: days(c.due), a: 'data-course="' + c.id + '"' }); });
  SESSIONS.forEach(function (s) { later.push({ i: 'cal', t: s.t, m: fmt(s.d).slice(0, 6) + ' · ' + s.time.slice(0, 5) + ' Uhr', n: days(s.d), a: 'data-go="trainings" data-sx="' + s.id + '"' }); });
  later.sort(function (a, b) { return a.n - b.n; });
  var cards = later.slice(0, 4).map(function (x) { return '<button class="c3" ' + x.a + '><span class="ico">' + ic(x.i) + '</span><b>' + x.t + '</b><span class="m"><span>' + x.m + '</span><span class="chip3' + (x.n <= 30 ? ' r' : '') + '">' + x.n + ' Tage</span></span></button>'; }).join('');
  var fc = C(S.role === 'kabine' ? 'lith' : 'diff'), fph = photo('c-' + fc.id);
  var walk = '<button class="walk3' + (fph ? '' : ' na') + '" data-course="' + fc.id + '">' + (fph ? '<img src="' + fph + '" alt="">' : '<span class="w3a">' + ic(fc.fmt[0] === 'video' ? 'video' : 'cap') + '</span>') + '<span class="t"><span><b>' + (fc.isNew ? 'Neu: ' : '') + fc.t + '</b><span>' + fc.sub + ' · ' + fc.dur + ' Min.</span></span><span class="go">' + ic('right') + '</span></span></button>';
  var vlist = validItems().slice(0, 5);
  var val = '<div class="box3"><div class="sh3"><h3>Gültigkeit</h3><button class="lnk3" data-go="records">Alle Nachweise</button></div><div class="vl3">' + vlist.map(function (v) {
    return '<div class="vr3 ' + v.st + '">' + vRing(v, 40) + '<span class="vt"><b>' + v.t + '</b><small>gültig bis ' + fmt(v.d) + '</small></span><span class="vn">' + v.left + '</span></div>';
  }).join('') + '</div></div>';
  return head + nx +
    '<section class="sec3"><div class="sh3"><h3>Danach fällig</h3><button class="lnk3" data-go="trainings">Alle Trainings</button></div><div class="cards3">' + cards + '</div></section>' +
    '<section class="sec3 two3">' + walk + '<div class="side3">' + val + '</div></section>' +
    '<section class="sec3"><div class="sh3"><h3>Gültigkeiten in den nächsten 12 Monaten</h3><span class="small mute"><em class="tsm tsm-l" aria-hidden="true"></em> Termin aus der Crew-Planung, Beispiel</span></div>' + timeline() + '</section>' +
    '<section class="sec3"><div class="sh3"><h3>Neu im Katalog</h3><button class="lnk3" data-go="catalog">Zum Katalog</button></div><div class="hscroll">' + COURSES.filter(function (c) { return c.isNew; }).map(card).join('') + '</div></section>';
}

/* Gültigkeit: Restlaufzeit als Ring */
function monthsOf(e) { var m = /(\d+)/.exec(e || ''); return m ? +m[1] : 12; }
function leftTxt(n) { return n < 0 ? 'abgelaufen' : n <= 60 ? 'noch ' + n + ' Tage' : 'noch ' + Math.round(n / 30.4) + ' Mt.'; }
function validItems() {
  return COURSES.filter(function (c) { return c.mine && c.until && c.until >= TODAY; }).map(function (c) { return { t: VAL_S[c.id] || c.t, full: c.t, d: c.until, m: monthsOf(c.every), done: c.done, id: c.id, src: c.type }; })
    .concat(EXTERNAL.map(function (e) { return { t: e.t, full: e.t, d: e.until, m: 12, src: e.src }; }))
    .map(function (v) { var n = days(v.d); v.n = n; v.pct = Math.max(0.03, Math.min(1, n / (v.m * 30.4))); v.st = n <= 60 ? 'r' : n <= 120 ? 'a' : 'g'; v.left = leftTxt(n); return v; })
    .sort(function (a, b) { return a.d - b.d; });
}
function vRing(v, sz) {
  var r = sz / 2 - 4, c = 2 * Math.PI * r;
  return '<svg class="vring" width="' + sz + '" height="' + sz + '" viewBox="0 0 ' + sz + ' ' + sz + '" aria-hidden="true"><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" class="bg"/><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" class="fg" stroke-dasharray="' + (c * v.pct).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 ' + sz / 2 + ' ' + sz / 2 + ')"/></svg>';
}
function timeline() {
  var items = COURSES.filter(function (c) { return c.mine && c.type !== 'Einmalig'; }).map(function (c) { return { t: c.t, d: c.until || c.due, open: !c.until, src: '' }; })
    .concat(EXTERNAL.map(function (e) { return { t: e.t, d: e.until, open: false, src: e.src }; }))
    .sort(function (a, b) { return a.d - b.d; });
  var span = 365, months = '';
  for (var i = 1; i <= 12; i++) {
    var md = new Date(TODAY.getFullYear(), TODAY.getMonth() + i, 1), off = days(md) / span * 100;
    if (off < 100) months += '<span style="left:' + off.toFixed(2) + '%">' + md.toLocaleDateString('de-CH', { month: 'short' }) + '</span>';
  }
  return '<div class="card tl"><div class="tlh"><span>Training</span><div class="mon">' + months + '</div><span style="text-align:right">Datum</span></div>' +
    items.map(function (x) {
      var n = days(x.d), p = Math.max(1.5, Math.min(100, n / span * 100));
      var col = n <= 30 ? '#EA1C40' : n <= 90 ? '#f08a1c' : x.open ? '#7a7a7a' : '#16a35a';
      var se = SESSIONS.filter(function (z) { return z.row === x.t; })[0], sp = se ? Math.max(1.5, Math.min(100, days(se.d) / span * 100)) : 0;
      return '<div class="tlr"><span class="nm">' + x.t + (x.src ? ' <span class="src">' + x.src + '</span>' : '') + '</span><div class="track"><i style="width:' + p.toFixed(1) + '%;background:' + col + ';opacity:.22"></i><b style="left:' + p.toFixed(1) + '%;background:' + col + '"></b>' + (se ? '<em class="tsm" style="left:' + sp.toFixed(1) + '%" title="' + se.t + ' am ' + fmt(se.d) + '"></em>' : '') + '</div><span class="dt">' + fmt(x.d) + '</span></div>';
    }).join('') + '</div>';
}

/* ---------- Präsenzkurse und Simulator ---------- */
var MON_S = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
function SE(id) { return SESSIONS.filter(function (x) { return x.id === id; })[0]; }
function prepBy(s) { var p = C(s.prep), d = new Date(s.d); d.setDate(d.getDate() - 3); return p && p.due && p.due < d ? p.due : d; }
function sessCard(s) {
  var p = C(s.prep), ok = p && !!p.until, n = days(s.d);
  return '<article class="se3" id="se-' + s.id + '"><div class="dt" aria-hidden="true"><b>' + s.d.getDate() + '</b><span>' + MON_S[s.d.getMonth()] + '</span><small>' + s.d.getFullYear() + '</small></div>' +
    '<div class="bd"><span class="k3">' + s.k + ' · in ' + n + ' Tagen</span><h3>' + s.t + '</h3>' +
    '<span class="ln">' + ic('clock') + '<span>' + fmt(s.d) + ', ' + s.time + '</span></span><span class="ln">' + ic('pin') + '<span>' + s.loc + '</span></span><span class="ln">' + ic('users') + '<span>' + s.what + '. Mitbringen: ' + s.bring + '</span></span>' +
    '<div class="prep' + (ok ? ' ok' : '') + '">' + ic(ok ? 'check' : 'alert') + '<span>Vorbereitung: <b>' + p.t + '</b>' + (ok ? ' ist erledigt' : ', bis ' + fmt(prepBy(s)) + ' abschliessen') + '</span></div>' +
    '<div class="acts">' + (ok ? '' : '<button class="btn p sm" data-course="' + p.id + '">' + ic('play') + ' Vorbereitung öffnen</button>') + '<button class="btn s sm" data-sess="' + s.id + '">' + ic('cal') + ' In den Kalender</button></div></div></article>';
}
function sessSec() {
  if (!SESSIONS.length) return '';
  return '<section class="sec3 ses-sec"><div class="sh3"><h3>' + (SESSIONS.some(function (x) { return x.k === 'Simulator'; }) ? 'Präsenzkurse und Simulator' : 'Präsenzkurse') + '</h3><span class="small mute">aus der Crew-Planung, Beispiel</span></div><div class="ses3">' + SESSIONS.map(sessCard).join('') + '</div></section>';
}

function trainings() {
  var o = openC(), d = doneC(), all = COURSES.filter(function (c) { return c.mine; });
  var set = S.trTab === 'open' ? o : S.trTab === 'done' ? d : all;
  return '<div class="ph"><div><h1>Meine Trainings</h1><p class="mute">Automatisch zugewiesen nach deiner Funktion: ' + ME.role + '.</p></div>' +
    '<button class="btn s" id="ical">' + ic('cal') + ' Fälligkeiten im Kalender abonnieren</button></div>' +
    sessSec() + '<div class="sh3" style="margin-top:42px"><h3>E-Learnings</h3></div>' +
    '<div class="seg" style="margin-bottom:20px"><button data-tab="open" class="' + (S.trTab === 'open' ? 'on' : '') + '">Offen (' + o.length + ')</button><button data-tab="done" class="' + (S.trTab === 'done' ? 'on' : '') + '">Erledigt (' + d.length + ')</button><button data-tab="all" class="' + (S.trTab === 'all' ? 'on' : '') + '">Alle (' + all.length + ')</button></div>' +
    '<div class="cgrid">' + set.map(card).join('') + '</div>';
}

function catalog() {
  var K = S.cat, q = K.q.trim().toLowerCase();
  var list = COURSES.filter(function (c) {
    return (K.g === 'Alle' || c.groups.indexOf(K.g) >= 0 || c.groups.indexOf('Alle') >= 0) && (K.t === 'Alle' || c.type === K.t) && (!q || (c.t + ' ' + c.sub).toLowerCase().indexOf(q) >= 0);
  });
  var seg = function (arr, key, cur) { return '<div class="seg">' + arr.map(function (v) { return '<button data-' + key + '="' + v + '" class="' + (cur === v ? 'on' : '') + '">' + v + '</button>'; }).join('') + '</div>'; };
  return '<div class="ph"><div><h1>Katalog</h1><p class="mute">Alle Trainings der Airline, auch freiwillige und die anderer Bereiche.</p></div></div>' +
    '<div class="filters"><div class="search" style="max-width:320px">' + ic('search') + '<input id="catq" type="search" placeholder="Katalog durchsuchen" value="' + esc(K.q) + '" aria-label="Katalog durchsuchen"></div>' +
    seg(['Alle', 'Cockpit', 'Kabine', 'Ground', 'Technik'], 'cg', K.g) + seg(['Alle', 'Recurrent', 'Einmalig', 'Freiwillig'], 'ct', K.t) + '</div>' +
    '<p class="small mute" style="margin-bottom:12px">' + list.length + ' Trainings</p><div class="cgrid">' + (list.map(card).join('') || '<div class="card">Keine Trainings gefunden.</div>') + '</div>';
}

/* ---------- Feedback und Fragen ---------- */
function stars(v) { var o = ''; for (var i = 1; i <= 5; i++) o += '<i class="' + (v >= i - 0.5 ? 'f' : '') + '">' + ic('star') + '</i>'; return '<span class="stars-s" role="img" aria-label="' + String(v).replace('.', ',') + ' von 5 Sternen">' + o + '</span>'; }
function qaSec(c) {
  var list = (QA[c.id] || []).map(function (x) { return '<div class="qa"><b>' + x.q + '</b><p>' + x.a + '</p><span class="small mute">Training-Abteilung · ' + x.d + '</span></div>'; })
    .concat((S.qa.mine[c.id] || []).map(function (x) { return '<div class="qa mine"><b>' + esc(x.q) + '</b><p class="mute">' + ic('clock') + ' Wartet auf Antwort der Training-Abteilung</p><span class="small mute">Deine Frage · ' + x.d + '</span></div>'; }));
  return '<h2 style="margin-top:4px">Fragen und Antworten</h2><div class="qas">' + (list.join('') || '<p class="mute">Noch keine Fragen zu diesem Training.</p>') + '</div>' +
    (S.qa.open === c.id ? '<div class="qform"><label for="qtext" class="small" style="font-weight:600">Deine Frage an die Training-Abteilung</label><textarea id="qtext" rows="3" placeholder="Was ist unklar?"></textarea><div class="acts"><button class="btn p sm" id="qsend">' + ic('mail') + ' Frage senden</button><button class="btn s sm" id="qcancel">Abbrechen</button></div></div>'
      : '<button class="btn s" id="qask" style="margin-top:12px">' + ic('plus') + ' Frage stellen</button>');
}
function fbCard() {
  var F = S.fb;
  if (F.sent.winter) return '<div class="card fbc done">' + ic('check') + '<div><h3>Danke für dein Feedback</h3><p class="mute" style="margin-top:4px">Es geht anonym an die Training-Abteilung und hilft, das Training zu verbessern.</p></div></div>';
  return '<div class="card fbc"><h3>Wie hilfreich war das Training?</h3><div class="stars" role="radiogroup" aria-label="Bewertung">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-star="' + n + '" role="radio" aria-checked="' + (F.stars === n) + '" aria-label="' + n + ' von 5 Sternen" class="' + (n <= F.stars ? 'on' : '') + '">' + ic('star') + '</button>'; }).join('') + '</div>' +
    '<textarea id="fbtext" rows="2" placeholder="Was war gut, was sollen wir verbessern? (freiwillig)" aria-label="Kommentar"></textarea><div class="acts"><button class="btn p sm" id="fbsend"' + (F.stars ? '' : ' disabled') + '>Feedback senden</button><span class="small mute">Anonym</span></div></div>';
}
function fbAdmin(c) {
  var F = FEEDBACK[c.id], open = QOPEN.map(function (q, i) { return { q: q, i: i }; }).filter(function (x) { return x.q.c === c.id && !S.qa.done[x.i]; });
  var mx = F ? Math.max.apply(null, F.dist) : 1;
  var rate = F ? '<div class="fbn"><b>' + F.avg.toFixed(1).replace('.', ',') + '</b><span>' + stars(F.avg) + '<small class="mute">' + F.n + ' Bewertungen</small></span></div>' +
    '<div class="fbd">' + F.dist.map(function (v, k) { return '<div><span>' + (5 - k) + '</span>' + ic('star') + '<div class="bar"><i style="width:' + (v / mx * 100).toFixed(0) + '%"></i></div><small>' + v + '</small></div>'; }).join('') + '</div>' +
    '<div class="fbcm">' + F.com.map(function (m) { return '<div>' + stars(m.s) + '<p>' + m.t + '</p><small class="mute">' + m.d + '</small></div>'; }).join('') + '</div>'
    : '<p class="mute">Noch keine Bewertungen. Das Feedback erscheint hier, sobald die ersten Teilnehmenden fertig sind.</p>';
  var ql = open.length ? open.map(function (x) { return '<div class="oq"><div><b>' + x.q.q + '</b><small class="mute">' + x.q.who + ' · ' + x.q.d + '</small></div><button class="btn s sm" data-qans="' + x.i + '">' + ic('mail') + ' Antworten</button></div>'; }).join('') : '<p class="mute">Keine offenen Fragen.</p>';
  return '<div class="sh"><h2>Feedback und Fragen</h2><span class="small mute">' + c.t + '</span></div><div class="fbg"><div class="card"><h3 style="margin-bottom:12px">Bewertung</h3>' + rate + '</div><div class="card"><h3 style="margin-bottom:12px">Offene Fragen (' + open.length + ')</h3>' + ql + '</div></div>';
}
function sesNote(c) {
  var s = SESSIONS.filter(function (x) { return x.prep === c.id; })[0];
  if (!s) return '';
  return '<button class="sesn" data-go="trainings" data-sx="' + s.id + '">' + ic('cal') + '<span>Vorbereitung für <b>' + s.t + '</b> am ' + fmt(s.d) + ', ' + s.time.slice(0, 5) + ' Uhr. ' + (c.until ? 'Erledigt.' : 'Bis ' + fmt(prepBy(s)) + ' abschliessen.') + '</span></button>';
}
function course() {
  var c = C(S.course) || C('winter'), p = cProg(c);
  var steps = c.id === 'winter' ? STEPS : c.fmt.map(function (f) { return { k: f, t: FMT_T[f], d: '' }; });
  var btn = c.model
    ? '<a class="btn p" href="' + c.model + '" target="_blank" rel="noopener" style="width:100%">' + ic('cube') + ' 3D-Modell im Vollbild</a>'
    : c.playable
    ? '<button class="btn p" data-play="winter" style="width:100%">' + ic('play') + (c.until ? ' Nochmals ansehen' : p ? ' Weitermachen' : ' Training starten') + '</button>'
    : '<button class="btn p" style="width:100%" disabled>' + ic('play') + ' Training starten</button><p class="small mute" style="margin-top:10px">Im Prototyp ist nur „Winter Operations 2026/27“ vollständig befüllt. Dieses Training wäre gleich aufgebaut.</p>';
  return '<div class="ph"><div><button class="lnk" data-back>' + ic('back') + ' Zurück</button><h1>' + c.t + '</h1><p class="mute">' + c.sub + '</p></div></div>' +
    (c.model ? '<div class="m3d"><iframe src="' + c.model + '" title="' + c.t + '" loading="lazy" allow="fullscreen"></iframe></div>' : '') +
    '<div class="cd"><div class="cd-main">' + (c.model ? '' : cv(c, '<span class="tag">' + c.type + '</span>')) +
    '<h2 style="margin-top:' + (c.model ? 0 : 28) + 'px">Inhalt</h2><div class="steps">' + steps.map(function (s, i) {
      var ok = c.id === 'winter' && S.p.done[i];
      return '<div class="stp"><span class="n">' + ic(ok ? 'check' : FMT_IC[s.k]) + '</span><span style="flex:1"><b>' + s.t + '</b>' + (s.d ? '<span class="small mute"> · ' + s.d + '</span>' : '') + '</span>' + (ok ? '<span class="chip c-grn">Erledigt</span>' : '') + '</div>';
    }).join('') + '</div></div>' +
    '<div class="card cd-side" style="position:sticky;top:84px">' + sesNote(c) + ((c.mine || c.due) ? chip(c) : '<span class="chip n c-gr">' + c.type + '</span>') +
    '<div class="facts"><div><span class="mute">Typ</span><b>' + c.type + '</b></div><div><span class="mute">Intervall</span><b>' + (c.every || 'einmalig') + '</b></div><div><span class="mute">Dauer</span><b>ca. ' + c.dur + ' Min.</b></div><div><span class="mute">Für</span><b>' + c.groups.join(', ') + '</b></div>' +
    (c.due ? '<div><span class="mute">Fällig bis</span><b>' + fmt(c.due) + '</b></div>' : '') + (c.until ? '<div><span class="mute">Gültig bis</span><b>' + fmt(c.until) + '</b></div>' : '') + '</div>' +
    (p && !c.until ? '<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px"><div class="bar" style="flex:1"><i style="width:' + p + '%"></i></div><span class="small mute">' + p + ' %</span></div>' : '') + btn +
    '<p class="small mute" style="margin-top:14px;display:flex;gap:8px">' + ic('download') + ' Auf dem iPad auch offline verfügbar</p></div>' +
    '<div class="cd-qa">' + qaSec(c) + '</div></div>';
}

/* ---------- Player ---------- */
function canOpen(i) { for (var k = 0; k < i; k++) if (!S.p.done[k]) return false; return true; }
function pHead() {
  var c = C('winter'), n = pDone();
  return '<div class="ptop"><button class="lnk" data-go="course" data-c="winter">' + ic('back') + ' Übersicht Training</button><div style="flex:1;min-width:220px"><h2>' + c.t + '</h2><div class="meta">' + chip(c) + '<span>' + n + ' von 5 Schritten erledigt</span></div></div><div class="bar"><i style="width:' + (n / 5 * 100) + '%"></i></div></div>';
}
function pNav() {
  var P = S.p;
  return '<nav class="card pst" aria-label="Schritte">' + STEPS.map(function (s, i) {
    var ok = P.done[i], lock = !canOpen(i);
    return '<button data-step="' + i + '" class="' + (P.step === i ? 'on ' : '') + (ok ? 'ok' : '') + '"' + (lock ? ' disabled' : '') + '><span class="st">' + ic(ok ? 'check' : lock ? 'lock' : FMT_IC[s.k]) + '</span><span><b>' + s.t + '</b><small>' + s.d + '</small></span></button>';
  }).join('') + (P.done[4] ? '<button data-step="5" class="ok ' + (P.step === 5 ? 'on' : '') + '"><span class="st">' + ic('award') + '</span><span><b>Nachweis</b><small>Zertifikat</small></span></button>' : '') + '</nav>';
}
function player() {
  var body = [stVideo, stSlides, stEx, stManual, stTest, stCert][S.p.step]();
  return pHead() + '<div class="pgrid">' + pNav() + '<div class="stage">' + body + '</div></div>';
}
function nextBtn(label, ok) { return '<button class="btn p" data-next' + (ok ? '' : ' disabled') + '>' + label + ' ' + ic('right') + '</button>'; }

function stVideo() {
  var P = S.p, d = VIDEO.dur;
  return '<div class="vid" id="vid">' + videoScene() + '<div class="vsub" id="vsub"></div>' +
    '<button class="vbig' + (P.playing ? ' hide' : '') + '" id="vbig" aria-label="Video abspielen"><span>' + ic('play') + '</span></button>' +
    '<div class="vc"><button id="vplay" aria-label="Abspielen oder pausieren">' + ic(P.playing ? 'pause' : 'play') + '</button><span class="vt" id="vtime"></span>' +
    '<div class="vp" id="vprog" role="slider" tabindex="0" aria-label="Position im Video" aria-valuemin="0" aria-valuemax="' + d + '"><div class="tr"><div class="mx" id="vmx"></div><div class="pl" id="vpl"></div>' +
    VIDEO.chapters.slice(1).map(function (ch) { return '<span class="tk" style="left:' + (ch.at / d * 100) + '%"></span>'; }).join('') + '</div></div>' +
    '<button id="vrate" aria-label="Geschwindigkeit">' + P.rate + '×</button><button id="vcc" class="' + (P.cc ? '' : 'off') + '" aria-label="Untertitel ein oder aus">' + ic('cc') + '</button><button id="vfs" aria-label="Vollbild">' + ic('max') + '</button></div></div>' +
    '<div class="chs" id="vchs">' + VIDEO.chapters.map(function (ch, i) { return '<button data-ch="' + i + '"><span class="n" style="color:var(--sky)">' + ic('video') + '</span><span><span class="t">' + tm(ch.at) + '</span><b>' + ch.t + '</b></span></button>'; }).join('') + '</div>' +
    '<div class="pnav"><span class="lock">' + ic(P.done[0] ? 'check' : 'lock') + (P.done[0] ? ' Video vollständig angesehen. Du kannst frei springen.' : ' Pflichtvideo: Vorspulen ist gesperrt, Zurückspulen geht jederzeit.') + '</span>' + nextBtn('Weiter zu den Folien', P.done[0]) + '</div>';
}

var SLC = [
  '<div style="display:grid;grid-template-columns:1.25fr 1fr;gap:1.6em;align-items:center;height:100%"><div><div class="kick">Recurrent Training · Cockpit und Ground</div><h3 style="font-size:2.9em;margin:.25em 0 .3em">Winter Operations 2026/27</h3><p style="color:#555;font-size:1.15em">Enteisung, Holdover-Zeit und Anti-Icing-Code</p><p style="margin-top:1.6em;font-size:.72em;color:#777">Crew Training · Version 2026-1 · Beispielinhalt</p></div><div style="aspect-ratio:1;background:linear-gradient(160deg,#C10226,#EA1C40);border-radius:1em;display:grid;place-items:center"><svg viewBox="-60 -60 120 120" style="width:62%">' + MOTIF.snow() + '</svg></div></div>',
  '<div class="kick">Grundlagen</div><h3>Wann muss enteist werden?</h3><div class="s3c"><div>' + ic('therm') + '<b>+3 °C oder kälter</b><p>Aussentemperatur am Boden, auch bei klarem Himmel.</p></div><div>' + ic('drop') + '<b>Sichtbare Feuchtigkeit</b><p>Niederschlag, Nebel, stehendes Wasser oder Schneematsch.</p></div><div>' + ic('snow') + '<b>Kontamination</b><p>Frost, Eis oder Schnee auf kritischen Flächen.</p></div></div><p style="font-size:.8em;color:#555;margin-top:auto">Details und Ausnahmen: OM-A 8.2.4.</p>',
  '<div class="kick">Fluids</div><h3>Die Fluid-Typen im Überblick</h3><div class="fl">' +
    [['Type I', '#f08a1c', 'Enteisung', 'erhitzt, entfernt Schnee und Eis', 18, 'kurz'], ['Type II', '#b9a878', 'Anti-Icing', 'verdickt, farblos bis hellgelb', 60, 'mittel'], ['Type III', '#d8b70f', 'Anti-Icing', 'für langsamere Flugzeuge', 42, 'mittel'], ['Type IV', '#1f9d55', 'Anti-Icing', 'verdickt, grün eingefärbt', 100, 'am längsten']]
      .map(function (f) { return '<span class="fsw" style="background:' + f[1] + '">' + f[0] + '</span><span><b>' + f[2] + '</b> · ' + f[3] + '</span><span><span class="hb"><i style="width:' + f[4] + '%"></i></span><small>Holdover-Zeit ' + f[5] + '</small></span>'; }).join('') +
    '</div><p style="font-size:.72em;color:#777;margin-top:auto">Balken schematisch. Massgebend sind die aktuellen Holdover-Tabellen.</p>',
  '<div class="kick">Neu seit OM-A Revision 14</div><h3>Ab wann läuft die Holdover-Zeit?</h3><div class="hot"><div class="flag" style="left:30%">Holdover-Zeit beginnt</div><div class="seg2"><div style="width:30%;background:#f08a1c">Type I</div><div style="width:25%;background:#1f9d55">Type IV</div><div style="width:30%;background:#9a9a9a">Rollen</div><div style="width:15%;background:#1a1a1a">Start</div></div><div class="brace" style="margin-left:30%;width:70%"></div><div style="margin-left:30%;font-size:.8em;font-weight:700;color:#1a1a1a;margin-top:.35em">Der Start muss innerhalb der Holdover-Zeit liegen</div></div><p style="margin-top:auto;font-size:.95em"><b style="color:#EA1C40">Nicht mehr</b> ab Ende der Anti-Icing-Anwendung, <b>sondern</b> ab Beginn der letzten Anwendung.</p>',
  '<div class="kick">Kommunikation</div><h3>Der Anti-Icing-Code</h3><div class="code"><div><small>Fluid-Typ</small>TYPE IV</div><div><small>Konzentration</small>100</div><div><small>Beginn letzte Anwendung</small>07:45</div><div><small>Kontrolle</small>COMPLETED</div></div><p style="margin-top:1.1em;color:#555">Gesprochen: „Type four, one hundred, zero seven four five, post de-icing check completed.“</p><p style="margin-top:auto;font-size:.85em">Das Cockpit bestätigt alle vier Angaben und vergleicht die Startzeit mit der Holdover-Tabelle.</p>',
  '<div class="kick">Zusammenfassung</div><h3>Das Wichtigste</h3><div class="take"><div><i>1</i><span>Bei +3 °C oder kälter und Feuchtigkeit immer auf Kontamination prüfen.</span></div><div><i>2</i><span>Holdover-Zeit ab Beginn der letzten Anwendung rechnen.</span></div><div><i>3</i><span>Anti-Icing-Code vollständig empfangen und bestätigen, sonst kein Start.</span></div></div>'
];
function slideHtml(i) { return '<div class="sl"><div class="si"><div class="top"></div>' + SLC[i] + '<div class="foot"><span>Winter Operations 2026/27 · Crew Training</span><span>' + (i + 1) + ' / ' + SLC.length + '</span></div></div></div>'; }
function stSlides() {
  var P = S.p, seen = Object.keys(P.seen).length, all = seen >= SLC.length;
  return '<div class="deckw"><div class="thumbs">' + SLC.map(function (_, i) { return '<button data-sl="' + i + '" class="' + (i === P.slide ? 'on' : '') + '" aria-label="Folie ' + (i + 1) + '">' + slideHtml(i) + '<span class="nr">' + (i + 1) + '</span></button>'; }).join('') + '</div>' +
    '<div class="big" id="bigsl">' + slideHtml(P.slide) + '</div></div>' +
    '<div class="pnav"><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn s sm" id="sprev"' + (P.slide === 0 ? ' disabled' : '') + '>' + ic('left') + ' Zurück</button><button class="btn s sm" id="snext"' + (P.slide === SLC.length - 1 ? ' disabled' : '') + '>Weiter ' + ic('right') + '</button><button class="btn s sm" id="snotes">' + ic('doc') + (P.notes ? ' Notizen ausblenden' : ' Sprechernotizen') + '</button><button class="btn s sm" id="sfs">' + ic('max') + ' Vollbild</button></div><span class="small mute">Folie ' + (P.slide + 1) + ' von ' + SLC.length + ' · ' + seen + ' angesehen</span></div>' +
    (P.notes ? '<div class="notes"><b>Sprechernotizen:</b> ' + SLIDES[P.slide].notes + '</div>' : '') +
    '<div class="pnav"><span class="lock">' + ic('info') + ' Automatisch aus der PowerPoint der Training-Abteilung erzeugt. Pfeiltasten blättern.</span>' + nextBtn('Weiter zur Übung', all) + '</div>';
}

function exAll() { return ZONES.every(function (z) { return S.p.found[z.id]; }); }
function exSide() {
  var P = S.p, f = ZONES.filter(function (z) { return P.found[z.id]; }).length, all = f === ZONES.length;
  return '<div class="exs-top"><b style="font-size:18px;white-space:nowrap">' + f + ' von ' + ZONES.length + ' gefunden</b><div class="bar"><i style="width:' + (f / ZONES.length * 100) + '%"></i></div>' +
    '<div class="exs-btn"><button class="btn s sm" id="exhint"' + (all ? ' disabled' : '') + '>' + ic('spark') + ' Tipp</button><button class="btn s sm" id="exreset">Neu beginnen</button></div></div>' +
    '';
}
var EX_OPTS = ['wing', 'gear', 'hstab', 'door', 'vstab', 'win', 'fus', 'cargo', 'eng'];
var EX_WRONG = { gear: 'Bugfahrwerk', door: 'Passagiertür', win: 'Kabinenfenster', cargo: 'Frachtraumtür' };
function exTiles() {
  var P = S.p, W = P.wrong || {};
  return EX_OPTS.map(function (id) {
    var z = ZONES.filter(function (x) { return x.id === id; })[0], t = z ? z.t : EX_WRONG[id];
    var cls = P.found[id] ? 'f' : W[id] ? 'x' : P.hint === id ? 'h' : '';
    return '<button class="' + cls + '" data-zone="' + id + '" aria-pressed="' + !!(P.found[id] || W[id]) + '"><span class="ck">' + (P.found[id] ? ic('check') : W[id] ? ic('x') : '') + '</span><span>' + t + '</span></button>';
  }).join('');
}
function exPick(id) {
  var P = S.p, z = ZONES.filter(function (x) { return x.id === id; })[0];
  P.wrong = P.wrong || {};
  if (!z) { P.wrong[id] = true; keepFocus(render); toast('Das gehört nicht zu den kritischen Flächen. Such weiter.', 'info'); return; }
  if (P.found[id]) { toast('Schon gefunden: ' + z.t, 'info'); return; }
  P.found[id] = true; if (P.hint === id) P.hint = null; keepFocus(render);
  toast(exAll() ? 'Alle fünf kritischen Flächen gefunden' : 'Richtig: ' + z.t, 'check');
}
function exDone() { return exAll() ? '<div class="card" style="background:var(--grn-bg);border-color:transparent"><h3 style="color:var(--grn)">Alle kritischen Flächen gefunden</h3><p style="margin-top:6px">Das ist das Clean Aircraft Concept: kein Start mit Kontamination auf diesen Flächen.</p></div>' : ''; }
function exNav() { return '<span></span>' + nextBtn('Weiter zum Manual', exAll()); }
function stEx() {
  return '<div class="card"><h2>Übung: Kritische Flächen</h2><p class="mute" style="margin-top:6px">Tippe alle Flächen an, die vor dem Start frei von Schnee, Eis und Frost sein müssen. Richtige Antworten werden grün.</p>' +
    '<div class="ex3"><div id="exSide">' + exSide() + '</div><div class="ext" id="exTiles">' + exTiles() + '</div></div></div>' +
    '<div id="exDone" style="display:contents">' + exDone() + '</div>' +
    '<div class="pnav" id="exNav">' + exNav() + '</div>';
}


function secHtml(s, m, diff) {
  var ps = s.p.map(function (p) {
    if (typeof p === 'string') return '<p>' + p + '</p>';
    if (diff) return '<p class="cg">' + (p.old ? '<del>' + p.old + '</del> ' : '') + '<ins>' + p.now + '</ins></p>';
    return '<p class="cg">' + p.now + '</p>';
  }).join('');
  return '<section id="s-' + m.id + '-' + s.no.replace(/\./g, '-') + '"><h3><span class="no">' + s.no + '</span><span>' + s.h + '</span>' + (s.changed ? '<span class="chip c-red n" style="font-size:11.5px">Rev. ' + m.rev + '</span>' : '') + '</h3>' + ps +
    '<div class="pg"><span>' + m.n + ' · Kapitel ' + s.no.split('.')[0] + '</span><span>Rev. ' + m.rev + ' · ' + m.date + '</span></div></section>';
}
function findSec(mid, no) { var m = M(mid), r = null; m.toc.forEach(function (ch) { ch.secs.forEach(function (s) { if (s.no === no) r = s; }); }); return r; }

function stManual() {
  var P = S.p, m = M('oma'), s = findSec('oma', '8.2.4');
  return '<div class="card doc"><div class="dh"><div><b>OM-A · Abschnitt 8.2.4</b><p class="small mute">Revision ' + m.rev + ' · gültig ab ' + m.date + ' · Änderungen am Rand markiert</p></div></div>' +
    '<div class="db">' + secHtml(s, m, true) + '</div>' +
    '<div class="ack"><label><input type="checkbox" id="mread"' + (P.read ? ' checked' : '') + '> Ich habe den Abschnitt gelesen und verstanden.</label>' + nextBtn('Bestätigen und weiter zum Test', P.read) + '</div></div>';
}

function stTest() {
  var P = S.p, pass = P.score >= 3;
  var qs = QUIZ.map(function (q, i) {
    return '<div class="card"><p class="small mute">Frage ' + (i + 1) + ' von ' + QUIZ.length + '</p><h3 style="margin:6px 0 14px">' + q.q + '</h3>' + q.o.map(function (o, j) {
      var cls = ''; if (P.sub) { if (j === q.a) cls = 'right'; else if (P.ans[i] === j) cls = 'wrong'; }
      return '<label class="opt ' + cls + '"><input type="radio" name="q' + i + '" value="' + j + '"' + (P.ans[i] === j ? ' checked' : '') + (P.sub ? ' disabled' : '') + '><span>' + o + '</span></label>';
    }).join('') + (P.sub ? '<p class="small" style="margin-top:6px;color:' + (P.ans[i] === q.a ? 'var(--grn)' : 'var(--red)') + '">' + (P.ans[i] === q.a ? 'Richtig. ' : 'Nicht ganz. ') + q.why + '</p>' : '') + '</div>';
  }).join('');
  var foot = !P.sub ? '<div class="pnav"><span class="small mute">Bestehensgrenze 75 %. Du kannst den Test beliebig oft wiederholen.</span><button class="btn p" id="qsub">Test abgeben</button></div>'
    : pass ? '<div class="card" style="background:var(--grn-bg);border-color:transparent;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><h3 style="color:var(--grn)">Bestanden: ' + P.score + ' von ' + QUIZ.length + '</h3><p class="small" style="margin-top:4px">Neue Gültigkeit bis 31.12.2027. Der Nachweis ist gespeichert.</p></div><button class="btn p" data-step="5">' + ic('award') + ' Nachweis ansehen</button></div>'
      : '<div class="card" style="background:var(--red-bg);border-color:transparent;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><h3 style="color:var(--red)">' + P.score + ' von ' + QUIZ.length + ' richtig</h3><p class="small" style="margin-top:4px">Nötig sind 3. Die Erklärungen stehen bei den Fragen.</p></div><button class="btn p" id="qretry">Nochmals versuchen</button></div>';
  return qs + foot;
}

function stCert() {
  var c = C('winter');
  return '<div class="cert"><div><span class="chip c-grn">Bestanden · ' + S.p.score + ' von ' + QUIZ.length + '</span><h2>' + c.t + '</h2><p class="mute">Trainingsnachweis für</p><p style="font-size:21px;font-weight:800;margin-top:2px">' + ME.name + ' · ' + ME.role + '</p>' +
    '<div class="facts" style="max-width:460px"><div><span class="mute">Abgeschlossen</span><b>' + fmt(TODAY) + '</b></div><div><span class="mute">Gültig bis</span><b>' + (c.until ? fmt(c.until) : '31.12.2027') + '</b></div></div>' +
    '<p class="cid">Nachweis-ID CA-2026-118274 · im Trainingsprotokoll gespeichert · für Audits exportierbar</p>' +
    '<div class="acts"><button class="btn p" data-go="home">Zur Übersicht</button><button class="btn s" id="ccopy">' + ic('copy') + ' Nachweis kopieren</button><button class="btn s" data-go="records">Alle Nachweise</button></div></div>' + seal() + '</div>' + fbCard();
}

/* ---------- Manuals ---------- */
function hl(text, q) {
  if (!q) return text;
  var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
  return text.replace(re, '<mark>$1</mark>');
}
function manuals() {
  var K = S.man, q = K.q.trim(), ql = q.toLowerCase();
  var lib = '<div class="mlib">' + MANUALS.map(function (m) {
    return '<button data-man="' + m.id + '" class="' + (m.id === K.id && !q ? 'on' : '') + '"><span class="mi">' + m.n + '</span><span><b>' + m.n + ' · Rev. ' + m.rev + '</b><small>' + m.what + (m.offline ? ' · offline' : '') + '</small>' + (!m.ack ? '<br><span class="chip c-red" style="font-size:11.5px;padding:1px 8px;margin-top:4px">Bestätigung offen</span>' : '') + '</span></button>';
  }).join('') + '</div>';
  var right, toc = '';
  if (q) {
    var hits = [];
    MANUALS.forEach(function (m) { m.toc.forEach(function (ch) { ch.secs.forEach(function (s) {
      var txt = s.p.map(function (p) { return typeof p === 'string' ? p : p.now; }).join(' ');
      var full = s.no + ' ' + s.h + ' ' + txt;
      if (full.toLowerCase().indexOf(ql) >= 0) {
        var at = txt.toLowerCase().indexOf(ql), from = Math.max(0, at - 70), sn = (from ? '… ' : '') + txt.slice(from, from + 200) + (txt.length > from + 200 ? ' …' : '');
        hits.push('<button class="hit" data-open-man="' + m.id + '" data-sec="' + s.no + '"><b>' + m.n + ' ' + s.no + ' · ' + hl(s.h, q) + '</b>' + (s.changed && !m.ack ? ' <span class="chip c-red n" style="font-size:11.5px">geändert</span>' : '') + '<p>' + hl(at >= 0 ? sn : txt.slice(0, 180) + ' …', q) + '</p></button>');
      }
    }); }); });
    right = '<div class="span-rest"><p class="mute" style="margin-bottom:12px">' + hits.length + ' Treffer für „' + esc(q) + '“ in allen Manuals</p><div class="hits">' + (hits.join('') || '<div class="card">Nichts gefunden. Versuch es mit „Holdover“, „Fuel“ oder „Ruhezeit“.</div>') + '</div></div>';
  } else {
    var m = M(K.id);
    var changed = []; m.toc.forEach(function (ch) { ch.secs.forEach(function (s) { if (s.changed) changed.push(s); }); });
    toc = '<nav class="card toc" aria-label="Inhaltsverzeichnis">' + m.toc.map(function (ch) {
      return '<h4>' + ch.ch + ' ' + ch.t + '</h4>' + ch.secs.map(function (s) { return '<button data-sec="' + s.no + '" class="' + (K.sec === s.no ? 'on' : '') + '"><span class="no">' + s.no + '</span><span>' + s.h + '</span>' + (s.changed ? '<span class="cb" title="geändert"></span>' : '') + '</button>'; }).join('');
    }).join('') + '</nav>';
    right = '<article class="card doc"><div class="dh"><div><h2>' + m.n + ' · ' + m.full + '</h2><p class="mute small" style="margin-top:4px">' + m.what + ' · Revision ' + m.rev + ' · gültig ab ' + m.date + '</p></div><div class="dtools">' +
      (changed.length ? '<button class="tg' + (K.diff ? ' on' : '') + '" id="mdiff">' + ic('diff') + ' Mit Rev. ' + (m.rev - 1) + ' vergleichen</button>' : '') +
      '<button class="tg' + (m.offline ? ' on' : '') + '" id="moff">' + ic('download') + (m.offline ? ' Offline gespeichert' : ' Offline speichern') + '</button></div></div>' +
      (!m.ack ? '<div class="revb">' + ic('alert') + '<div><b>Revision ' + m.rev + ' wartet auf deine Lesebestätigung</b><p class="small" style="margin-top:2px">Bitte bis ' + m.ackBy + ' bestätigen. Geänderte Abschnitte:</p><div class="addr">' + changed.map(function (s) { return '<button class="btn s sm" data-sec="' + s.no + '">' + s.no + ' ' + s.h + '</button>'; }).join('') + '</div></div></div>' : '') +
      '<div class="db">' + m.toc.map(function (ch) { return ch.secs.map(function (s) { return secHtml(s, m, K.diff); }).join(''); }).join('') + '</div>' +
      (!m.ack ? '<div class="ack"><label><input type="checkbox" id="mack"> Ich habe die Änderungen der Revision ' + m.rev + ' gelesen und verstanden.</label><button class="btn p" id="mackb" disabled>Lesebestätigung abgeben</button><p class="small mute" style="margin-top:10px">Die Bestätigung wird mit Datum und Uhrzeit gespeichert und ist für die Training-Abteilung sichtbar.</p></div>'
        : '<div class="done">' + ic('check') + ' Revision ' + m.rev + ' bestätigt am ' + m.ackAt + '</div>') + '</article>';
  }
  return '<div class="ph"><div><h1>Manuals</h1><p class="mute">Immer nur die gültige Revision. Änderungen sind am Rand rot markiert.</p></div></div>' +
    '<div class="search" style="max-width:none;margin-bottom:18px">' + ic('search') + '<input id="mq" type="search" placeholder="In allen Manuals suchen, z. B. Holdover, Fuel, Ruhezeit" value="' + esc(K.q) + '" aria-label="Manuals durchsuchen"></div>' +
    '<div class="mwrap">' + lib + toc + right + '</div><p class="small mute" style="margin-top:16px">Beispieltexte, nicht die gültigen Manuals.</p>';
}

/* ---------- Visualisierungen ---------- */
var FLOW_IC = { a: 'therm', b: 'alert', c1: 'snow', c2: 'route', d: 'drop', e: 'radio', f: 'clock', g: 'plane' };
var FLOW_SEQ = ['a', 'b', 'c1', 'd', 'e', 'f', 'g'];
function flowNode(id) { var r = null; FLOW.forEach(function (x) { (x.split || [x]).forEach(function (y) { if (y.id === id) r = y; }); }); return r; }
function visual() {
  var V = S.vis;
  return '<div class="ph"><div><h1>Abläufe</h1><p class="mute">Abläufe und Walkaround Schritt für Schritt, jeweils verknüpft mit Manual und Training.</p></div>' +
    '<div class="seg"><button data-vt="flow" class="' + (V.tab === 'flow' ? 'on' : '') + '">' + ic('route') + ' Ablauf Enteisung</button><button data-vt="walk" class="' + (V.tab === 'walk' ? 'on' : '') + '">' + ic('plane') + ' Walkaround E195-E2</button></div></div>' +
    (V.tab === 'flow' ? flowView() : walkView());
}
function flowView() {
  var V = S.vis, n = flowNode(V.node);
  var node = function (id) { var x = flowNode(id); return '<button class="nd' + (x.dec ? ' dec' : '') + (V.node === id ? ' on' : '') + '" data-node="' + id + '"><span class="ni">' + ic(FLOW_IC[id]) + '</span><b>' + x.t + '</b>' + (x.isNew ? '<span class="nw">Neu in Rev. 14</span>' : '') + '</button>'; };
  var ar = '<div class="ar"></div>';
  var chart = '<div class="flow">' + node('a') + ar + node('b') + ar +
    '<div class="split"><div style="display:flex;flex-direction:column;align-items:center"><div class="lb">Ja</div>' + node('c1') + ar + node('d') + ar + node('e') + ar + node('f') + ar + node('g') + '</div>' +
    '<div><div class="lb">Nein</div>' + node('c2') + '</div></div></div>';
  var m = n.ref ? M(n.ref[0]) : null;
  var det = '<div class="card det"><div class="ni">' + ic(FLOW_IC[n.id], '') + '</div><span class="small mute">Schritt ' + (FLOW_SEQ.indexOf(n.id) + 1 || '–') + ' von ' + FLOW_SEQ.length + (n.dec ? ' · Entscheidung' : '') + '</span><h2 style="margin-top:4px">' + n.t + '</h2><p>' + n.d + '</p>' +
    (n.id === 'f' ? '<p class="small mute">Nein: zurück zu „Type I und Type IV aufbringen“.</p>' : '') +
    (n.isNew ? '<div class="winter">' + ic('alert') + '<span>Geändert mit OM-A Revision 14.</span></div>' : '') +
    '<div class="acts">' + (m ? '<button class="btn s" data-open-man="' + m.id + '" data-sec="' + n.ref[1] + '">' + ic('book') + ' ' + m.n + ' ' + n.ref[1] + '</button>' : '') +
    (n.ch !== undefined ? '<button class="btn s" data-vidch="' + n.ch + '">' + ic('video') + ' Im Lernvideo</button>' : '') + '</div>' +
    '<div class="acts" style="border-top:1px solid var(--line);padding-top:14px;margin-top:16px"><button class="btn p" id="fauto">' + ic(V.auto ? 'pause' : 'play') + (V.auto ? ' Anhalten' : ' Ablauf durchspielen') + '</button><button class="btn s" id="fprev">' + ic('left') + '</button><button class="btn s" id="fnext">' + ic('right') + '</button></div></div>';
  return '<div class="valg"><div class="card">' + chart + '</div>' + det + '</div><p class="small mute" style="margin-top:14px">Beispielablauf, vereinfacht. Nicht für den Flugbetrieb.</p>';
}
function wkPct() { return Object.keys(S.vis.ok).length / WALK.length * 100; }
function wkHead() {
  var V = S.vis, nok = Object.keys(V.ok).length;
  return '<b>' + nok + ' von ' + WALK.length + ' Punkten geprüft</b><div class="swr"><button class="sw' + (V.winter ? ' on' : '') + '" id="wwin" aria-label="Winterhinweise anzeigen" aria-pressed="' + V.winter + '"></button> Winterhinweise</div>';
}
/* Foto je Prüfpunkt: nur wo das Foto diesen Punkt zeigt (Schlüssel, Bildausschnitt, Zoom) */
var WALK_PH = { 1: ['nose', 35, 68, 1], 2: ['login', 26, 70, 2.4], 3: ['walk', 50, 50, 1], 5: ['login', 41, 69, 2.4], 6: ['walk', 50, 50, 1], 8: ['heck', 70, 50, 1.4] };
function wkPhoto(w) {
  var m = WALK_PH[w.id], u = m && photo(m[0]);
  if (!u) return '';
  var fx = m[1], fy = m[2], z = m[3];
  function sh(f) { var lo = f - f * z, hi = f + (100 - f) * z; return Math.min(-lo, Math.max(100 - hi, 50 - f)); }
  return '<div class="wkph"><img src="' + u + '" alt="" style="object-position:' + fx + '% ' + fy + '%;transform-origin:' + fx + '% ' + fy + '%;transform:translate(' + sh(fx).toFixed(1) + '%,' + sh(fy).toFixed(1) + '%) scale(' + z + ')"></div>';
}
function wkDet() {
  var V = S.vis, w = WALK.filter(function (x) { return x.id === V.wk; })[0], i = WALK.indexOf(w), n = WALK.length;
  return wkPhoto(w) +
    '<div class="wkno"><span class="n">' + w.id + '</span><span class="small mute">Prüfpunkt ' + w.id + ' von ' + n + (V.ok[w.id] ? ' · geprüft' : '') + '</span></div><h2 style="margin-top:12px">' + w.t + '</h2><p>' + w.d + '</p>' +
    (V.winter ? '<div class="winter">' + ic('snow') + '<span>' + w.w + '</span></div>' : '') +
    '<div class="acts"><button class="btn p" id="wok">' + ic('check') + (V.ok[w.id] ? ' Geprüft, weiter' : ' Als geprüft markieren') + '</button><button class="btn s" data-open-man="omb" data-sec="2.6">' + ic('book') + ' OM-B 2.6</button></div>' +
    '<div class="wknav"><button class="btn s sm" data-wk="' + WALK[(i + n - 1) % n].id + '" aria-label="Vorheriger Prüfpunkt">' + ic('left') + ' Zurück</button><button class="btn s sm" data-wk="' + WALK[(i + 1) % n].id + '" aria-label="Nächster Prüfpunkt">Nächster Punkt ' + ic('right') + '</button></div>';
}
function wkList() {
  var V = S.vis;
  return '<ul class="wl">' + WALK.map(function (x) { return '<li><button data-wk="' + x.id + '" class="' + (V.ok[x.id] ? 'ok ' : '') + (V.wk === x.id ? 'on' : '') + '"><span class="k">' + x.id + '</span>' + x.t + (V.ok[x.id] ? ' <span class="chip c-grn n" style="margin-left:auto">geprüft</span>' : '') + '</button></li>'; }).join('') + '</ul>';
}
function walkView() {
  return '<div class="vgrid wk2"><div class="card det" id="wkDet">' + wkDet() + '</div>' +
    '<div class="card"><div id="wkHead" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">' + wkHead() + '</div>' +
    '<div class="bar" id="wkBar" style="margin:10px 0 14px"><i style="width:' + wkPct() + '%"></i></div>' + wkList() +
    '<p class="small mute" style="margin-top:12px">Reihenfolge wie im Rundgang ums Flugzeug. Fotos der Prüfpunkte liefert die Training-Abteilung.</p></div></div>';
}

/* ---------- Nachweise ---------- */
function records() {
  var mine = COURSES.filter(function (c) { return c.mine; }).slice().sort(function (a, b) { return (a.until || a.due) - (b.until || b.due); });
  var nValid = mine.filter(function (c) { return c.until; }).length;
  var rows = mine.map(function (c) {
    return '<tr><td><b>' + c.t + '</b></td><td>' + c.type + '</td><td>' + (c.done ? fmt(c.done) : '–') + '</td><td>' + fmt(c.until || c.due) + '</td><td>' + chip(c) + '</td></tr>';
  }).join('') + EXTERNAL.map(function (e) {
    var n = days(e.until);
    return '<tr><td><b>' + e.t + '</b> <span class="small mute">· ' + e.src + '</span></td><td>Lizenz/Check</td><td>–</td><td>' + fmt(e.until) + '</td><td><span class="chip ' + (n <= 90 ? 'c-amb' : 'c-grn') + '">' + (n <= 90 ? 'Läuft ab in ' + n + ' Tagen' : 'Gültig') + '</span></td></tr>';
  }).join('');
  return '<div class="card prof"><div class="av">' + ME.name[0] + '</div><div><h2>' + ME.name + '</h2><p class="mute">' + ME.role + ' · ' + ME.base + ' · Personalnummer ' + ME.staff + '</p></div>' +
    '<div class="stats"><div><b>' + nValid + '</b><span>abgeschlossen und gültig</span></div><div><b>' + openC().length + '</b><span>offen</span></div><div><b>' + S.log.length + '</b><span>Protokolleinträge</span></div></div></div>' +
    '<div class="sh"><h2>Gültigkeit</h2><button class="btn s sm" id="rcopy">' + ic('copy') + ' Übersicht kopieren</button></div>' +
    '<div class="valg">' + validItems().map(function (v) {
      return '<div class="valc ' + v.st + '"><div class="vcr">' + vRing(v, 78) + '<span class="vcp"><b>' + (v.n <= 60 ? v.n : Math.round(v.n / 30.4)) + '</b><small>' + (v.n <= 60 ? 'Tage' : 'Monate') + '</small></span></div>' +
        '<div class="vcb"><b>' + v.full + '</b><span class="mute small">' + v.src + (v.done ? ' · abgeschlossen ' + fmt(v.done) : '') + '</span>' +
        '<span class="vcd">gültig bis <b>' + fmt(v.d) + '</b></span><span class="chip ' + (v.st === 'g' ? 'c-grn' : 'c-amb') + '">' + (v.st === 'g' ? 'Gültig' : 'Läuft bald ab') + '</span></div></div>';
    }).join('') + '</div>' +
    '<div class="sh"><h2>Offen</h2></div>' +
    '<div class="card" style="padding:6px 14px"><div class="scroll"><table class="stack"><thead><tr><th>Training</th><th>Typ</th><th>Fällig bis</th><th>Status</th></tr></thead><tbody>' +
    mine.filter(function (c) { return !c.until; }).map(function (c) { return '<tr><td><b>' + c.t + '</b></td><td>' + c.type + '</td><td>' + (c.due ? fmt(c.due) : '–') + '</td><td>' + chip(c) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
    '<div class="sh"><h2>Protokoll</h2><span class="small mute">Unveränderbar, mit Zeitstempel. Grundlage für Audits.</span></div>' +
    '<div class="card"><ul class="log">' + S.log.map(function (l) { return '<li><span class="tm">' + l.tm + '</span><span class="lc">' + ic(l.i) + '</span><span><b>' + esc(l.t) + '</b><small>' + esc(l.s) + '</small></span></li>'; }).join('') + '</ul></div>';
}

/* ---------- Verwaltung ---------- */
function heatCell(v) {
  if (v === null) return '<span class="hc" style="background:var(--soft);color:var(--mute)">–</span>';
  var c = v >= 95 ? 'c-grn' : v >= 90 ? 'c-ok' : v >= 80 ? 'c-amb' : 'c-red';
  return '<span class="hc ' + c + '">' + v + '%</span>';
}
function admTabs(r) { return '<nav class="adt" aria-label="Verwaltung">' + [['compliance', 'Compliance'], ['content', 'Inhalte und Regeln']].map(function (x) { return '<a href="#' + x[0] + '"' + (x[0] === r ? ' class="on" aria-current="page"' : '') + '>' + x[1] + '</a>'; }).join('') + '</nav>'; }
function compliance() {
  var sel = Object.keys(S.adm.sel).filter(function (k) { return S.adm.sel[k]; }).length;
  var wk = [51, 52, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], mx = Math.max.apply(null, DUE_WEEKS);
  return '<div class="ph"><div>' + admTabs('compliance') + '<h1>Compliance</h1><p class="mute">Stand ' + fmt(TODAY) + ' · 600 Mitarbeitende · Beispieldaten</p></div><div class="acts" style="margin:0"><button class="btn s" id="csv">' + ic('copy') + ' Überfällige als CSV kopieren</button><button class="btn p" id="audit">' + ic('download') + ' Audit-Bericht erstellen</button></div></div>' +
    '<div class="kpis"><div class="card kpi"><span>Pflichttrainings gültig</span><b>93 %</b><div class="bar"><i style="width:93%"></i></div></div>' +
    '<div class="card kpi"><span>Personen überfällig</span><b style="color:var(--red)">' + OVERDUE.length + '</b><span>davon ' + OVERDUE.filter(function (o) { return o.d > 7; }).length + ' seit mehr als 7 Tagen</span></div>' +
    '<div class="card kpi"><span>Fällig in 30 Tagen</span><b style="color:var(--amb)">57</b><span>Erinnerungen laufen automatisch</span></div>' +
    '<div class="card kpi"><span>E-Learnings abgeschlossen im Dezember</span><b>318</b><span>Durchschnitt 4,4 von 5 Sternen</span></div></div>' +
    '<div class="g21"><div class="card"><h2>Erfüllung nach Gruppe und Training</h2><div class="scroll" style="margin-top:12px"><table class="heat"><thead><tr><th>Gruppe</th>' + HEAT_COLS.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
    GROUPS.map(function (g) { return '<tr><td><b>' + g.n + '</b><br><span class="small mute">' + g.p + ' Pers.</span></td>' + HEAT[g.n].map(function (v) { return '<td>' + heatCell(v) + '</td>'; }).join('') + '</tr>'; }).join('') +
    '</tbody></table></div><div class="lg"><span><i style="background:var(--grn)"></i>95 % und mehr</span><span><i style="background:#8fd0a8"></i>90 bis 94 %</span><span><i style="background:var(--amb)"></i>80 bis 89 %</span><span><i style="background:var(--red)"></i>unter 80 %</span><span><i style="background:var(--line)"></i>nicht zugewiesen</span></div></div>' +
    '<div class="card chart"><h2>Verlauf 2026</h2><p class="small mute">Anteil gültiger Pflichttrainings, Monatsende</p><svg id="trend" role="img" aria-label="Verlauf der Erfüllung 2026, zuletzt 93 Prozent"></svg></div></div>' +
    '<div class="g21"><div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h2>Überfällig</h2><button class="btn p sm" id="remind"' + (sel ? '' : ' disabled') + '>' + ic('mail') + ' Erinnerung senden' + (sel ? ' (' + sel + ')' : '') + '</button></div>' +
    '<div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th><input type="checkbox" class="tchk" id="selall" aria-label="Alle auswählen"' + (sel === OVERDUE.length ? ' checked' : '') + '></th><th>Name</th><th>Gruppe</th><th>Training</th><th>Überfällig</th></tr></thead><tbody>' +
    OVERDUE.map(function (o, i) { return '<tr><td><input type="checkbox" class="tchk" data-sel="' + i + '"' + (S.adm.sel[i] ? ' checked' : '') + ' aria-label="' + o.n + ' auswählen"></td><td><b>' + o.n + '</b></td><td>' + o.g + '</td><td>' + o.t + '</td><td><span class="chip c-red">' + o.d + (o.d === 1 ? ' Tag' : ' Tage') + '</span></td></tr>'; }).join('') +
    '</tbody></table></div></div>' +
    '<div class="card"><h2>Fälligkeiten nächste 12 Wochen</h2><p class="small mute">Personen pro Kalenderwoche</p><div class="cols">' + DUE_WEEKS.map(function (v, i) { return '<div><b>' + v + '</b><i class="' + (v >= 25 ? 'hi' : '') + '" style="height:' + (v / mx * 100) + '%"></i><span>KW' + wk[i] + '</span></div>'; }).join('') + '</div><p class="small mute" style="margin-top:12px">Spitzen in KW 1 und KW 6: Security und Winter Ops laufen bei vielen gleichzeitig ab.</p></div></div>';
}
function drawTrend() {
  var svg = $('#trend'); if (!svg) return;
  var draw = function () {
    var W = svg.clientWidth || 600, H = 220, pl = 34, pr = 14, pt = 18, pb = 28, mn = 85, mx = 100;
    var X = function (i) { return pl + (W - pl - pr) * i / (TREND.length - 1); }, Y = function (v) { return pt + (H - pt - pb) * (1 - (v - mn) / (mx - mn)); };
    var d = TREND.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
    var last = TREND.length - 1;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '<defs><linearGradient id="tga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky);stop-opacity:.25"/><stop offset="1" style="stop-color:var(--sky);stop-opacity:0"/></linearGradient></defs>' +
      [85, 90, 95, 100].map(function (v) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" style="stroke:var(--line)"/><text x="' + (pl - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="11.5" style="fill:var(--mute)">' + v + '</text>'; }).join('') +
      '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(95) + '" y2="' + Y(95) + '" stroke="#8a8a8a" stroke-dasharray="5 5"/><text x="' + (pl + 6) + '" y="' + (Y(95) - 6) + '" font-size="12" font-weight="700" fill="#8a8a8a">Ziel 95 %</text>' +
      '<path d="' + d + ' L' + X(last) + ' ' + (H - pb) + ' L' + X(0) + ' ' + (H - pb) + ' Z" fill="url(#tga)"/><path d="' + d + '" fill="none" style="stroke:var(--sky)" stroke-width="2.5" stroke-linejoin="round"/>' +
      TREND.map(function (v, i) { return '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="' + (i === last ? 5 : 3) + '" style="fill:var(--card);stroke:var(--sky)" stroke-width="2"/>'; }).join('') +
      TREND_M.map(function (m, i) { return '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" style="fill:var(--mute)">' + m + '</text>'; }).join('') +
      '<text x="' + (X(last) - 10) + '" y="' + (Y(TREND[last]) - 12) + '" text-anchor="end" font-size="13" font-weight="800" style="fill:var(--ink)">93 %</text>';
  };
  draw();
  if (window.__ro) window.__ro.disconnect();
  window.__ro = new ResizeObserver(draw); window.__ro.observe(svg);
}

var STEP_T = { video: 'Video', slides: 'Folien', manual: 'Manual-Stelle', exercise: 'Übung', test: 'Test' };
function edOf(id) {
  var c = C(id);
  if (!S.adm.ed[id]) S.adm.ed[id] = { type: c.type, every: c.every || 'keine', groups: c.groups.slice(), ff: false, cc: true, off: true, pass: 75, steps: (id === 'winter' ? STEPS : c.fmt.map(function (f) { return { k: f, t: STEP_T[f] + ': ' + c.t, d: '' }; })).map(function (s) { return { k: s.k, t: s.t, d: s.d }; }) };
  return S.adm.ed[id];
}
var ENTRA = [['Crew-Cockpit', 'Cockpit'], ['Crew-Kabine', 'Kabine'], ['Ground-Ops', 'Ground'], ['Technik', 'Technik'], ['Verwaltung', 'Verwaltung']];
function ssoCard() {
  var gp = function (n) { return GROUPS.filter(function (g) { return g.n === n; })[0].p; };
  return '<div class="sh"><h2>Anmeldung und Benutzer</h2></div><div class="g2">' +
    '<div class="card"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="tile sm">' + MSLOGO + '</span><div style="flex:1;min-width:180px"><b>Microsoft Entra ID</b><p class="small mute">früher Azure AD · Single Sign-on</p></div><span class="chip c-grn">Verbunden</span></div>' +
    '<dl class="kv"><dt>Anmeldung</dt><dd>Mit dem Firmenkonto, Mehrfaktor über eure IT</dd><dt>Benutzer</dt><dd>600 synchronisiert, automatisch über SCIM</dd><dt>Letzter Abgleich</dt><dd>Heute, ' + S.sync + '</dd><dt>Neueintritte</dt><dd>Bekommen ihre Pflichttrainings am ersten Tag</dd><dt>Austritte</dt><dd>Zugang sofort gesperrt, Nachweise bleiben archiviert</dd></dl>' +
    '<div class="acts" style="margin:0"><button class="btn s sm" id="ssync">' + ic('hist') + ' Jetzt abgleichen</button></div></div>' +
    '<div class="card"><h3>Gruppen aus Entra ID</h3><p class="small mute" style="margin-top:4px">Wer in einer Gruppe ist, bekommt automatisch die Trainings dieser Zielgruppe.</p>' +
    '<div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>Entra-Gruppe</th><th>Zielgruppe</th><th>Personen</th></tr></thead><tbody>' +
    ENTRA.map(function (e) { return '<tr><td><b>' + e[0] + '</b></td><td>' + e[1] + '</td><td>' + gp(e[1]) + '</td></tr>'; }).join('') +
    '</tbody></table></div><p class="small mute" style="margin-top:10px">Rollen: Die Gruppe <b>Crew-Training</b> bearbeitet Inhalte, Vorgesetzte sehen die Compliance ihrer Gruppe.</p></div></div>';
}
function content() {
  var id = S.adm.course, c = C(id), E = edOf(id);
  var opt = function (arr, cur) { return arr.map(function (v) { return '<option' + (v === cur ? ' selected' : '') + '>' + v + '</option>'; }).join(''); };
  var list = '<div class="card" style="padding:12px"><div class="clist">' + COURSES.map(function (x) { return '<button data-ed="' + x.id + '" class="' + (x.id === id ? 'on' : '') + '">' + cv(x) + '<span><b>' + x.t + '</b><small>' + x.type + ' · ' + x.groups.join(', ') + '</small></span></button>'; }).join('') + '</div></div>';
  var steps = '<div class="est" id="est">' + E.steps.map(function (s, i) {
    return '<div class="es' + (s.isNew ? ' new' : '') + '"><span class="mv"><button data-mv="' + i + ':-1" aria-label="Nach oben"' + (i === 0 ? ' disabled' : '') + '>' + ic('up') + '</button><button data-mv="' + i + ':1" aria-label="Nach unten"' + (i === E.steps.length - 1 ? ' disabled' : '') + '>' + ic('down') + '</button></span><span class="n">' + ic(FMT_IC[s.k] || 'doc') + '</span><span><b>' + esc(s.t) + '</b><small>' + STEP_T[s.k] + (s.d ? ' · ' + esc(s.d) : '') + '</small></span><button class="x" data-rm="' + i + '" aria-label="Schritt entfernen">' + ic('trash') + '</button></div>';
  }).join('') + '</div>';
  var ups = S.adm.uploads.filter(function (u) { return u.c === id; }).map(function (u) {
    return '<div class="up" id="up' + u.id + '"><span class="n" style="color:var(--sky)">' + ic(u.k === 'video' ? 'video' : 'slides') + '</span><span><b>' + esc(u.name) + '</b><div class="bar" style="margin:6px 0 4px"><i style="width:' + u.p + '%"></i></div><small class="mute">' + upText(u) + '</small></span></div>';
  }).join('');
  var editor = '<div class="card"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="width:120px;border-radius:12px;overflow:hidden">' + cv(c) + '</div><div style="flex:1;min-width:200px"><span class="chip c-grn">Veröffentlicht</span><h2 style="margin-top:6px">' + c.t + '</h2><p class="small mute">Zuletzt geändert am 04.12.2026 durch Crew Training</p></div><button class="btn s" data-course="' + id + '">' + ic('eye') + ' Vorschau</button></div>' +
    '<div class="fg"><label>Typ<select id="edtype">' + opt(['Recurrent', 'Einmalig', 'Freiwillig'], E.type) + '</select></label><label>Gültigkeit<select id="edevery">' + opt(['6 Monate', '12 Monate', '24 Monate', '36 Monate', 'keine'], E.every) + '</select></label><label>Erinnerungen<select>' + opt(['60, 30 und 7 Tage vorher', '30 und 7 Tage vorher', 'nur am Fälligkeitstag'], '60, 30 und 7 Tage vorher') + '</select></label></div>' +
    '<p class="small" style="font-weight:600;color:var(--mute);margin-bottom:6px">Zielgruppen</p><div class="tgl">' + ['Alle', 'Cockpit', 'Kabine', 'Ground', 'Technik', 'Verwaltung'].map(function (g) { return '<button data-grp="' + g + '" class="' + (E.groups.indexOf(g) >= 0 ? 'on' : '') + '" aria-pressed="' + (E.groups.indexOf(g) >= 0) + '">' + g + '</button>'; }).join('') + '</div>' +
    '<div class="fg"><div class="swr"><button class="sw' + (E.ff ? ' on' : '') + '" data-swt="ff" aria-pressed="' + E.ff + '" aria-label="Vorspulen erlauben"></button> Vorspulen in Videos erlauben</div><div class="swr"><button class="sw' + (E.cc ? ' on' : '') + '" data-swt="cc" aria-pressed="' + E.cc + '" aria-label="Untertitel"></button> Untertitel automatisch erzeugen</div><div class="swr"><button class="sw' + (E.off ? ' on' : '') + '" data-swt="off" aria-pressed="' + E.off + '" aria-label="Offline"></button> Offline auf dem iPad verfügbar</div>' +
    '<label>Bestehensgrenze Test<span class="sl2"><input type="range" id="edpass" min="50" max="100" step="5" value="' + E.pass + '"><b id="edpassv" style="color:var(--ink)">' + E.pass + ' %</b></span></label></div>' +
    '<h3 style="margin:18px 0 10px">Ablauf des Trainings</h3>' + steps +
    '<div class="addr"><span class="small mute" style="align-self:center">Schritt hinzufügen:</span>' + ['video', 'slides', 'manual', 'exercise', 'test'].map(function (k) { return '<button class="btn s sm" data-add="' + k + '">' + ic('plus') + ' ' + STEP_T[k] + '</button>'; }).join('') + '</div>' +
    '<div class="drop" id="drop">' + ic('upload') + '<p style="margin-top:6px"><b>Video oder PowerPoint hierher ziehen</b> oder <label for="file">Datei auswählen</label></p><p class="small mute">MP4, MOV, PPTX, PDF. Videos werden für Web und iPad optimiert, PowerPoints automatisch in Folien umgewandelt.</p><input type="file" id="file" class="hide" accept=".mp4,.mov,.m4v,.ppt,.pptx,.pdf,.key" multiple></div><div class="upl">' + ups + '</div>' +
    '<div class="pnav" style="margin-top:18px"><span class="small mute">Änderungen gelten ab der nächsten Zuweisung. Bereits erworbene Nachweise bleiben gültig.</span><button class="btn p" id="edsave">Änderungen speichern</button></div></div>';
  return '<div class="ph"><div>' + admTabs('content') + '<h1>Inhalte und Regeln</h1><p class="mute">Trainings zusammenstellen, Material hochladen, Zielgruppen und Gültigkeit festlegen.</p></div></div>' +
    '<div class="ed">' + list + editor + '</div>' + fbAdmin(c) +
    '<div class="sh"><h2>Regeln für wiederkehrende Trainings</h2><button class="btn s sm" id="newrule">' + ic('plus') + ' Neue Regel</button></div>' +
    '<div class="card" style="padding:6px 14px"><div class="scroll"><table class="stack"><thead><tr><th>Training</th><th>Intervall</th><th>Zielgruppe</th><th>Erneuerbar</th><th>Erinnerungen</th></tr></thead><tbody>' +
    RULES.map(function (r) { return '<tr><td><b>' + r.t + '</b></td><td>' + r.every + '</td><td>' + r.g + '</td><td>' + r.win + ' vor Ablauf</td><td>' + r.rem + '</td></tr>'; }).join('') + '</tbody></table></div></div>' + ssoCard();
}
function upText(u) {
  if (u.p < 45) return 'Wird hochgeladen … ' + Math.round(u.p) + ' %';
  if (u.p < 100) return u.k === 'video' ? 'Video wird für Web und iPad optimiert, Untertitel werden erzeugt …' : 'PowerPoint wird in Folien umgewandelt …';
  return u.k === 'video' ? 'Fertig: Video bereit, Untertitel erzeugt' : 'Fertig: 12 Folien erkannt, Sprechernotizen übernommen';
}
var upSeq = 0;
function addUploads(files) {
  Array.prototype.forEach.call(files, function (f) {
    var k = /\.(mp4|mov|m4v)$/i.test(f.name) ? 'video' : 'slides';
    var u = { id: ++upSeq, c: S.adm.course, name: f.name, k: k, p: 0 };
    S.adm.uploads.push(u);
    var h = setInterval(function () {
      u.p = Math.min(100, u.p + 3 + Math.random() * 5);
      var el = $('#up' + u.id);
      if (el) { el.querySelector('.bar i').style.width = u.p + '%'; el.querySelector('small').textContent = upText(u); }
      if (u.p >= 100) {
        clearInterval(h);
        var E = edOf(u.c);
        E.steps.forEach(function (s) { s.isNew = false; });
        E.steps.splice(Math.max(0, E.steps.length - 1), 0, { k: k, t: (k === 'video' ? 'Video: ' : 'Folien: ') + u.name.replace(/\.[^.]+$/, ''), d: k === 'video' ? 'neu hochgeladen' : '12 Folien', isNew: true });
        if (S.route === 'content' && S.adm.course === u.c) render();
        toast(u.name + ' ist bereit und wurde als Schritt eingefügt', 'check');
      }
    }, 120);
  });
  render();
}

/* ---------- Anmeldung (Microsoft Entra ID, im Prototyp simuliert) ---------- */
var MSLOGO = '<svg viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>';
function loginHtml() {
  return '<div class="lg-art' + (photo('login') ? '' : ' na') + '">' + (photo('login') ? '<img class="lg-img" src="' + photo('login') + '" alt="">' : '') + '<div class="lg-brand"><span class="lm' + (window.BRAND && BRAND.logo ? ' wide' : '') + '">' + brandMark(24) + '</span><span>Crew Academy</span></div>' +
    '<div><h1>Was muss ich tun, und bis wann?</h1><p>Alle E-Learnings und Nachweise an einem Ort. Für Cockpit, Kabine, Ground und Technik.</p></div></div>' +
    '<div class="lg-form"><div><p class="lg-eb">Interne Lernplattform</p><h2 id="lgh">Willkommen</h2><p class="mute" style="margin-top:8px">Melde dich mit deinem Firmenkonto an.</p></div>' +
    '<button class="ms" id="mslogin">' + MSLOGO + '<span>Mit Microsoft anmelden</span></button>' +
    '<div class="lg-note">' + ic('lock') + '<span>Anmeldung über euer Firmenkonto (Microsoft Entra ID, früher Azure AD). Kein eigenes Passwort, die Mehrfaktor-Anmeldung eurer IT gilt auch hier. Im Prototyp simuliert.</span></div>' +
    '<ul class="lg-feat"><li>' + ic('users') + 'Rollen und Zielgruppen kommen automatisch aus euren Entra-Gruppen</li><li>' + ic('shield') + 'Wer austritt, verliert den Zugang sofort</li><li>' + ic('download') + 'E-Learnings auch offline auf dem iPad</li></ul></div>';
}
function showLogin() {
  var el = $('#login');
  if (!el) { el = document.createElement('div'); el.className = 'login'; el.id = 'login'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lgh'); document.body.appendChild(el); }
  el.innerHTML = loginHtml(); el.scrollTop = 0;
  document.documentElement.classList.add('locked');
}
function doLogin(b) {
  b.disabled = true; b.innerHTML = '<span class="spin"></span><span>Anmeldung läuft …</span>';
  setTimeout(function () {
    S.authed = true; try { sessionStorage.setItem('ca-auth', '1'); } catch (x) { }
    var l = $('#login'); if (l) l.remove(); document.documentElement.classList.remove('locked');
    go('home'); toast('Angemeldet mit Microsoft Entra ID', 'check');
  }, 1300);
}
function doLogout() {
  S.authed = false; try { sessionStorage.removeItem('ca-auth'); } catch (x) { }
  closePops(); $('#side').classList.remove('open'); $('#scrim').classList.remove('on');
  showLogin();
}

/* ---------- Sidebar, Suche, Benachrichtigungen ---------- */
var NAV_L = [['home', 'home', 'Start'], ['trainings', 'cap', 'Trainings'], ['catalog', 'grid', 'Katalog'], ['records', 'award', 'Nachweise']];
var NAV_A = [['compliance', 'chart', 'Compliance'], ['content', 'sliders', 'Inhalte und Regeln']];
/* ---------- Rollen für die Präsentation ---------- */
var ROLES = { pilot: { l: 'Pilot', i: 'plane' }, kabine: { l: 'Kabine', i: 'users' }, leitung: { l: 'Training-Leitung', i: 'chart' } };
var RS = {}, CF = ['mine', 'due', 'done', 'until', 'prog'];
function snapRole() {
  var me = {}, cs = {};
  for (var k in ME) me[k] = ME[k];
  COURSES.forEach(function (c) { var o = {}; CF.forEach(function (f) { if (c[f] !== undefined) o[f] = c[f]; }); cs[c.id] = o; });
  return { me: me, courses: cs, ext: EXTERNAL, ses: SESSIONS, notif: NOTIF, log: S.log };
}
function fromDef(d) { return { me: d.me, courses: d.courses, ext: d.ext.slice(), ses: d.ses.slice(), notif: d.notif.slice(), log: d.log.slice() }; }
function applyRole(r) {
  RS[S.role] = snapRole();
  var x = RS[r] || fromDef(ROLE_DEF[r]);
  for (var k in x.me) ME[k] = x.me[k];
  COURSES.forEach(function (c) { CF.forEach(function (f) { delete c[f]; }); var o = x.courses[c.id] || {}; for (var f in o) c[f] = o[f]; });
  EXTERNAL = x.ext; SESSIONS = x.ses; NOTIF = x.notif; S.log = x.log;
  S.role = r; S.notifSeen = false; S.trTab = 'open'; S.adm.sel = {}; S.sx = null;
  if (!$('#bell .dot')) { var dot = document.createElement('span'); dot.className = 'dot'; $('#bell').appendChild(dot); }
}
function setRole(r) {
  menuOpen(false); closePops();
  if (!ROLES[r] || r === S.role) return;
  applyRole(r);
  toast('Ansicht: ' + ROLES[r].l + ' · ' + ME.name + ', ' + ME.role, ROLES[r].i);
  go('home');
}
function roleBtns() {
  return Object.keys(ROLES).map(function (k) { var on = k === S.role; return '<button data-role="' + k + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + ic(ROLES[k].i) + '<span>' + ROLES[k].l + '</span></button>'; }).join('');
}
function side() {
  var act = { course: 'trainings', player: 'trainings' }[S.route] || S.route;
  var cnt = { trainings: openC().length };
  var cur = function (x) { return act === x[0] ? ' class="on" aria-current="page"' : ''; };
  var a = function (x, icon) { return '<a href="#' + x[0] + '"' + cur(x) + '>' + (icon ? ic(x[1]) : '') + '<span>' + x[2] + '</span>' + (cnt[x[0]] ? '<span class="cnt">' + cnt[x[0]] + '</span>' : '') + '</a>'; };
  var adm = act === 'compliance' || act === 'content';
  var lead = S.role === 'leitung';
  $('#tnav').innerHTML = NAV_L.map(function (x) { return a(x); }).join('') + (lead ? '<span class="tadm"><span class="tsep" aria-hidden="true"></span><a href="#compliance"' + (adm ? ' class="on" aria-current="page"' : '') + '><span>Verwaltung</span></a></span>' : '');
  $('#tabbar').innerHTML = (lead ? [['home', 'home', 'Start'], ['compliance', 'chart', 'Compliance'], ['content', 'sliders', 'Inhalte'], ['trainings', 'cap', 'Trainings']] : [['home', 'home', 'Start'], ['trainings', 'cap', 'Trainings'], ['catalog', 'grid', 'Katalog'], ['records', 'award', 'Nachweise']]).map(function (x) { return a(x, true); }).join('') +
    '<button id="menub2" aria-label="Mehr: Profil und weitere Seiten" aria-controls="side">' + ic('menu') + '<span>Mehr</span></button>';
  $('#side').innerHTML = '<div class="mh"><span class="av">' + ME.name[0] + '</span><span><b>' + ME.name + '</b><small>' + ME.role + ' · ' + ME.base + '</small></span></div>' +
    '<div class="rsw"><div class="mg">Ansicht als (Präsentation)</div><div class="rsw-b" role="group" aria-label="Ansicht als">' + roleBtns() + '</div></div>' +
    '<nav aria-label="Alle Seiten"><div class="mg">Lernen</div>' + NAV_L.map(function (x) { return a(x, true); }).join('') + (lead ? '<div class="mg">Training-Abteilung</div>' + NAV_A.map(function (x) { return a(x, true); }).join('') : '') + '</nav>' +
    '<div class="offl3">' + ic('download') + '<span><b id="offchip"></b><br>' + 'Deine offenen E-Learnings</span></div>' +
    '<button class="lo3" id="logout">' + ic('logout') + '<span>Abmelden</span></button>';
  $('#offchip').textContent = 'Auch offline verfügbar';
  $('#menub').textContent = ME.name[0];
  var rs = $('#rolesw');
  if (!rs) { rs = document.createElement('div'); rs.id = 'rolesw'; rs.className = 'rolesw'; rs.setAttribute('role', 'group'); rs.setAttribute('aria-label', 'Präsentation: Ansicht wechseln'); document.body.appendChild(rs); }
  rs.innerHTML = '<span class="rk">Ansicht als</span>' + roleBtns();
}
function menuOpen(on) { $('#side').classList.toggle('open', on); $('#scrim').classList.toggle('on', on); $('#menub').setAttribute('aria-expanded', on); }
function searchRes(q) {
  var ql = q.toLowerCase(), g = [];
  var tr = COURSES.filter(function (c) { return (c.t + ' ' + c.sub).toLowerCase().indexOf(ql) >= 0; }).slice(0, 5).map(function (c) { return '<button data-course="' + c.id + '">' + ic('cap') + '<span>' + hl(c.t, q) + '<small>' + c.type + ' · ' + c.groups.join(', ') + '</small></span></button>'; });
  var mn = [];
  MANUALS.forEach(function (m) { m.toc.forEach(function (ch) { ch.secs.forEach(function (s) { var txt = s.no + ' ' + s.h + ' ' + s.p.map(function (p) { return typeof p === 'string' ? p : p.now; }).join(' '); if (txt.toLowerCase().indexOf(ql) >= 0) mn.push('<button data-open-man="' + m.id + '" data-sec="' + s.no + '">' + ic('book') + '<span>' + m.n + ' ' + s.no + ' · ' + hl(s.h, q) + '<small>' + m.full + ', Rev. ' + m.rev + '</small></span></button>'); }); }); });
  var vi = [];
  FLOW.forEach(function (x) { (x.split || [x]).forEach(function (y) { if (y.t.toLowerCase().indexOf(ql) >= 0) vi.push('<button data-vnode="' + y.id + '">' + ic('route') + '<span>' + hl(y.t, q) + '<small>Ablauf Enteisung</small></span></button>'); }); });
  WALK.forEach(function (w) { if (w.t.toLowerCase().indexOf(ql) >= 0) vi.push('<button data-vwk="' + w.id + '">' + ic('plane') + '<span>' + hl(w.t, q) + '<small>Walkaround E195-E2, Punkt ' + w.id + '</small></span></button>'); });
  if (tr.length) g.push('<h4>Trainings</h4>' + tr.join(''));
  return g.join('') || '<p class="small mute" style="padding:10px">Keine Treffer für „' + esc(q) + '“.</p>';
}
var NOTIF = [
  { i: 'snow', c: 'c-red', t: 'Winter Operations ist in 8 Tagen fällig', s: 'Heute, 07:00', a: 'data-course="winter"' },
  { i: 'cal', c: 'c-amb', t: 'SEP-Präsenztag am 14.01.: Vorbereitung bis 11.01. abschliessen', s: 'Gestern, 18:00', a: 'data-go="trainings" data-sx="sepday"' },
  { i: 'spark', c: 'c-sky', t: 'Neu im Katalog: Lithium-Batterie-Brand an Bord', s: 'Vor 2 Tagen', a: 'data-course="lith"' }
];
function closePops() { $('#notif').classList.add('hide'); $('#tres').classList.add('hide'); $('#sbar').classList.remove('on'); $('#sbtn').setAttribute('aria-expanded', 'false'); }

/* ---------- Video-Engine ---------- */
var FK = []; for (var fi = 0; fi < 70; fi++) FK.push({ x: rnd() * 640, y: rnd() * 380, v: 16 + rnd() * 26, ph: rnd() * 6 });
var raf = null, lastT = 0;
function vPlay(on) {
  var P = S.p;
  if (on && P.t >= VIDEO.dur - .05) P.t = 0;
  P.playing = on;
  if (raf) { cancelAnimationFrame(raf); raf = null; }
  if (on) { lastT = performance.now(); raf = requestAnimationFrame(loop); }
  var b = $('#vplay'); if (b) b.innerHTML = ic(on ? 'pause' : 'play');
  var big = $('#vbig'); if (big) big.classList.toggle('hide', on);
}
function loop(now) {
  var P = S.p, dt = Math.max(0, Math.min(.1, (now - lastT) / 1000)); lastT = now;
  P.t = Math.min(VIDEO.dur, P.t + dt * P.rate); if (P.t > P.max) P.max = P.t;
  vDraw();
  if (P.t >= VIDEO.dur) {
    raf = null; P.playing = false;
    if (!P.done[0]) { P.done[0] = true; toast('Video vollständig angesehen', 'check'); }
    if (S.route === 'player' && P.step === 0) render();
    return;
  }
  raf = requestAnimationFrame(loop);
}
function sa(el, k, v) { if (el) el.setAttribute(k, v); }
function drive(x) { return x < 4 ? 700 : x < 8 ? 700 - 320 * ease((x - 4) / 4) : x < 31 ? 380 : x < 36 ? 380 + 320 * ease((x - 31) / 5) : 700; }
function reach(x) { return x < 8.6 ? 0 : x < 10 ? ease((x - 8.6) / 1.4) : x < 28 ? 1 : x < 30 ? 1 - ease((x - 28) / 2) : 0; }
function arm(n, tx, y, X, Y, e) {
  var px = tx + 40, sx = tx + 10, bx = sx + (X - sx) * e, by = y + (Y - y) * e, l = $('#v-b' + n);
  if (l) { l.setAttribute('x1', px.toFixed(1)); l.setAttribute('y1', y); l.setAttribute('x2', bx.toFixed(1)); l.setAttribute('y2', by.toFixed(1)); l.setAttribute('opacity', 1); }
  sa($('#v-k' + n), 'transform', 'translate(' + (bx - 6).toFixed(1) + ' ' + (by - 6).toFixed(1) + ')'); sa($('#v-k' + n), 'opacity', 1);
  return [bx, by];
}
function vDraw() {
  var P = S.p, t = P.t, d = VIDEO.dur;
  if (!$('#vid')) return;
  $('#vpl').style.width = (t / d * 100) + '%';
  $('#vmx').style.width = ((P.done[0] ? d : P.max) / d * 100) + '%';
  $('#vtime').textContent = tm(t) + ' / ' + tm(d);
  $('#vprog').setAttribute('aria-valuenow', Math.round(t));
  var sub = VIDEO.subs.filter(function (x) { return t >= x[0] && t < x[1]; })[0], sb = $('#vsub');
  sb.textContent = sub ? sub[2] : ''; sb.style.display = (P.cc && sub) ? '' : 'none';
  var ci = 0; VIDEO.chapters.forEach(function (c, i) { if (t >= c.at) ci = i; });
  $$('#vchs button').forEach(function (b, i) { b.classList.toggle('on', i === ci); b.disabled = !P.done[0] && VIDEO.chapters[i].at > P.max + .01; });
  /* Zwei Enteisungsfahrzeuge: anfahren, Ausleger ausfahren, sprühen, zurück */
  var tA = drive(t), tB = drive(t - .6), eA = reach(t), eB = reach(t - .6);
  var env = Math.max(0, Math.min(1, t - 10, 27 - t));
  var Y1 = 112 - 36 * Math.sin((t - 10) * .9) * env, X1 = 309 + (150 - Y1) / 75 * 25;
  var Y2 = 247 + 36 * Math.sin((t - 10) * .9 + 1.3) * env, X2 = 309 + (Y2 - 210) / 75 * 25;
  var kA = arm(1, tA, 95, X1, Y1, eA), kB = arm(2, tB, 265, X2, Y2, eB);
  sa($('#v-t1'), 'transform', 'translate(' + tA.toFixed(1) + ' 95)');
  sa($('#v-t2'), 'transform', 'translate(' + tB.toFixed(1) + ' 265)');
  $$('#vid .bc').forEach(function (b, i) { b.setAttribute('opacity', Math.floor(t * 3 + i * .5) % 2 ? .25 : 1); });
  sa($('#v-snowl'), 'opacity', t < 10 ? 1 : t < 16 ? (1 - (t - 10) / 6).toFixed(2) : 0);
  var orange = t < 10 ? 0 : t < 12 ? .6 * (t - 10) / 2 : t < 17 ? .6 : t < 19 ? .6 * (1 - (t - 17) / 2) : 0;
  var green = t < 18.5 ? 0 : t < 21 ? .55 * (t - 18.5) / 2.5 : .55;
  var fl = $('#v-fluid');
  if (green > 0) { sa(fl, 'fill', '#2fbf71'); sa(fl, 'opacity', green.toFixed(2)); } else { sa(fl, 'fill', '#ff8a1f'); sa(fl, 'opacity', orange.toFixed(2)); }
  var spr = (t >= 10 && t < 17) || (t >= 19 && t < 27), col = t < 18 ? '#ff9a2e' : '#3ad481';
  [[kA, eA], [kB, eB]].forEach(function (m, i) {
    var el = $('#v-m' + (i + 1)), on = spr && m[1] >= 1;
    sa(el, 'cx', m[0][0].toFixed(1)); sa(el, 'cy', m[0][1].toFixed(1)); sa(el, 'fill', col);
    sa(el, 'opacity', on ? (.26 + .06 * Math.sin(t * 7 + i)).toFixed(2) : 0);
  });
  $$('#v-spray .sp').forEach(function (c, i) {
    var k = i % 2, j = (i - k) / 2, K = k ? kB : kA, on = spr && (k ? eB : eA) >= 1;
    var r = ((t * 46 + j * 9.7) % 32) + 3, an = j * 2.39996 + t * .7 + k * 1.1;
    c.setAttribute('cx', (K[0] + Math.cos(an) * r).toFixed(1));
    c.setAttribute('cy', (K[1] + Math.sin(an) * r * .8).toFixed(1));
    c.setAttribute('fill', col);
    c.setAttribute('opacity', on ? ((1 - r / 36) * .95).toFixed(2) : 0);
  });
  $$('#v-flakes .fk').forEach(function (c, i) {
    var f = FK[i], y = (f.y + t * f.v) % 380 - 10, x = f.x + Math.sin(t * .9 + f.ph) * 8;
    c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
  });
  sa($('#v-hot'), 'opacity', t < 18 ? 0 : Math.min(1, (t - 18) / .6));
  var hs = Math.max(0, (t - 18) * 30); $('#v-hott').textContent = pad(Math.floor(hs / 60)) + ':' + pad(Math.floor(hs % 60));
  sa($('#v-code'), 'opacity', t < 31 ? 0 : Math.min(1, (t - 31) / .6));
  var ch = VIDEO.chapters[ci], showCh = t - ch.at < 2.6 && !(ci === 3 && t >= 31);
  sa($('#v-chap'), 'opacity', showCh ? 1 : 0);
  var label = 'Kapitel ' + (ci + 1) + ' · ' + ch.t; $('#v-chapt').textContent = label;
  sa($('#v-chapbg'), 'width', 32 + label.length * 7.4);
}
function vSeek(tt) {
  var P = S.p, lim = P.done[0] ? VIDEO.dur : P.max;
  if (tt > lim + .05) { toast('Vorspulen ist gesperrt, bis du das Video einmal ganz gesehen hast', 'lock'); tt = lim; }
  P.t = Math.max(0, Math.min(VIDEO.dur, tt)); vDraw();
}

/* ---------- Rendern und Routing ---------- */
var VIEWS = { home: home, trainings: trainings, catalog: catalog, course: course, player: player, manuals: manuals, visual: visual, records: records, compliance: compliance, content: content };
var prevRoute = 'home';
function stopAuto() { if (S.vis.auto) { clearInterval(S.vis.auto); S.vis.auto = null; } }
var lastView = '';
var BAND_T = { records: ['Meine Nachweise', 'Trainings, Checks und Lizenzen mit Gültigkeit, jederzeit für Audits abrufbar.'] };
function bandHead() {
  var bi = $('#bandin'), f = $('#view').firstElementChild;
  bi.innerHTML = '';
  if (f && f.matches('.ph, .ptop')) bi.appendChild(f);
  else if (BAND_T[S.route]) bi.innerHTML = '<div class="ph"><div><h1>' + BAND_T[S.route][0] + '</h1><p>' + BAND_T[S.route][1] + '</p></div></div>';
  document.body.setAttribute('data-route', S.route);
}
function viewKey() { return S.route + '|' + (S.route === 'visual' ? S.vis.tab : S.route === 'player' ? S.p.step : ''); }
function keepFocus(fn) {
  var a = document.activeElement, sel = a && a !== document.body && a.closest && a.closest('#view') ? (a.id ? '#' + a.id : a.getAttribute('data-wk') ? '[data-wk="' + a.getAttribute('data-wk') + '"]' : a.getAttribute('data-zone') ? '[data-zone="' + a.getAttribute('data-zone') + '"]' : '') : '';
  fn();
  if (sel) { var n = $('#view ' + sel); if (n && n !== document.activeElement) n.focus({ preventScroll: true }); }
}
function render() {
  if (S.p.playing && !(S.route === 'player' && S.p.step === 0)) vPlay(false);
  if (S.vis.auto && !(S.route === 'visual' && S.vis.tab === 'flow')) stopAuto();
  side();
  var key = viewKey();
  lastView = key;
  $('#view').innerHTML = (VIEWS[S.route] || home)();
  bandHead();
  pageBg();
  if (S.sx) { var se = S.route === 'trainings' && $('#se-' + S.sx); S.sx = null; if (se) { se.classList.add('hl'); setTimeout(function () { se.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80); } }
  if (S.route === 'player' && S.p.step === 0) { vDraw(); if (S.p.playing) vPlay(true); }
  if (S.route === 'compliance') drawTrend();
  if (S.route === 'manuals' && S.man.scroll) {
    S.man.scroll = false;
    var el = $('#s-' + S.man.id + '-' + S.man.sec.replace(/\./g, '-'));
    if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); }
  }
}
function go(r) {
  closePops(); $('#side').classList.remove('open'); $('#scrim').classList.remove('on');
  if (location.hash.slice(1) !== r) { location.hash = r; return; }
  S.route = r; render(); window.scrollTo(0, 0);
}
function fromHash() {
  menuOpen(false);
  var h = location.hash.slice(1);
  prevRoute = S.route;
  S.route = VIEWS[h] && h !== 'manuals' && h !== 'visual' ? h : 'home';
  if ((S.route === 'compliance' || S.route === 'content') && S.role !== 'leitung') { applyRole('leitung'); toast('Ansicht: Training-Leitung · ' + ME.name + ', ' + ME.role, 'chart'); }
  render();
  if (!(S.route === 'manuals' && /s-/.test(document.activeElement && document.activeElement.id || ''))) {
    if (!S.man.jump) window.scrollTo(0, 0);
  }
  S.man.jump = false;
}
function openManual(mid, sec) { S.man.id = mid; S.man.sec = sec; S.man.q = ''; S.man.scroll = true; S.man.jump = true; if (S.route === 'manuals') { render(); } else go('manuals'); }
function playCourse() { S.course = 'winter'; if (S.p.done[4]) S.p.step = 5; else { var i = 0; while (i < 4 && S.p.done[i]) i++; S.p.step = i; } go('player'); }

function completeCourse() {
  var c = C('winter');
  c.done = new Date(TODAY); c.until = D(2027, 12, 31); delete c.due;
  addLog('Winter Operations 2026/27 abgeschlossen', 'Test ' + S.p.score + ' von ' + QUIZ.length + ' · gültig bis 31.12.2027 · Nachweis-ID CA-2026-118274', 'award');
  NOTIF[0] = { i: 'award', c: 'c-grn', t: 'Nachweis für Winter Operations gespeichert', s: 'Gerade eben', a: 'data-go="records"' };
}

/* ---------- Ereignisse ---------- */
document.addEventListener('click', function (e) {
  var t = e.target, b;
  if (!t.closest('#tsearch') && !t.closest('#bellw') && !t.closest('#sbtn')) closePops();
  if ((b = t.closest('[data-role]'))) { setRole(b.getAttribute('data-role')); return; }
  if ((b = t.closest('[data-play]'))) { playCourse(); return; }
  if ((b = t.closest('[data-vt]')) && !t.closest('[data-go]')) { S.vis.tab = b.getAttribute('data-vt'); stopAuto(); render(); return; }
  if ((b = t.closest('[data-go]'))) {
    if (b.hasAttribute('data-vt')) S.vis.tab = b.getAttribute('data-vt');
    if (b.hasAttribute('data-c')) S.course = b.getAttribute('data-c');
    if (b.hasAttribute('data-sx')) S.sx = b.getAttribute('data-sx');
    if (b.hasAttribute('data-ed')) S.adm.course = b.getAttribute('data-ed');
    e.preventDefault(); go(b.getAttribute('data-go')); return;
  }
  if ((b = t.closest('[data-back]'))) { go(prevRoute && ['course', 'player'].indexOf(prevRoute) < 0 ? prevRoute : 'trainings'); return; }
  if ((b = t.closest('[data-course]'))) { S.course = b.getAttribute('data-course'); go('course'); return; }
  if ((b = t.closest('[data-open-man]'))) { openManual(b.getAttribute('data-open-man'), b.getAttribute('data-sec')); closePops(); return; }
  if ((b = t.closest('[data-vnode]'))) { S.vis.tab = 'flow'; S.vis.node = b.getAttribute('data-vnode'); go('visual'); return; }
  if ((b = t.closest('[data-vwk]'))) { S.vis.tab = 'walk'; S.vis.wk = +b.getAttribute('data-vwk'); go('visual'); return; }
  if ((b = t.closest('[data-step]'))) { if (b.disabled) return; S.p.step = +b.getAttribute('data-step'); render(); window.scrollTo(0, 0); return; }
  if ((b = t.closest('[data-next]'))) { if (b.disabled) return; S.p.done[S.p.step] = true; S.p.step++; if (S.p.step === 1) S.p.seen[0] = true; render(); window.scrollTo(0, 0); return; }
  if ((b = t.closest('[data-ch]'))) { if (b.disabled) return; vSeek(VIDEO.chapters[+b.getAttribute('data-ch')].at + .01); return; }
  if ((b = t.closest('[data-sl]'))) { S.p.slide = +b.getAttribute('data-sl'); S.p.seen[S.p.slide] = true; render(); return; }
  if ((b = t.closest('[data-man]'))) { S.man.id = b.getAttribute('data-man'); S.man.q = ''; S.man.diff = false; render(); window.scrollTo(0, 0); return; }
  if ((b = t.closest('[data-sec]')) && S.route === 'manuals') {
    S.man.sec = b.getAttribute('data-sec');
    $$('.toc button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-sec') === S.man.sec); });
    var el = $('#s-' + S.man.id + '-' + S.man.sec.replace(/\./g, '-')); if (el) { el.scrollIntoView({ block: 'start', behavior: 'smooth' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    return;
  }
  if ((b = t.closest('[data-node]'))) { S.vis.node = b.getAttribute('data-node'); render(); return; }
  if ((b = t.closest('[data-vidch]'))) {
    var chn = +b.getAttribute('data-vidch'); S.course = 'winter'; S.p.step = 0;
    var at = VIDEO.chapters[chn].at;
    if (S.p.done[0] || at <= S.p.max) S.p.t = at + .01; else toast('Dieses Kapitel ist nach dem ersten Ansehen frei. Das Video startet am Anfang.', 'lock');
    go('player'); return;
  }
  if ((b = t.closest('[data-star]'))) { var sn = +b.getAttribute('data-star'); S.fb.stars = sn; document.querySelectorAll('[data-star]').forEach(function (x) { var k = +x.getAttribute('data-star'); x.classList.toggle('on', k <= sn); x.setAttribute('aria-checked', String(k === sn)); }); var fs = $('#fbsend'); if (fs) fs.disabled = false; return; }
  if ((b = t.closest('[data-qans]'))) { S.qa.done[+b.getAttribute('data-qans')] = true; toast('Im Prototyp simuliert: Antwort veröffentlicht, die Person bekommt eine Mail', 'mail'); render(); return; }
  if ((b = t.closest('[data-sess]'))) { var ss = SE(b.getAttribute('data-sess')); toast('Im Prototyp simuliert: ' + ss.t + ' am ' + fmt(ss.d) + ' im Kalender eingetragen', 'cal'); return; }
  if ((b = t.closest('[data-zone]'))) { exPick(b.getAttribute('data-zone')); return; }
  if ((b = t.closest('[data-wk]'))) { S.vis.wk = +b.getAttribute('data-wk'); render(); return; }
  if ((b = t.closest('[data-tab]'))) { S.trTab = b.getAttribute('data-tab'); render(); return; }
  if ((b = t.closest('[data-cg]'))) { S.cat.g = b.getAttribute('data-cg'); render(); return; }
  if ((b = t.closest('[data-ct]'))) { S.cat.t = b.getAttribute('data-ct'); render(); return; }
  if ((b = t.closest('[data-ed]'))) { S.adm.course = b.getAttribute('data-ed'); render(); return; }
  if ((b = t.closest('[data-grp]'))) { var E = edOf(S.adm.course), g = b.getAttribute('data-grp'), k = E.groups.indexOf(g); if (k >= 0) E.groups.splice(k, 1); else E.groups.push(g); render(); return; }
  if ((b = t.closest('[data-swt]'))) { var E2 = edOf(S.adm.course), key = b.getAttribute('data-swt'); E2[key] = !E2[key]; render(); return; }
  if ((b = t.closest('[data-mv]'))) { if (b.disabled) return; var E3 = edOf(S.adm.course), pr = b.getAttribute('data-mv').split(':'), i0 = +pr[0], j0 = i0 + (+pr[1]); var tmp = E3.steps[i0]; E3.steps[i0] = E3.steps[j0]; E3.steps[j0] = tmp; E3.steps.forEach(function (s) { s.isNew = false; }); render(); return; }
  if ((b = t.closest('[data-rm]'))) { var E4 = edOf(S.adm.course); var rm = E4.steps.splice(+b.getAttribute('data-rm'), 1)[0]; E4.steps.forEach(function (s) { s.isNew = false; }); render(); toast('Schritt „' + rm.t + '“ entfernt', 'trash'); return; }
  if ((b = t.closest('[data-add]'))) { var E5 = edOf(S.adm.course), kk = b.getAttribute('data-add'); E5.steps.forEach(function (s) { s.isNew = false; }); E5.steps.push({ k: kk, t: STEP_T[kk] + ': neuer Schritt', d: 'Entwurf', isNew: true }); render(); return; }
  if (t.closest('[data-sel]') || t.closest('#selall')) return;

  b = t.closest('button'); if (!b) return;
  var P = S.p;
  switch (b.id) {
    case 'mslogin': doLogin(b); break;
    case 'logout': doLogout(); break;
    case 'ssync': S.sync = pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()); render(); toast('Im Prototyp simuliert: 600 Benutzer aus Entra ID abgeglichen, keine Änderungen', 'users'); break;
    case 'menub': case 'menub2': menuOpen(!$('#side').classList.contains('open')); break;
    case 'sbtn': var sOn = !$('#sbar').classList.contains('on'); $('#sbar').classList.toggle('on', sOn); b.setAttribute('aria-expanded', sOn); if (sOn) $('#tq').focus(); break;
    case 'bell': $('#notif').classList.toggle('hide'); S.notifSeen = true; $('#bell .dot') && $('#bell .dot').remove();
      $('#notif').innerHTML = NOTIF.map(function (n) { return '<button ' + n.a + '><span class="pi ' + n.c + '">' + ic(n.i) + '</span><span>' + n.t + '<small>' + n.s + '</small></span></button>'; }).join(''); break;
    case 'vplay': case 'vbig': vPlay(!P.playing); break;
    case 'vrate': P.rate = P.rate === 1 ? 1.5 : P.rate === 1.5 ? 2 : 1; b.textContent = P.rate + '×'; break;
    case 'vcc': P.cc = !P.cc; b.classList.toggle('off', !P.cc); vDraw(); break;
    case 'vfs': try { var vv = $('#vid'); var pr2 = vv.requestFullscreen ? vv.requestFullscreen() : null; if (pr2 && pr2.catch) pr2.catch(function () { toast('Vollbild ist in dieser Vorschau nicht verfügbar', 'info'); }); } catch (x) { toast('Vollbild ist in dieser Vorschau nicht verfügbar', 'info'); } break;
    case 'sprev': case 'snext': P.slide = Math.max(0, Math.min(SLC.length - 1, P.slide + (b.id === 'snext' ? 1 : -1))); P.seen[P.slide] = true; render(); break;
    case 'snotes': P.notes = !P.notes; render(); break;
    case 'sfs': try { var bs = $('#bigsl'); var pr3 = bs.requestFullscreen ? bs.requestFullscreen() : null; if (pr3 && pr3.catch) pr3.catch(function () { toast('Vollbild ist in dieser Vorschau nicht verfügbar', 'info'); }); } catch (x) { toast('Vollbild ist in dieser Vorschau nicht verfügbar', 'info'); } break;
    case 'exhint': var rest = ZONES.filter(function (z) { return !P.found[z.id]; })[0]; if (rest) { P.hint = rest.id; keepFocus(render); } break;
    case 'leadrem': S.lead.reminded = true; toast('Im Prototyp simuliert: Erinnerung an ' + (WINTER_ST[0].n + WINTER_ST[1].n - WINTER_ST[0].d - WINTER_ST[1].d) + ' Personen gesendet', 'mail'); render(); break;
    case 'fbsend': S.fb.sent.winter = true; toast('Danke! Dein Feedback geht anonym an die Training-Abteilung.', 'check'); render(); break;
    case 'qask': S.qa.open = S.course; render(); setTimeout(function () { var q = $('#qtext'); if (q) q.focus(); }, 30); break;
    case 'qcancel': S.qa.open = false; render(); break;
    case 'qsend': var qt = $('#qtext'), qv = qt ? qt.value.trim() : ''; if (!qv) { toast('Bitte zuerst eine Frage eingeben.', 'info'); break; } (S.qa.mine[S.course] = S.qa.mine[S.course] || []).push({ q: qv, d: fmt(TODAY) }); S.qa.open = false; toast('Frage gesendet. Die Antwort kommt hierher und per Mail.', 'mail'); render(); break;
    case 'exreset': P.found = {}; P.wrong = {}; P.hint = null; P.done[2] = false; keepFocus(render); break;
    case 'qsub':
      if (Object.keys(P.ans).length < QUIZ.length) { toast('Bitte alle Fragen beantworten', 'info'); break; }
      P.score = QUIZ.filter(function (q, i) { return P.ans[i] === q.a; }).length; P.sub = true;
      if (P.score >= 3 && !P.done[4]) { P.done[4] = true; completeCourse(); toast('Bestanden. Nachweis gespeichert.', 'award'); }
      render(); break;
    case 'qretry': P.sub = false; P.ans = {}; render(); window.scrollTo(0, 0); break;
    case 'ccopy': copy('Trainingsnachweis\n' + ME.name + ', ' + ME.role + '\nWinter Operations 2026/27\nAbgeschlossen: ' + fmt(TODAY) + '\nGültig bis: 31.12.2027\nNachweis-ID: CA-2026-118274', 'Nachweis kopiert'); break;
    case 'rcopy': copy(COURSES.filter(function (c) { return c.mine; }).map(function (c) { return c.t + '\t' + (c.until ? 'gültig bis ' + fmt(c.until) : 'fällig bis ' + fmt(c.due)); }).join('\n'), 'Übersicht kopiert'); break;
    case 'mdiff': S.man.diff = !S.man.diff; render(); break;
    case 'moff': var mm = M(S.man.id); mm.offline = !mm.offline; render(); toast(mm.offline ? mm.n + ' ist jetzt offline verfügbar' : mm.n + ' wird nicht mehr offline gespeichert', 'download'); break;
    case 'mackb': var m2 = M(S.man.id); m2.ack = true; m2.ackAt = nowStr(); addLog(m2.n + ' Revision ' + m2.rev + ' bestätigt', 'Lesebestätigung', 'book'); NOTIF[1] = { i: 'check', c: 'c-grn', t: m2.n + ' Revision ' + m2.rev + ' bestätigt', s: 'Gerade eben', a: 'data-go="records"' }; render(); toast('Lesebestätigung gespeichert', 'check'); break;
    case 'fauto':
      if (S.vis.auto) { stopAuto(); render(); break; }
      var idx = FLOW_SEQ.indexOf(S.vis.node); if (idx < 0 || idx >= FLOW_SEQ.length - 1) S.vis.node = FLOW_SEQ[0];
      S.vis.auto = setInterval(function () { var k2 = FLOW_SEQ.indexOf(S.vis.node); if (k2 >= FLOW_SEQ.length - 1) { stopAuto(); } else { S.vis.node = FLOW_SEQ[k2 + 1]; } if (S.route === 'visual') render(); }, 2400);
      render(); break;
    case 'fprev': case 'fnext': stopAuto(); var k3 = FLOW_SEQ.indexOf(S.vis.node); if (k3 < 0) k3 = 2; S.vis.node = FLOW_SEQ[Math.max(0, Math.min(FLOW_SEQ.length - 1, k3 + (b.id === 'fnext' ? 1 : -1)))]; render(); break;
    case 'wok': S.vis.ok[S.vis.wk] = true; var nx2 = WALK.filter(function (w) { return !S.vis.ok[w.id]; })[0]; if (nx2) S.vis.wk = nx2.id; else toast('Walkaround vollständig', 'check'); render(); break;
    case 'wwin': S.vis.winter = !S.vis.winter; render(); break;
    case 'remind': var n2 = Object.keys(S.adm.sel).filter(function (k) { return S.adm.sel[k]; }).length; S.adm.sel = {}; render(); toast('Im Prototyp simuliert: ' + n2 + ' Erinnerungen würden jetzt per Mail und Push verschickt', 'mail'); break;
    case 'csv': copy('Name;Gruppe;Training;Tage überfällig\n' + OVERDUE.map(function (o) { return [o.n, o.g, o.t, o.d].join(';'); }).join('\n'), 'CSV kopiert'); break;
    case 'audit': toast('Im Prototyp simuliert: Bericht mit allen Nachweisen und Zeitstempeln als PDF', 'download'); break;
    case 'ical': toast('Im Prototyp simuliert: Kalender-Abo für deine Fälligkeiten', 'cal'); break;
    case 'edsave': toast('Gespeichert. Im Prototyp nur in dieser Sitzung.', 'check'); break;
    case 'newrule': toast('Im Prototyp nicht umgesetzt', 'info'); break;
  }
});
function copy(text, msg) {
  try { navigator.clipboard.writeText(text).then(function () { toast(msg, 'copy'); }, function () { toast('Kopieren ist in dieser Vorschau nicht erlaubt', 'info'); }); }
  catch (x) { toast('Kopieren ist in dieser Vorschau nicht erlaubt', 'info'); }
}
document.addEventListener('change', function (e) {
  var t = e.target;
  if (t.name && /^q\d$/.test(t.name)) { S.p.ans[+t.name.slice(1)] = +t.value; return; }
  if (t.id === 'mread') { S.p.read = t.checked; var nb = $('[data-next]'); if (nb) nb.disabled = !t.checked; return; }
  if (t.id === 'mack') { $('#mackb').disabled = !t.checked; return; }
  if (t.hasAttribute('data-sel')) { S.adm.sel[t.getAttribute('data-sel')] = t.checked; render(); return; }
  if (t.id === 'selall') { OVERDUE.forEach(function (_, i) { S.adm.sel[i] = t.checked; }); render(); return; }
  if (t.id === 'file') { if (t.files.length) addUploads(t.files); return; }
  if (t.id === 'edtype') { edOf(S.adm.course).type = t.value; return; }
  if (t.id === 'edevery') { edOf(S.adm.course).every = t.value; return; }
});
document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.id === 'tq') {
    var q = t.value.trim(), r = $('#tres');
    if (q.length < 2) { r.classList.add('hide'); return; }
    r.innerHTML = searchRes(q); r.classList.remove('hide'); return;
  }
  if (t.id === 'edpass') { edOf(S.adm.course).pass = +t.value; $('#edpassv').textContent = t.value + ' %'; return; }
  if (t.id === 'mq' || t.id === 'catq') {
    var pos = t.selectionStart;
    if (t.id === 'mq') S.man.q = t.value; else S.cat.q = t.value;
    render();
    var n = $('#' + t.id); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { }
  }
});
document.addEventListener('keydown', function (e) {
  if ($('#login')) return;
  var tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'textarea' || tag === 'select';
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); $('#sbar').classList.add('on'); $('#sbtn').setAttribute('aria-expanded', 'true'); $('#tq').focus(); return; }
  if (e.key === 'Escape') { closePops(); menuOpen(false); return; }
  if (typing) return;
  if (S.route === 'player' && S.p.step === 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    S.p.slide = Math.max(0, Math.min(SLC.length - 1, S.p.slide + (e.key === 'ArrowRight' ? 1 : -1))); S.p.seen[S.p.slide] = true; render(); return;
  }
  if (S.route === 'player' && S.p.step === 0) {
    if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); vPlay(!S.p.playing); }
    if (e.target.id === 'vprog' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); vSeek(S.p.t + (e.key === 'ArrowRight' ? 5 : -5)); }
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-wk]')) { e.preventDefault(); S.vis.wk = +e.target.getAttribute('data-wk'); render(); }
});
document.addEventListener('submit', function (e) { e.preventDefault(); });
document.addEventListener('click', function (e) {
  var pg = e.target.closest('#vprog'); if (!pg) return;
  var r = pg.getBoundingClientRect(); vSeek((e.clientX - r.left) / r.width * VIDEO.dur);
});
document.addEventListener('dragover', function (e) { var d = e.target.closest && e.target.closest('#drop'); if (d) { e.preventDefault(); d.classList.add('ov'); } });
document.addEventListener('dragleave', function (e) { var d = e.target.closest && e.target.closest('#drop'); if (d) d.classList.remove('ov'); });
document.addEventListener('drop', function (e) { var d = e.target.closest && e.target.closest('#drop'); if (d) { e.preventDefault(); d.classList.remove('ov'); if (e.dataTransfer.files.length) addUploads(e.dataTransfer.files); } });
$('#scrim').addEventListener('click', function () { menuOpen(false); });
$$('[data-ic]').forEach(function (el) { el.outerHTML = ic(el.getAttribute('data-ic')); });
window.addEventListener('hashchange', fromHash);
if (!S.authed) showLogin();
brandApply();
fromHash();
})();
