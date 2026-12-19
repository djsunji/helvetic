/* Icons und Illustrationen (alles inline SVG) */
var IC = {
  star: '<path d="m12 3.2 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  flow: '<rect x="3" y="3" width="7" height="6" rx="1.5"/><rect x="14" y="15" width="7" height="6" rx="1.5"/><path d="M6.5 9v3a2 2 0 0 0 2 2h9v1"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.5 2"/>',
  cal: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
  video: '<path d="m22 8-6 4 6 4z"/><rect x="2" y="6" width="14" height="12" rx="2.5"/>',
  slides: '<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M12 16.5V21M8 21h8"/>',
  test: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>',
  hand: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M12 10.5V4a1.5 1.5 0 0 1 3 0v6.5"/><path d="M15 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5a6 6 0 0 1-5-2.7L3.3 14.6a1.5 1.5 0 0 1 2.4-1.8L9 15.5V8a1.5 1.5 0 0 1 3 0"/>',
  doc: '<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5M15.5 13h-7M15.5 17h-7M10.5 9h-2"/>',
  bookmark: '<path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  diff: '<path d="M8 3v12M16 21V9"/><path d="m5 6 3-3 3 3M13 18l3 3 3-3"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  max: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  cc: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M7 15h4M14 15h3M7 11h2M12 11h5"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="m22 7-10 6L2 7"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  snow: '<path d="M12 2v20M4.9 6.5l14.2 11M4.9 17.5l14.2-11"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2"/>',
  therm: '<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>',
  drop: '<path d="M12 2.7 6.3 8.4a8 8 0 1 0 11.4 0z"/>',
  radio: '<path d="M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4"/><circle cx="12" cy="12" r="2"/>',
  wifioff: '<path d="M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2.3-1.6M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 11 5.1M12 20h.01"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4M12 8h.01"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>'
};
function ic(n, cls) {
  return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';
}
var FMT_IC = { '3d': 'cube', video: 'video', slides: 'slides', exercise: 'hand', manual: 'book', test: 'test' };
var FMT_T = { '3d': 'Interaktives 3D-Modell', video: 'Video', slides: 'Folien', exercise: 'Übung', manual: 'Manual', test: 'Test' };

var _uid = 0;
function uid(p) { return (p || 'u') + (++_uid); }

