"""Build e2.html for the Crew Academy prototype from Dejan's 3D model (djsunji/3dshizzl, e195-e2/index.html).

Changes: no ATPLReady titles or roundel, red fin with a white Swiss cross, parked on the apron with the gear down,
no page chrome (header, side panel, view buttons), plus a small bridge for the prototype: walkaround checkpoints,
critical-surface picking and postMessage to the surrounding page.
Usage: python3 werkzeug/build_e2.py PATH/TO/3dshizzl/e195-e2/index.html e2.html [--local]
       (--local loads three.js from lib/ instead of the CDN, for offline testing)
"""
import sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
if len(args) != 2:
    raise SystemExit(__doc__)
SRC, out = args
local = '--local' in sys.argv
s = open(SRC, encoding='utf-8').read()


def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit('expected %d, found %d: %r' % (cnt, n, old[:100]))
    s = s.replace(old, new)


def cut_between(start, end):
    """remove from start up to and including end"""
    global s
    i = s.index(start)
    j = s.index(end, i) + len(end)
    s = s[:i] + s[j:]


# ---------------- page head ----------------
rep('<html lang="en">', '<html lang="de" data-theme="light">')
a = s.index('<title>')
b = s.index('</title>') + len('</title>')
s = s[:a] + '<title>Embraer E195-E2 in 3D</title>' + s[b:]
a = s.index('<meta name="claude:search" content="')
b = s.index('>', a) + 1
s = s[:a] + ('<meta name="claude:search" content="3D-Modell einer Embraer E195-E2 auf einem Standplatz, weiss mit rotem '
             'Leitwerk und Schweizerkreuz. Drehen und zoomen, Prüfpunkte des Walkarounds anfahren oder kritische Flächen '
             'antippen. Teil eines Lernplattform-Prototyps.">') + s[b:]

EMBED_CSS = '''<style>
/* Einbettung in Crew Academy: nur das 3D-Bild, ohne Kopfzeile und Panel */
html,body,body.ar-body{height:100%;margin:0;overflow:hidden!important;background:#e9edf1}
#app,#app.ar{display:block!important;height:100%!important;min-height:0!important;padding:0!important}
#stage,#stage.ar-stage{position:fixed!important;inset:0!important;top:0!important;width:auto!important;height:auto!important;min-height:0!important;border:0!important;background:#e9edf1}
#side,#views,#tip,#hud,#info,#sysCard,#foilCard,#stage .hint{display:none!important}
#status{color:#555;font:600 15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
#hs3{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden}
.hs3{position:absolute;width:32px;height:32px;margin:-16px 0 0 -16px;padding:0;border-radius:50%;border:2.5px solid #fff;background:#d52b1e;color:#fff;
 font:800 14px/1 system-ui,-apple-system,"Segoe UI",sans-serif;display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 10px rgb(0 0 0/.35);pointer-events:auto;transition:opacity .25s,transform .2s,background .2s}
.hs3.ok{background:#1e9e5a}
.hs3.on{background:#1a1a1a;transform:scale(1.2)}
.hs3.dim{opacity:.38}
.hs3:focus-visible{outline:3px solid #1a1a1a;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.hs3{transition:none}}
</style>
</head>'''
rep('</head>', EMBED_CSS)

# remove the ATPLReady header bar
cut_between('<header class="ar-head">', '</header>')
rep('<div id="status" class="status">Loading the aircraft …</div>', '<div id="status" class="status">3D-Modell wird geladen …</div>')

# three.js for offline testing
if local:
    rep('https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js', 'lib/three.min.js')
    rep('https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js', 'lib/OrbitControls.js')

# ---------------- script ----------------
rep("statusEl.textContent='The graphics library could not be loaded. Please reload the page.'",
    "(statusEl.textContent='Die 3D-Grafik konnte nicht geladen werden. Bitte die Seite neu laden.',parent.postMessage({e2:1,ev:'error'},'*'))")
rep("statusEl.textContent='WebGL is not available in this browser.'",
    "(statusEl.textContent='3D wird in diesem Browser nicht unterstützt.',parent.postMessage({e2:1,ev:'error'},'*'))")
rep("statusEl.textContent='The model could not be built: '+err.message",
    "(statusEl.textContent='Das 3D-Modell konnte nicht aufgebaut werden.',parent.postMessage({e2:1,ev:'error'},'*'))")

# embed mode from the hash: #walk, #zones or #view
rep("const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;",
    "const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;\n"
    "const EMB={mode:(/^#(walk|zones|view)$/.exec(location.hash)||[0,'view'])[1]};")

