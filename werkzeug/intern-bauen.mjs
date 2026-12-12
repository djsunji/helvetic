#!/usr/bin/env node
/*
  Baut die interne, passwortgeschützte Version des Prototyps als EINE Datei.

  - Fügt styles.css und alle Skripte der Quelle in eine HTML-Datei ein.
  - Ersetzt brand.js durch Logo und Fotos aus einem Ordner (optional).
  - Verschlüsselt das Ergebnis (AES-256-GCM, Schlüssel aus dem Passwort über PBKDF2-SHA-256).
  - Schreibt eine Passwort-Seite, die den Inhalt erst im Browser entschlüsselt.

  Ohne Passwort ist im Repository und auf GitHub Pages nur verschlüsselter Text zu sehen.
  Fotos, Logo und Passwort gehören NICHT ins Repository.

  Aufruf:
    node werkzeug/intern-bauen.mjs --quelle _quelle --passwort-datei PFAD/passwort.txt --aus index.html [--fotos PFAD/fotos]

  Ordner --fotos (alles optional):
    logo.svg oder logo.png   Logo im Kopfbereich und auf der Anmeldeseite
    next.jpg                 Bild der Karte „Als Nächstes“
    walk.jpg                 Walkaround (Kachel auf der Startseite und Seite Abläufe)
    login.jpg                Anmeldeseite
    c-<kurs-id>.jpg          Titelbild eines Kurses, z. B. c-winter.jpg
*/
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { webcrypto as crypto } from 'node:crypto';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1]]);
  return acc;
}, []));
for (const k of ['quelle', 'passwort-datei', 'aus']) {
  if (!args[k]) { console.error('Fehlt: --' + k); process.exit(1); }
}
const SRC = args.quelle;
const password = readFileSync(args['passwort-datei'], 'utf8').trim();
if (password.length < 10) { console.error('Passwort zu kurz (mindestens 10 Zeichen).'); process.exit(1); }

const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
function dataUri(file) {
  const mime = MIME[extname(file).toLowerCase()];
  return 'data:' + mime + ';base64,' + readFileSync(file).toString('base64');
}
function brandJs() {
  if (!args.fotos) return readFileSync(join(SRC, 'brand.js'), 'utf8');
  const brand = { logo: null, photos: {} };
  for (const f of readdirSync(args.fotos).sort()) {
    const ext = extname(f).toLowerCase();
    if (!MIME[ext]) continue;
    const key = basename(f, extname(f));
    if (key === 'logo') brand.logo = dataUri(join(args.fotos, f));
    else brand.photos[key] = dataUri(join(args.fotos, f));
  }
  console.log('Marke: Logo ' + (brand.logo ? 'ja' : 'nein') + ', Fotos: ' + (Object.keys(brand.photos).join(', ') || 'keine'));
  return 'var BRAND = ' + JSON.stringify(brand) + ';\n';
}

// 1. Eine Datei bauen
let html = readFileSync(join(SRC, 'index.html'), 'utf8');
const css = readFileSync(join(SRC, 'styles.css'), 'utf8');
html = html.replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + css + '\n</style>');
html = html.replace(/<script src="([a-z0-9_-]+\.js)"><\/script>/gi, (m, f) => {
  const js = f === 'brand.js' ? brandJs() : readFileSync(join(SRC, f), 'utf8');
  return '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>';
});
html = html.replace(/<meta name="claude:search"[^>]*>\n?/, '');
if (/<script src=|href="styles\.css"/.test(html)) { console.error('Nicht alle Dateien eingefügt.'); process.exit(1); }

// 2. Verschlüsseln
const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const iterations = 600000;
const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(html)));
const b64 = (u) => Buffer.from(u).toString('base64');
const payload = JSON.stringify({ v: 1, s: b64(salt), i: b64(iv), n: iterations, c: b64(ct) });