/* Motive für Kurs-Cover, zentriert um 0,0 */
var MOTIF = {
  shield: function (c) { return '<path d="M0-48 38-33v28C38 22 19 40 0 48-19 40-38 22-38-5v-28z" fill="#fff"/><path d="M-15 0l10 11 21-24" fill="none" stroke="' + c + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'; },
  snow: function () {
    var s = '<g stroke="#fff" stroke-width="6" stroke-linecap="round">';
    for (var i = 0; i < 6; i++) { s += '<g transform="rotate(' + (i * 60) + ')"><path d="M0 0V-46M0-28l-11-10M0-28l11-10M0-14l-8-7M0-14l8-7"/></g>'; }
    return s + '</g><circle r="7" fill="#fff"/>';
  },
  hazard: function () {
    var id = uid('cp');
    var st = '';
    for (var x = -30; x <= 30; x += 7.5) st += '<rect x="' + (x - 2) + '" y="-46" width="4" height="46"/>';
    return '<defs><clipPath id="' + id + '"><path d="M0-46 46 0H-46z"/></clipPath></defs><path d="M0-50 50 0 0 50-50 0z" fill="#fff" stroke="#14202e" stroke-width="3"/><g fill="#14202e" clip-path="url(#' + id + ')">' + st + '</g><text y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#14202e" font-family="Plus Jakarta Sans,sans-serif">9</text><path d="M-6 40h12" stroke="#14202e" stroke-width="2"/>';
  },
  people: function (c) { return '<circle cx="-20" cy="-18" r="15" fill="#fff"/><path d="M-46 34c0-20 12-32 26-32s26 12 26 32z" fill="#fff"/><circle cx="22" cy="-10" r="13" fill="#fff" opacity=".75"/><path d="M0 38c0-17 10-28 22-28s24 11 24 28z" fill="#fff" opacity=".75"/><path d="M-37-18a17 17 0 0 1 34 0" fill="none" stroke="' + c + '" stroke-width="4"/><rect x="-41" y="-22" width="7" height="12" rx="3" fill="' + c + '"/>'; },
  doc: function () { return '<rect x="-30" y="-46" width="62" height="82" rx="6" fill="#fff" opacity=".45" transform="rotate(8)"/><rect x="-36" y="-44" width="62" height="84" rx="6" fill="#fff"/><g stroke="#d4d4d4" stroke-width="4" stroke-linecap="round"><path d="M-24-28h38M-24-16h38M-24-4h30M-24 8h38M-24 20h26"/></g><rect x="-31" y="-9" width="4" height="22" rx="2" fill="#EA1C40"/>'; },
  battery: function (c) { return '<rect x="-40" y="-22" width="72" height="44" rx="9" fill="none" stroke="#fff" stroke-width="6"/><rect x="34" y="-9" width="8" height="18" rx="3" fill="#fff"/><path d="M-2-16-16 3h12l-4 15 16-21H-4z" fill="#fff"/>'; },
  horizon: function () {
    var id = uid('hz');
    return '<defs><clipPath id="' + id + '"><circle r="42"/></clipPath></defs><g clip-path="url(#' + id + ')" transform="rotate(-14)"><rect x="-60" y="-60" width="120" height="60" fill="#fff"/><rect x="-60" y="0" width="120" height="60" fill="#fff" opacity=".45"/><path d="M-60 0h120" stroke="#1a1a1a" stroke-opacity=".35" stroke-width="2"/><g stroke="#1a1a1a" stroke-opacity=".3" stroke-width="2"><path d="M-10-12h20M-6-24h12M-10 12h20"/></g></g><circle r="44" fill="none" stroke="#fff" stroke-width="7"/><path d="M-30 0h18l5 6 5-6M12 0h18" fill="none" stroke="#1a1a1a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
  },
  e2: function (c) { return '<rect x="-50" y="-32" width="56" height="64" rx="12" fill="none" stroke="#fff" stroke-width="5"/><text x="-22" y="10" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" font-family="Plus Jakarta Sans,sans-serif">E1</text><rect x="-4" y="-32" width="56" height="64" rx="12" fill="#fff"/><text x="24" y="10" text-anchor="middle" font-size="24" font-weight="800" fill="' + c + '" font-family="Plus Jakarta Sans,sans-serif">E2</text>'; },
  exit: function () { return '<rect x="-34" y="-44" width="44" height="88" rx="4" fill="none" stroke="#fff" stroke-width="7"/><circle cx="-6" cy="-20" r="7" fill="#fff"/><path d="M-12-6l10 4 6 14M-4 0l-8 16M4 12l8 0" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M18 0h28M34-12l12 12-12 12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; },
  moon: function () { return '<path d="M8-42a42 42 0 1 0 34 60A36 36 0 0 1 8-42z" fill="#fff"/><g fill="#fff"><circle cx="34" cy="-30" r="3"/><circle cx="46" cy="-8" r="2"/><circle cx="22" cy="-46" r="2"/></g>'; },
  lock: function (c) { return '<path d="M-20-4v-14a20 20 0 0 1 40 0v14" fill="none" stroke="#fff" stroke-width="9"/><rect x="-34" y="-6" width="68" height="52" rx="9" fill="#fff"/><circle cy="14" r="7" fill="' + c + '"/><rect x="-3" y="16" width="6" height="14" rx="2" fill="' + c + '"/>'; },
  wifi: function () { return '<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M-44-8a62 62 0 0 1 88 0"/><path d="M-30 8a42 42 0 0 1 60 0"/><path d="M-16 24a22 22 0 0 1 32 0"/></g><circle cy="38" r="6" fill="#fff"/>'; },
  cross: function (c) { return '<circle r="44" fill="#fff"/><path d="M-10-28h20v18h18v20H10v18h-20V10h-18v-20h18z" fill="' + c + '"/>'; },
  cup: function () { return '<path d="M-34-12h52v18a26 26 0 0 1-52 0z" fill="#fff"/><path d="M18-4h6a10 10 0 0 1 0 20h-8" fill="none" stroke="#fff" stroke-width="6"/><rect x="-46" y="34" width="76" height="6" rx="3" fill="#fff"/><g stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"><path d="M-20-22c-6-8 6-12 0-20M-6-22c-6-8 6-12 0-20M8-22c-6-8 6-12 0-20"/></g>'; },
  tug: function () { return '<rect x="-46" y="-8" width="70" height="26" rx="6" fill="#fff"/><path d="M-30-8v-16h24l8 16" fill="#fff" opacity=".8"/><circle cx="-30" cy="22" r="10" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="4"/><circle cx="10" cy="22" r="10" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="4"/><path d="M24 6h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'; },
  wrench: function (c) {
    var s = '<g fill="#fff">';
    for (var i = 0; i < 8; i++) s += '<rect x="-7" y="-46" width="14" height="16" rx="3" transform="rotate(' + (i * 45) + ')"/>';
    return s + '<circle r="34"/></g><circle r="13" fill="' + c + '"/>';
  },
  cable: function () { return '<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M-50-22c20 0 20 20 40 20s20-20 40-20 20 10 20 10"/><path d="M-50 0c20 0 20 20 40 20s20-20 40-20 20 10 20 10" opacity=".75"/><path d="M-50 22c20 0 20 20 40 20s20-20 40-20 20 10 20 10" opacity=".5"/></g>'; }
};

function cover(m, c, par) {
  var id = uid('cg'), cx = par === 'center' ? 160 : 236;
  return '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
    '<rect width="320" height="180" fill="url(#' + id + ')"/>' +
    '<g fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="1.5"><circle cx="' + cx + '" cy="92" r="62"/><circle cx="' + cx + '" cy="92" r="92"/><circle cx="' + cx + '" cy="92" r="122"/><circle cx="' + cx + '" cy="92" r="152"/></g>' +
    '<path d="M0 150 Q80 128 160 142 T320 130 V180 H0z" fill="#000" opacity=".12"/>' +
    '<g transform="translate(' + cx + ' 92)"><g transform="translate(5 7)" opacity=".18">' + MOTIF[m]('#000').replace(/fill="#fff"/g, 'fill="#000"').replace(/stroke="#fff"/g, 'stroke="#000"') + '</g>' + MOTIF[m](c[0]) + '</g></svg>';
}

/* Embraer E195-E2, Draufsicht, massstabsnah (1 m = 8.5 Einheiten), Bugspitze oben */
var PT = {
  fus: 'M180 14 C189 14 193 30 193 54 L193 300 C193 330 187 352 182 367 L178 367 C173 352 167 330 167 300 L167 54 C167 30 171 14 180 14 Z',
  wingL: 'M167 163 L46 219 L31 233 L29 238 L133 214 L167 214 Z',
  wingR: 'M193 163 L314 219 L329 233 L331 238 L227 214 L193 214 Z',
  engL: 'M128 160 Q128 151 137.5 151 Q147 151 147 160 L147 192 L128 192 Z',
  engR: 'M213 160 Q213 151 222.5 151 Q232 151 232 160 L232 192 L213 192 Z',
  hL: 'M169 320 L133 341 L133 351 L169 348 Z',
  hR: 'M191 320 L227 341 L227 351 L191 348 Z',
  fin: 'M178.5 298 L181.5 298 L183 374 L177 374 Z',
  finHit: 'M173 294 L187 294 L188 377 L172 377 Z'
};
function planeTop(mode) {
  var z = mode === 'zones', v = mode === 'video';
  var fill = v ? '#b9c1ca' : 'var(--pf)', stroke = v ? '#6d7884' : 'var(--ps)', fusFill = v ? '#cfd6dd' : 'var(--pf)';
  var P = function (id, d, f) { return z ? '<path class="z" data-z="' + id + '" d="' + d + '"/>' : '<path d="' + d + '" fill="' + (f || fill) + '" stroke="' + stroke + '" stroke-width="1.2" stroke-linejoin="round"/>'; };
  return P('eng', PT.engL, v ? '#98a2ad' : null) + P('eng', PT.engR, v ? '#98a2ad' : null) +
    P('wing', PT.wingL) + P('wing', PT.wingR) + P('hstab', PT.hL) + P('hstab', PT.hR) + P('fus', PT.fus, fusFill) +
    '<path d="M177 40 L183 40 L183 296 L177 296 Z" fill="#fff" opacity="' + (v ? .25 : .45) + '" pointer-events="none"/>' +
    (z ? '<path class="z" data-z="vstab" d="' + PT.fin + '"/><path class="z" data-z="vstab" d="' + PT.finHit + '" style="fill:transparent;stroke:none"/>' : '<path d="' + PT.fin + '" fill="' + (v ? '#E4032E' : 'var(--ps)') + '"/>') +
    '<g fill="none" stroke="' + stroke + '" stroke-width="1" opacity=".75" pointer-events="none"><path d="M167 209 L133 209 L38 232"/><path d="M193 209 L227 209 L322 232"/><path d="M169 344 L135 347"/><path d="M191 344 L225 347"/></g>' +
    '<path d="M172 30 Q180 24 188 30 L186 35 Q180 32 174 35 Z" fill="#2b2f36" pointer-events="none"/>';
}

/* Hero-Bild: Streckennetz ab dem Hub, ohne Flugzeug */
function heroArt() {
  var g = uid('hg'), r = uid('hr');
  var hub = [860, 250], dests = [[600, 110], [700, 360], [960, 90], [1110, 290], [1050, 170], [520, 250], [930, 410], [1170, 120], [760, 40], [1000, 360], [640, 190]];
  var arcs = dests.map(function (d, i) {
    var mx = (hub[0] + d[0]) / 2, my = (hub[1] + d[1]) / 2, dx = d[0] - hub[0], dy = d[1] - hub[1], k = .22 * (i % 2 ? 1 : -1);
    return '<path d="M' + hub[0] + ' ' + hub[1] + ' Q' + (mx - dy * k).toFixed(0) + ' ' + (my + dx * k).toFixed(0) + ' ' + d[0] + ' ' + d[1] + '"' + (i % 3 === 0 ? ' stroke-dasharray="2 7"' : '') + '/>';
  }).join('');
  var grid = '';
  for (var y = 70; y < 440; y += 80) grid += '<path d="M0 ' + y + ' Q600 ' + (y - 40) + ' 1200 ' + y + '"/>';
  for (var x = 80; x < 1200; x += 140) grid += '<path d="M' + x + ' 0 Q' + (x + 40) + ' 220 ' + x + ' 440"/>';
  return '<svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
    '<linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C10226"/><stop offset="1" stop-color="#EA1C40"/></linearGradient>' +
    '<radialGradient id="' + r + '" cx=".72" cy=".55" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="1200" height="440" fill="url(#' + g + ')"/><rect width="1200" height="440" fill="url(#' + r + ')"/>' +
    '<g fill="none" stroke="#fff" stroke-opacity=".07">' + grid + '</g>' +
    '<g class="ha" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round">' + arcs + '</g>' +
    '<g class="ha" fill="#fff">' + dests.map(function (d) { return '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="4.5"/>'; }).join('') + '</g>' +
    '<circle cx="' + hub[0] + '" cy="' + hub[1] + '" r="24" fill="#fff" fill-opacity=".16"/><circle cx="' + hub[0] + '" cy="' + hub[1] + '" r="8" fill="#fff"/>' +
    '<path d="M0 440 L0 392 L90 352 L150 372 L240 318 L320 360 L420 330 L520 372 L600 340 L700 380 L800 350 L900 384 L1000 356 L1100 380 L1200 360 L1200 440 Z" fill="#fff" fill-opacity=".1"/>' +
    '</svg>';
}

/* Lernvideo Enteisung, Vogelperspektive (640x360). Bewegliche Teile über ids. */
function videoScene() {
  var lp = uid('vl');
  var fl = '';
  for (var i = 0; i < 70; i++) fl += '<circle class="fk" r="' + (1 + (i * 37 % 15) / 10).toFixed(1) + '"/>';
  var sp = '';
  for (var j = 0; j < 36; j++) sp += '<circle class="sp" r="2.8"/>';
  var over = function (id, f, o) { return '<g id="' + id + '" fill="' + f + '" opacity="' + o + '"><path d="' + PT.wingL + '"/><path d="' + PT.wingR + '"/><path d="' + PT.hL + '"/><path d="' + PT.hR + '"/><path d="' + PT.fus + '"/></g>'; };
  var truck = function (id, y) {
    return '<g id="' + id + '" transform="translate(700 ' + y + ')"><rect x="0" y="-15" width="70" height="30" rx="5" fill="#2b2f36"/><rect x="2" y="-13" width="19" height="26" rx="4" fill="#f2b705"/><rect x="5" y="-10" width="7" height="20" rx="2" fill="#1d2630"/>' +
      '<rect x="24" y="-12" width="44" height="24" rx="8" fill="#e8ecf0"/><rect x="24" y="-3" width="44" height="3" fill="#ff8a1f"/><rect x="24" y="1" width="44" height="3" fill="#2fbf71"/><rect class="bc" x="13" y="-2" width="5" height="4" rx="1" fill="#ff9a1f"/><circle cx="40" cy="0" r="5.5" fill="#9aa4ae"/></g>';
  };
  var lamp = function (x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="160" ry="120" fill="url(#' + lp + ')"/><circle cx="' + x + '" cy="' + y + '" r="7" fill="#3a434d"/><circle cx="' + x + '" cy="' + y + '" r="3.5" fill="#fff6d0"/>'; };
  var F = 'font-family="Plus Jakarta Sans,sans-serif"';
  return '<svg viewBox="0 0 640 360" aria-label="Animiertes Lernvideo: Enteisung einer Embraer E195-E2 aus der Vogelperspektive">' +
    '<defs><radialGradient id="' + lp + '"><stop offset="0" stop-color="#fff3c4" stop-opacity=".2"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="640" height="360" fill="#141b23"/>' +
    '<rect x="140" y="22" width="340" height="316" rx="6" fill="#18212b" stroke="#fff" stroke-opacity=".22" stroke-dasharray="10 8"/>' +
    '<path d="M0 180 H640" stroke="#e2b007" stroke-width="2.5" opacity=".7"/><path d="M152 162 V198" stroke="#e2b007" stroke-width="4" opacity=".75"/>' +
    '<text x="472" y="330" fill="#fff" fill-opacity=".45" font-size="12" font-weight="700" text-anchor="end" ' + F + '>Enteisungsplatz 2</text>' +
    lamp(80, 60) + lamp(570, 312) +
    '<g transform="translate(150 32) scale(.82) translate(0 360) rotate(-90)">' + planeTop('video') + over('v-snowl', '#fff', 1) + over('v-fluid', '#ff8a1f', 0) + '</g>' +
    '<circle id="v-m1" r="24" opacity="0"/><circle id="v-m2" r="24" opacity="0"/>' +
    '<g id="v-spray">' + sp + '</g>' +
    truck('v-t1', 95) + truck('v-t2', 265) +
    '<line id="v-b1" stroke="#d0d6dc" stroke-width="4" stroke-linecap="round" opacity="0"/><line id="v-b2" stroke="#d0d6dc" stroke-width="4" stroke-linecap="round" opacity="0"/>' +
    '<rect id="v-k1" width="12" height="12" rx="2" fill="#f2b705" opacity="0"/><rect id="v-k2" width="12" height="12" rx="2" fill="#f2b705" opacity="0"/>' +
        '<g id="v-flakes" fill="#fff" opacity=".8">' + fl + '</g>' +
    '<g id="v-hot" opacity="0" transform="translate(470 18)"><rect width="152" height="60" rx="10" fill="#0d1116" fill-opacity=".88" stroke="#2fbf71" stroke-width="1.5"/><text x="14" y="22" fill="#cfd6dd" font-size="11.5" font-weight="600" ' + F + '>Holdover-Zeit läuft</text><text id="v-hott" x="14" y="47" fill="#fff" font-size="22" font-weight="800" ' + F + '>00:00</text><circle cx="132" cy="38" r="7" fill="#2fbf71"/></g>' +
    '<g id="v-code" opacity="0" transform="translate(18 18)"><rect width="244" height="84" rx="10" fill="#0d1116" fill-opacity=".9" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><text x="14" y="22" fill="#cfd6dd" font-size="11.5" font-weight="600" ' + F + '>Funk · Enteisungscrew an Cockpit</text><text x="14" y="48" fill="#fff" font-size="19" font-weight="800" ' + F + '>TYPE IV / 100 / 07:45</text><text x="14" y="70" fill="#e5e5e5" font-size="12.5" ' + F + '>Post de-icing check completed</text></g>' +
    '<g id="v-chap" opacity="0" transform="translate(18 18)"><rect id="v-chapbg" width="240" height="34" rx="17" fill="#fff"/><text id="v-chapt" x="16" y="22" fill="#1a1a1a" font-size="13" font-weight="700" ' + F + '></text></g>' +
    '</svg>';
}

/* Siegel für Zertifikat */
function seal() {
  var p = uid('sp');
  return '<svg class="seal" viewBox="0 0 130 130" aria-hidden="true"><defs><path id="' + p + '" d="M65 65 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0"/></defs>' +
    '<circle cx="65" cy="65" r="62" fill="#E4032E"/><circle cx="65" cy="65" r="56" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>' +
    '<text fill="#fff" font-size="10.5" font-weight="700" font-family="Plus Jakarta Sans,sans-serif" letter-spacing="2"><textPath href="#' + p + '">Crew Academy · Trainingsnachweis · 2026 ·</textPath></text>' +
    '<circle cx="65" cy="65" r="30" fill="#fff"/><path d="M52 66l9 9 18-20" fill="none" stroke="#E4032E" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

/* Logo: Flugbahn zwischen zwei Punkten */
function emblem() {
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#fff"/><path d="M9.5 27.5 Q19 9 30.5 13" fill="none" stroke="#E4032E" stroke-width="4.2" stroke-linecap="round"/><circle cx="30.5" cy="13" r="3.8" fill="#E4032E"/><circle cx="9.5" cy="27.5" r="3.8" fill="#E4032E" fill-opacity=".45"/></svg>';
}