# livery: white aircraft, red fin with a white Swiss cross, no titles
rep("tail:mat('#0d1830',{roughness:0.3,metalness:0.12})", "tail:mat('#d52b1e',{roughness:0.32,metalness:0.06})")
a = s.index('/* ---------------- livery: ATPLReady')
b = s.index('\n', a)
s = s[:a] + '/* ---------------- Bemalung: weiss, rotes Seitenleitwerk mit weissem Schweizerkreuz, ohne Schriftzug ---------------- */' + s[b:]
rep('const LOGO={X:38.81,y:7.25,R:1.05};', 'const LOGO={X:38.52,y:6.85,R:1.35};')
a = s.index('function drawTitle(){')
b = s.index('titleTex.needsUpdate=true;}', a) + len('titleTex.needsUpdate=true;}')
s = s[:a] + "function drawTitle(){const c=titleTex.image;c.getContext('2d').clearRect(0,0,c.width,c.height);titleTex.needsUpdate=true;}" + s[b:]
a = s.index('function drawLogo(){')
b = s.index('logoTex.needsUpdate=true;}', a) + len('logoTex.needsUpdate=true;}')
s = s[:a] + ("// Schweizerkreuz: Arme ein Sechstel länger als breit (7 : 6), Kreuz 20 Einheiten breit\n"
             "function drawLogo(){const c=logoTex.image,g=c.getContext('2d'),S=c.width,u=S*0.985/20,o=(S-20*u)/2;g.clearRect(0,0,S,S);"
             "g.fillStyle='#ffffff';g.fillRect(o+7*u,o,6*u,20*u);g.fillRect(o,o+7*u,20*u,6*u);logoTex.needsUpdate=true;}") + s[b:]
a = s.index('// livery titles behind the forward doors on both sides\nfor(const sd of [1,-1]){const m=add(G.skin,fusDecal(')
b = s.index('\n', s.index('\n', a) + 1)
s = s[:a] + '// keine Titel am Rumpf' + s[b:]
rep('// AR roundel on both fin sides; the part behind the hinge line rides on the rudder',
    '// Schweizerkreuz auf beiden Seiten des Seitenleitwerks; der Teil hinter der Ruderachse bewegt sich mit dem Ruder')

# parked on the apron with the gear down (the published page only flies)
rep("const st={env:'studio',dk:0,gear:0,gA:0,", "const st={env:'studio',dk:0,gear:1,gA:1,")
rep("const n=st.night&&mode!=='pof',zrh=false;", "const n=st.night&&mode!=='pof',zrh=true;")
rep("paintSky(n?SKY.night:dk?SKY.flightDark:SKY.flight);", "paintSky(n?SKY.night:SKY.day);")
rep("G_env.visible=false;G_gse.visible=false;G_cloud.visible=true;", "G_env.visible=true;G_gse.visible=true;G_cloud.visible=false;")

# picking: report to the surrounding page instead of opening the info card
rep("const h=pick(e);if(h)select(h);else clearSel();", "embPick(pick(e));")
# hotspots follow the camera
rep("updLabels();updPofLabels();renderer.render(scene,camera);requestAnimationFrame(tick);}",
    "updLabels();updPofLabels();embFrame(now);renderer.render(scene,camera);requestAnimationFrame(tick);}")

