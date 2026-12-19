"""Baut das PBN-Modell aus djsunji/3dshizzl (pbn/index.html) für die Crew Academy um.
Das Original bleibt unverändert. Aufruf:
  python3 werkzeug/pbn-umbauen.py <pfad-zu-3dshizzl>/pbn/index.html pbn/index.html
Änderungen: Farben Rot/Weiss (immer hell), Schrift Figtree, Marke „Crew Academy“ statt der Marke
von 3dshizzl, eigene Lackierung (weiss, rotes Leitwerk, kein Logo auf Leitwerk und Gondeln)."""
import sys, re
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def sub1(old, new, txt, count=1):
    if old not in txt: raise SystemExit('nicht gefunden: ' + old[:60])
    return txt.replace(old, new, count)

# Kopfzeile und Titel
s = sub1('<a class="ar-brand" href="../">ATPL<b>Ready</b></a>', '<a class="ar-brand" href="../">Crew <b>Academy</b></a>', s)
s = re.sub(r'(<title>[^<]*?)·\s*ATPLReady', r'\1· Crew Academy', s)

# Schriftzug auf dem Rumpf: Wörter aus der Lackierung
a = s.index('function draw(L) {\n    const d = L.title;')
b = s.index('LIVP.title = draw', a)
f = s[a:b].replace("'ATPL'", "(d.w1 || 'ATPL')").replace("'Ready'", "(d.w2 || 'Ready')")
s = s[:a] + f + s[b:]

# Eigene Lackierung
liv = """  { id: 'crew', name: 'Crew Academy', base: LIV.white, ring: '#b9bec3', plate: '#e9ecef', plateL: '#7b8591',
    title: { x: 6.10, yB: 1.01, capH: 0.62, c1: '#E4032E', c2: '#40494F', w1: 'Crew', w2: ' Academy' },
    fin: { base: '#E4032E', paint: f => { const g = f.q.createLinearGradient(0, f.Y(2.2), 0, f.Y(8.0)); g.addColorStop(0, '#b8001f'); g.addColorStop(1, '#ff1f45'); f.q.fillStyle = g; f.q.fillRect(0, 0, f.N, f.N);
      f.q.fillStyle = 'rgba(255,255,255,.92)'; [0.40, 0.52].forEach(t => { f.q.save(); f.q.translate(0, f.N * t); f.q.rotate(-0.42); f.q.fillRect(-f.N, 0, f.N * 3, f.N * 0.035); f.q.restore(); }); } },
    mats: { radom: 0xeff0f1, fairing: 0xe3e6e9, mlg: 0xe3e6e9, shark: 0xE4032E, apu: 0xe6e8ea, nac: null }, logo: null },
"""
s = sub1('const LIVS = [\n', 'const LIVS = [\n' + liv, s)
s = re.sub(r'let LIVI = \d+;', 'let LIVI = 0;', s, count=1)

# three.js (MIT) liegt neben der Seite in pbn/lib, damit sie ohne CDN läuft
s = s.replace('https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js', 'lib/three.min.js')
s = s.replace('https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js', 'lib/OrbitControls.js')

# Farben und Schrift: immer hell, Rot als Akzent
css = """<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style id="crew-academy">
html{color-scheme:light only!important}
:root,html:root,html body{--ar-bg:#F2F3F5!important;--ar-surface:#FFFFFF!important;--ar-border:#E3E5E8!important;--ar-text:#1B2126!important;--ar-muted:#5E676D!important;
--ar-primary:#E4032E!important;--ar-ptext:#FFFFFF!important;--ar-accent-bg:#FDE6EA!important;--ar-good:#117D4A!important;--ar-good-bg:#E2F6EC!important;--ar-warn:#A06000!important;--ar-warn-bg:#FFF3D9!important;
--ar-bad:#B3001F!important;--ar-bad-bg:#FDE4E8!important;--ar-atpl:#1B2126!important;--ar-ready:#E4032E!important;--ar-shadow:0 10px 30px rgba(20,30,45,.12)!important;--ar-glass:rgba(255,255,255,.62)!important;
--ar-font:Figtree,"Segoe UI",system-ui,-apple-system,sans-serif!important}
.ar-head{background:rgba(255,255,255,.62)!important;-webkit-backdrop-filter:blur(22px) saturate(1.8);backdrop-filter:blur(22px) saturate(1.8);border-bottom:1px solid rgba(255,255,255,.7)!important}
.ar-brand{color:#1B2126!important}.ar-brand b{color:#E4032E!important}
</style>
</head>"""
s = sub1('</head>', css, s)
open(out, 'w', encoding='utf-8').write(s)
print('ok', len(s))