// 3. Passwort-Seite (mit den neutralen Icons aus der Quelle)
const favLinks = (html.match(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g) || []).join('\n');
const gate = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="robots" content="noindex,nofollow">
<title>Crew Academy · Prototyp</title>
${favLinks}
<style>
:root{color-scheme:light only}
html,body{margin:0;min-height:100%;background:#fff;color:#1a1a1a;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
body{min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:linear-gradient(115deg,#141C25 0%,#22303D 42%,#4D677F 100%)}
body.wait .box{visibility:hidden}
.box{width:100%;max-width:400px;background:#fff;border-radius:24px;padding:32px 28px;box-shadow:0 24px 60px rgba(5,10,18,.45);box-sizing:border-box}
.mk{width:46px;height:46px;border-radius:13px;background:#F3F4F6;display:grid;place-items:center;margin-bottom:18px}
h1{font-size:23px;margin:0 0 6px}
p{margin:0 0 20px;color:#55555f;font-size:15px;line-height:1.45}
label.f{display:block;font-size:13px;font-weight:600;margin-bottom:6px}
input[type=password]{width:100%;box-sizing:border-box;font-size:17px;padding:13px 14px;border:1.5px solid #d4d4db;border-radius:12px;background:#fff;color:#1a1a1a}
input[type=password]:focus{outline:none;border-color:#E4032E;box-shadow:0 0 0 4px rgba(228,3,46,.15)}
.rm{display:flex;gap:9px;align-items:center;margin:14px 0 18px;font-size:14px;color:#3d3d45}
.rm input{width:18px;height:18px;accent-color:#E4032E}
button{width:100%;font-size:16px;font-weight:700;padding:14px;border:0;border-radius:999px;background:#E4032E;color:#fff;cursor:pointer;font-family:inherit}
button:hover{background:#C10226}
button:disabled{opacity:.65;cursor:default}
.err{color:#B00226;font-size:14px;min-height:20px;margin-top:12px}
.ft{margin-top:14px;font-size:12px;line-height:1.45;color:#85858f}
</style>
</head>
<body class="wait">
<form class="box" id="f">
<div class="mk"><svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gkg" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#EE2647"/><stop offset="1" stop-color="#C8022B"/></linearGradient><clipPath id="gkc"><path d="M13 55 L35 9.5 Q35.6 8.5 36.8 8.5 L49.6 8.5 Q51.3 8.5 51 10.2 L44.6 55 Z"/></clipPath></defs><path d="M13 55 L35 9.5 Q35.6 8.5 36.8 8.5 L49.6 8.5 Q51.3 8.5 51 10.2 L44.6 55 Z" fill="url(#gkg)"/><g clip-path="url(#gkc)"><path d="M8 50 L60 21 L60 26.5 L8 55.5 Z" fill="#fff"/><path d="M8 41.5 L60 12.5 L60 15.8 L8 44.8 Z" fill="#fff" opacity=".6"/></g></svg></div>
<h1>Crew Academy</h1>
<p>Interner Prototyp. Gib das Passwort ein, das du bekommen hast.</p>
<label class="f" for="pw">Passwort</label>
<input type="password" id="pw" name="password" autocomplete="current-password" required>
<label class="rm"><input type="checkbox" id="rm"> Auf diesem Gerät merken</label>
<button id="go" type="submit">Öffnen</button>
<div class="err" id="err" role="alert"></div>
<div class="ft">Der Inhalt ist verschlüsselt und wird erst nach Eingabe des Passworts in deinem Browser entschlüsselt.</div>
</form>
<script id="payload" type="application/json">${payload}</script>
<script>
(function () {
  var P = JSON.parse(document.getElementById('payload').textContent), KEY = 'ca-key-' + P.s.slice(0, 12);
  var f = document.getElementById('f'), pw = document.getElementById('pw'), go = document.getElementById('go'), err = document.getElementById('err'), rm = document.getElementById('rm');
  function bytes(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function b64(u) { var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function ready() { document.body.classList.remove('wait'); pw.focus(); }
  function show(html) { document.open(); document.write(html); document.close(); }
  function showLoaded(html) { if (document.readyState === 'complete') show(html); else window.addEventListener('load', function () { setTimeout(function () { show(html); }, 0); }); }
  function decrypt(k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(P.i) }, k, bytes(P.c)).then(function (b) { return new TextDecoder().decode(b); }); }
  if (!window.crypto || !crypto.subtle) { ready(); err.textContent = 'Dieser Browser kann die Seite nicht entschlüsseln. Bitte einen aktuellen Browser verwenden.'; go.disabled = true; return; }
  var raw = null; try { raw = sessionStorage.getItem(KEY) || localStorage.getItem(KEY); } catch (e) { }
  if (raw) {
    crypto.subtle.importKey('raw', bytes(raw), 'AES-GCM', false, ['decrypt']).then(decrypt).then(showLoaded).catch(function () {
      try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch (e) { } ready();
    });
  } else ready();
  f.addEventListener('submit', function (e) {
    e.preventDefault(); err.textContent = ''; go.disabled = true; go.textContent = 'Wird geöffnet …';
    var key;
    crypto.subtle.importKey('raw', new TextEncoder().encode(pw.value.trim()), 'PBKDF2', false, ['deriveKey'])
      .then(function (b) { return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(P.s), iterations: P.n, hash: 'SHA-256' }, b, { name: 'AES-GCM', length: 256 }, true, ['decrypt']); })
      .then(function (k) { key = k; return decrypt(k); })
      .then(function (html) {
        return crypto.subtle.exportKey('raw', key).then(function (r) {
          try { (rm.checked ? localStorage : sessionStorage).setItem(KEY, b64(new Uint8Array(r))); } catch (e) { }
          show(html);
        });
      })
      .catch(function () { err.textContent = 'Das Passwort stimmt nicht.'; go.disabled = false; go.textContent = 'Öffnen'; pw.select(); });
  });
})();
</script>
</body>
</html>
`;
writeFileSync(args.aus, gate);
console.log('Geschrieben: ' + args.aus + ' (' + Math.round(gate.length / 1024) + ' KB, Inhalt ' + Math.round(html.length / 1024) + ' KB)');