BRIDGE = r'''
/* ---------------- Einbettung in Crew Academy: Walkaround-Prüfpunkte, kritische Flächen, Nachrichten an die Seite ---------------- */
// Teile des Modells den kritischen Flächen der Übung zuordnen
const ZMAP={fluegel:'wing',ail:'wing',flap:'wing',slat:'wing',mfs:'wing',gs:'wing',htp:'hstab',elev:'hstab',vtp:'vstab',rud:'vstab',
 rumpf:'fus',radom:'fus',fenster:'fus',cockpitfenster:'fus',fairing:'fus',L1:'fus',L2:'fus',R1:'fus',R2:'fus',cargoF:'fus',cargoA:'fus',owe:'fus',apuex:'fus',eng:'eng',pylon:'eng'};
// Prüfpunkte: Punkt am Flugzeug und Kamera, je als Station X (m ab Nase), Höhe y, seitlich z (rechts +z); n = Richtung, aus der der Punkt sichtbar ist
const WK=[
 {id:1,p:[0.35,3.05,0],c:[-9.5,4.4,-7.5],n:[-1,0.2,0]},
 {id:2,p:[4.55,1.05,0],c:[-2.2,1.7,-7.8],n:null},
 {id:3,p:[12.4,1.7,-5.25],c:[4.2,2.6,-12.5],n:[-0.4,0,-1]},
 {id:4,p:[22.7,4.05,-17.35],c:[13,8.5,-27],n:[0,0.3,-1]},
 {id:5,p:[20.26,1.0,-3.37],c:[11.5,1.8,-12.5],n:[0,-0.2,-1]},
 {id:6,p:[12.4,1.7,5.25],c:[4.2,2.6,12.5],n:[-0.4,0,1]},
 {id:7,p:[22.7,4.05,17.35],c:[13,8.5,27],n:[0,0.3,1]},
 {id:8,p:[38.4,6.6,0],c:[53,8.8,-14],n:null}];
const send=m=>{try{parent.postMessage(Object.assign({e2:1},m),'*');}catch(x){}};
let hsWrap=null,hsEls=[],hsSel=0,hsOk={},found={},hint=null;
const wp=a=>P(a[0],a[1],a[2]).applyMatrix4(ROOT.matrixWorld);
// Richtung im Modell (Station X zeigt nach hinten) in Weltkoordinaten
const wd=a=>V(-a[0],a[1],a[2]).normalize();
let lastCam=null,userMoved=false;
function camTo(c,t,instant){lastCam={c:c,t:t};userMoved=false;const tt=wp(t);let p=wp(c);const k=Math.max(1,1.3/camera.aspect);p=tt.clone().add(p.clone().sub(tt).multiplyScalar(k));controls.minDistance=1.2;
 if(instant||reduce){camera.position.copy(p);controls.target.copy(tt);controls.update();tw=null;return;}tw={p0:camera.position.clone(),t0:controls.target.clone(),p1:p,t1:tt,s:performance.now(),d:1200};}
function flyTo(id){const w=WK.find(x=>x.id===id);if(!w)return;if(hsSel===id&&tw){paintHs();return;}hsSel=id;camTo(w.c,w.p);paintHs();}
function buildHs(){hsWrap=document.createElement('div');hsWrap.id='hs3';stage.appendChild(hsWrap);
 hsEls=WK.map(w=>{const b=document.createElement('button');b.type='button';b.className='hs3';b.textContent=w.id;b.setAttribute('aria-label','Prüfpunkt '+w.id);
  b.addEventListener('click',()=>{flyTo(w.id);send({ev:'hs',id:w.id});});hsWrap.appendChild(b);return b;});}
function paintHs(){hsEls.forEach((b,i)=>{const id=WK[i].id;b.classList.toggle('ok',!!hsOk[id]);b.classList.toggle('on',hsSel===id);});}
const hv=V(0,0,0),hw=V(0,0,0);
function embFrame(){if(!hsWrap)return;const w=stage.clientWidth,h=stage.clientHeight;
 WK.forEach((k,i)=>{const b=hsEls[i];hw.copy(wp(k.p));hv.copy(hw).project(camera);
  if(hv.z>1||Math.abs(hv.x)>1.08||Math.abs(hv.y)>1.08){if(b.style.display!=='none')b.style.display='none';return;}
  if(b.style.display==='none')b.style.display='';b.style.left=((hv.x+1)/2*w).toFixed(1)+'px';b.style.top=((1-hv.y)/2*h).toFixed(1)+'px';
  if(k.n){const v=camera.position.clone().sub(hw).normalize();b.classList.toggle('dim',v.dot(wd(k.n))<-0.12);}});}
// kritische Flächen: gefundene grün, Tipp gelb
const zMat=new T.MeshStandardMaterial({color:col('#2fbf71'),roughness:0.45,metalness:0.05,emissive:col('#0e7a40'),emissiveIntensity:0.3});
const hMat=new T.MeshStandardMaterial({color:col('#ffc94d'),roughness:0.45,metalness:0.05,emissive:col('#b88300'),emissiveIntensity:0.45});
function zPaint(){for(const o of pickables){const z=ZMAP[o.userData.pid];if(!z||!o.isMesh||decals.includes(o)||rudDecals.includes(o))continue;if(!o.userData.orig)o.userData.orig=o.material;
 o.material=found[z]?zMat:hint===z?hMat:o.userData.orig;}}
function embPick(h){if(EMB.mode!=='zones'||!h)return;const pid=h&&h.object.userData.pid;send({ev:'zone',zone:(pid&&ZMAP[pid])||null});}
let hintT=0;
window.addEventListener('message',e=>{const m=e.data;if(!m||m.e2!==1||m.from!=='app')return;
 if(m.cmd==='walk'){hsOk=m.ok||{};if(m.fly&&m.id)flyTo(m.id);else{hsSel=m.id||0;paintHs();}}
 else if(m.cmd==='found'){found=m.found||{};zPaint();}
 else if(m.cmd==='hint'){hint=m.zone;zPaint();clearTimeout(hintT);hintT=setTimeout(()=>{hint=null;zPaint();},2600);}
 else if(m.cmd==='home'){embHome(false);}});
function embHome(instant){if(EMB.mode==='zones')camTo([-9,25,-29],[20.5,2.4,0],instant);else camTo([-24,13,-30],[21.5,3.0,0],instant);}
function embStart(){controls.maxPolarAngle=Math.PI/2-0.04;const bb=new T.Box3(),sz=V(0,0,0);for(const o of G_gse.children){bb.setFromObject(o).getSize(sz);if(Math.max(sz.x,sz.y,sz.z)>1.2)o.visible=false;}if(EMB.mode==='walk')buildHs();embHome(true);paintHs();
 controls.addEventListener('start',()=>{userMoved=true;});
 new ResizeObserver(()=>{if(!userMoved&&!tw&&lastCam)camTo(lastCam.c,lastCam.t,true);}).observe(stage);
 send({ev:'ready',mode:EMB.mode});}
'''
rep('\nfunction start(){', BRIDGE + '\nfunction start(){')
rep("resize();go('ov',true);statusEl.remove();requestAnimationFrame(tick);\n Rahmen.init({onTab:t=>{if(t==='lessons')setMode('pof');else if(t!=='info')setMode('sys');}});}",
    "resize();embStart();statusEl.remove();requestAnimationFrame(tick);}")

# hidden info panel: no brand either
rep('in ATPLReady livery.', 'with a red fin and a Swiss cross.')
rep(' Livery based on the ATPLReady A350 picture.', '')
if local:
    rep("new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true})", "new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true,preserveDrawingBuffer:true})")
    rep("resize();embStart();statusEl.remove();requestAnimationFrame(tick);}",
        "resize();embStart();statusEl.remove();requestAnimationFrame(tick);window.__e2={renderer,scene,camera,ROOT,controls};}")
    rep('</body>', '<script>addEventListener("message",function(e){var d=e.data;if(!d||d.ev!=="ready")return;var q=new URLSearchParams(location.search);'
        'if(q.get("fly"))postMessage({e2:1,from:"app",cmd:"walk",id:+q.get("fly"),fly:true,ok:{1:1,2:1}},"*");'
        'if(q.get("found"))postMessage({e2:1,from:"app",cmd:"found",found:Object.fromEntries(q.get("found").split(",").map(function(k){return[k,1]}))},"*");'
        'if(q.get("hint"))postMessage({e2:1,from:"app",cmd:"hint",zone:q.get("hint")},"*");'
        'if(q.get("cam")){var v=q.get("cam").split(",").map(Number);postMessage({e2:1,from:"app",cmd:"cam",c:v.slice(0,3),t:v.slice(3,6)},"*");}});</script></body>')
    rep("else if(m.cmd==='home'){embHome(false);}});", "else if(m.cmd==='home'){embHome(false);}else if(m.cmd==='cam'){camTo(m.c,m.t,true);}});")
    rep('</body>', '<script>setTimeout(function(){var e=window.__e2;if(!e){console.log("E2DBG no handle");return;}var r=e.renderer,c=r.domElement;'
        'console.log("E2DBG size "+c.width+"x"+c.height+" css "+c.clientWidth+"x"+c.clientHeight+" calls "+r.info.render.calls+" tris "+r.info.render.triangles+" cam "+e.camera.position.toArray().map(function(v){return v.toFixed(1)}).join(","));'
        'try{r.render(e.scene,e.camera);var g=r.getContext(),px=new Uint8Array(4);g.readPixels(c.width>>1,c.height>>1,1,1,g.RGBA,g.UNSIGNED_BYTE,px);console.log("E2DBG px "+Array.from(px).join(","));}catch(x){console.log("E2DBG err "+x.message);}},2500);</script></body>')
open(out, 'w', encoding='utf-8').write(s)
print('ok', len(s), 'ATPL mentions:', s.count('ATPL'))

# Markenname auch aus Kommentaren entfernen
s = open(out, encoding='utf-8').read()
for a, b in [('Farben und Schrift wie die App ATPLReady', 'Farben und Schrift der App'),
             ('white aircraft with the navy ATPLReady tail', 'white aircraft with a red tail'),
             ('zeigen auf die Farben von ATPLReady', 'zeigen auf die App-Farben'),
             ('(ATPLReady night mode)', '(night mode)')]:
    s = s.replace(a, b)
open(out, 'w', encoding='utf-8').write(s)
print('ATPLReady left:', s.count('ATPLReady'))
