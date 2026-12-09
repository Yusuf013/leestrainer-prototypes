import JSZip from 'jszip';
import type { StudioProject } from '../types/project';
import { buildAnimationCss, serializeSceneToSvg } from './svgModel';
import { buildMarkedText } from './tokenizer';

export function slugifyFilename(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'leestrainer-verhaal'
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(content: string, filename: string, mime = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

export function exportProjectJson(project: StudioProject): string {
  return JSON.stringify(project, null, 2);
}

export function importProjectJson(rawJson: string): StudioProject {
  const parsed = JSON.parse(rawJson) as Partial<StudioProject>;
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.tokens) || !Array.isArray(parsed.keymoments)) {
    throw new Error('Dit bestand is geen geldig Leestrainer Studio-project (.leestrainer.json).');
  }
  return parsed as StudioProject;
}

/**
 * Genereert één zelfstandig werkend HTML-prototype in Zwijsen Estafette-stijl
 * (compatibel met lees-en-luister, zonder geluid/audio).
 */
export function exportStandaloneHtml(project: StudioProject): string {
  const markedText = buildMarkedText(project.tokens, project.keymoments);
  const sentences = markedText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const readyMoments = project.keymoments
    .filter((k) => k.scene.layers.length > 0)
    .sort((a, b) => a.tokenStart - b.tokenStart);

  const cuesObj = Object.fromEntries(
    readyMoments.map((k) => [
      k.cueId,
      {
        ico: k.emoji || '✨',
        name: k.label,
        type: k.type,
        svg: serializeSceneToSvg(k.scene, {
          scopePrefix: `c_${k.cueId.replace(/[^a-z0-9]/gi, '_')}`,
          includeStyle: true,
          includeXmlns: true,
        }),
      },
    ]),
  );

  const firstDecorId = readyMoments.find((k) => k.type === 'decor')?.cueId ?? '';
  const safeTitle = escapeHtml(project.title || 'Lees & Luister Verhaal');

  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle} — Leestrainer</title>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet">
<style>
:root{
  --purple:#961982; --purple-2:#7c1269; --zblue:#0069B4; --zblue-2:#00528d;
  --sky:#D9F1FB; --mint:#A6DEC1; --lime:#93D00F; --ink:#2f2f36; --ink-soft:#6a6a72;
  --line:#E3E3E3; --sand:#F6F6F6; --rs:27px;
  --shadow:0 10px 30px rgba(30,30,40,.08),0 2px 6px rgba(30,30,40,.06);
}
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{font-family:"Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:#f3f7fa;-webkit-font-smoothing:antialiased;overflow:hidden}
button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible{outline:3px solid #f0a945;outline-offset:2px}
h1,h2{color:var(--zblue);margin:0;line-height:1.1;font-weight:900}
.hidden{display:none!important}
.topbar{height:68px;display:flex;align-items:center;justify-content:space-between;padding:0 22px;background:var(--purple);color:#fff}
.brand{display:flex;align-items:center;gap:12px}
.brand-logo{width:42px;height:42px;border-radius:13px;background:#fff;display:grid;place-items:center;font-size:22px}
.brand-title{font-weight:900;font-size:20px;line-height:1}
.brand-sub{font-size:12.5px;font-weight:700;opacity:.85}
.top-actions{display:flex;gap:8px}
.pill{border:0;background:#fff;color:var(--purple);border-radius:999px;padding:8px 14px;font-weight:800;font-size:14px}
.stage{height:calc(100vh - 68px);display:flex;flex-direction:column;max-width:1120px;margin:0 auto;padding:14px 18px}
.scene-wrap{position:relative;flex:none;height:clamp(200px,40vh,430px);border-radius:28px;overflow:hidden;box-shadow:var(--shadow);background:#bfe3f2}
.scene-layer{position:absolute;inset:0;width:100%;height:100%;transition:opacity .7s ease}
.scene-layer svg{width:100%;height:100%;display:block}
.scene-effects{position:absolute;inset:0;pointer-events:none}
.effect-slot{position:absolute;inset:0;width:100%;height:100%;animation:fxFade 3.4s ease forwards}
.effect-slot svg{width:100%;height:100%;display:block}
@keyframes fxFade{0%{opacity:0}10%{opacity:1}82%{opacity:1}100%{opacity:0}}
.text-card{position:relative;flex:1;min-height:0;margin-top:-14px;background:#fff;border-radius:26px;box-shadow:var(--shadow);overflow:auto;padding:34px clamp(20px,5vw,64px) 30px;scroll-behavior:smooth}
.story-title{font-size:15px;font-weight:800;text-transform:uppercase;letter-spacing:1.4px;color:var(--purple);margin-bottom:10px}
.text{font-size:var(--rs);line-height:1.95;max-width:34em}
.para{margin:0 0 18px}
.w{position:relative;color:#8a8a96;border-radius:8px;padding:1px 3px;margin:0 -1px;transition:color .25s,background .25s;cursor:pointer}
.w.read{color:var(--ink)}
.w.cur{color:var(--zblue-2);background:var(--sky);box-shadow:inset 0 -4px 0 var(--purple)}
.w .ico{display:none;position:absolute;top:-.95em;left:50%;transform:translateX(-50%);font-size:.62em}
.w.fired .ico{display:block;animation:popico .55s cubic-bezier(.2,1.6,.4,1)}
@keyframes popico{from{transform:translateX(-50%) scale(0)}}
.w.cue{text-decoration:underline dotted transparent;text-underline-offset:6px;text-decoration-thickness:2px}
body.preview-cues .w.cue{text-decoration-color:rgba(150,25,130,.55)}
body.preview-cues .w.cue .ico{display:block;opacity:.45}
body.preview-cues .w.cue.fired .ico{opacity:1}
body.no-anim .scene-wrap{display:none}
body.no-anim .text-card{margin-top:0}
.wordmenu{position:absolute;z-index:6;display:flex;gap:6px;background:#fff;border-radius:16px;padding:6px;box-shadow:0 10px 28px rgba(30,30,40,.22)}
.wordmenu button{border:0;border-radius:999px;padding:8px 14px;font-weight:800;font-size:14.5px;background:var(--purple);color:#fff}
.controls{flex:none;margin-top:12px;background:#fff;border-radius:22px;box-shadow:var(--shadow);padding:10px 14px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.mic{width:58px;height:58px;border-radius:50%;border:0;background:var(--purple);color:#fff;font-size:24px;display:grid;place-items:center;flex:none;position:relative}
.mic[disabled]{background:#c9c9cf;cursor:not-allowed}
.mic.on::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:3px solid var(--purple);animation:ring 1.4s ease-out infinite}
@keyframes ring{from{transform:scale(.9);opacity:1}to{transform:scale(1.3);opacity:0}}
.status{flex:1;min-width:190px}
.status b{display:block;font-size:16px}
.status small{display:block;color:var(--ink-soft);font-size:13.5px;font-weight:700}
.prog{height:8px;border-radius:99px;background:var(--sand);overflow:hidden;margin-top:6px}
.prog i{display:block;height:100%;width:0;background:var(--lime);transition:width .3s}
.ctl{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tg{border:2px solid var(--line);background:#fff;border-radius:999px;padding:6px 12px;font-weight:800;font-size:13px;color:var(--ink-soft)}
.tg.on{background:var(--sky);border-color:var(--zblue);color:var(--zblue-2)}
.btn{display:inline-flex;align-items:center;gap:7px;border-radius:999px;border:2px solid var(--purple);background:#fff;color:var(--purple);font-weight:800;padding:8px 15px;font-size:14px}
.btn.primary{background:var(--purple);color:#fff}
select{font:inherit;font-weight:800;font-size:13.5px;border:2px solid var(--line);border-radius:999px;padding:6px 10px;background:#fff}
.modal{position:fixed;inset:68px 0 0 0;background:rgba(40,10,40,.45);display:grid;place-items:center;padding:18px;z-index:20;backdrop-filter:blur(3px)}
.card{background:#fff;border-radius:28px;max-width:620px;width:100%;box-shadow:0 30px 80px rgba(0,0,0,.3);overflow:auto;max-height:100%}
.card-top{background:var(--sky);padding:20px 26px;display:flex;gap:16px;align-items:center}
.card-top .big{font-size:52px}
.card-body{padding:20px 26px 24px}
.btn-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.badges{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 18px}
.badge{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:6px 12px;background:var(--sky);font-weight:800;font-size:14px}
.badge.miss{background:var(--sand);opacity:.5}
</style>
</head>
<body>
<header class="topbar">
  <div class="brand"><div class="brand-logo">📖</div><div><div class="brand-title">${safeTitle}</div><div class="brand-sub">Leestrainer Studio · geëxporteerd prototype</div></div></div>
  <div class="top-actions"><button class="pill" id="restartTop">↺ Opnieuw</button><button class="pill" id="infoTop">❓ Uitleg</button></div>
</header>

<div class="stage">
  <div class="scene-wrap" id="sceneWrap">
    <div class="scene-layer" id="decorLayer"></div>
    <div class="scene-effects" id="effectsLayer"></div>
  </div>
  <div class="text-card" id="textCard">
    <div class="story-title">${safeTitle} · lees hardop</div>
    <div class="text" id="text"></div>
  </div>
  <div class="controls">
    <button class="mic" id="micBtn" aria-label="Microfoon aan of uit" disabled>🎤</button>
    <div class="status"><b id="statusTitle">Klaar om te lezen</b><small id="statusSub">Druk op Demo, spatiebalk of microfoon.</small><div class="prog"><i id="progBar"></i></div></div>
    <div class="ctl">
      <button class="tg on" id="tgAnim">🖼️ Plaatjes aan</button>
      <button class="tg" id="tgPreview">🙈 Icoontjes vooraf uit</button>
      <button class="btn" id="demoBtn">▶️ Demo</button>
      <select id="speedSel" aria-label="Leestempo"><option value="1.35">🐢 Rustig</option><option value="1" selected>🚶 Gemiddeld</option><option value=".72">🐇 Vlot</option></select>
    </div>
  </div>
</div>

<div class="modal" id="startModal">
  <div class="card">
    <div class="card-top"><div class="big">📖</div><div><div style="font-size:12px;font-weight:900;color:var(--purple);text-transform:uppercase">Zwijsen Leestrainer</div><h1>${safeTitle}</h1></div></div>
    <div class="card-body">
      <p>Lees het verhaal hardop voor of bekijk de demo. Bij speciale woorden komen de SVG-scènes en animaties tot leven!</p>
      <div class="btn-row">
        <button class="btn primary" id="startMic" disabled>🎤 Ik ga zelf lezen</button>
        <button class="btn" id="startDemo">▶️ Bekijk de demo</button>
        <button class="btn" id="startManual">⌨️ Spatiebalk</button>
      </div>
    </div>
  </div>
</div>

<div class="modal hidden" id="endModal">
  <div class="card">
    <div class="card-top"><div class="big">🏆</div><div><div style="font-size:12px;font-weight:900;color:var(--purple);text-transform:uppercase">Verhaal uit!</div><h1>Knap gelezen!</h1></div></div>
    <div class="card-body">
      <p><b>Ontdekte keymoments:</b></p>
      <div class="badges" id="badges"></div>
      <div class="btn-row"><button class="btn primary" id="again">↺ Nog een keer</button><button class="btn" id="closeEnd">Bekijk tekst</button></div>
    </div>
  </div>
</div>

<script>
const STORY=${JSON.stringify(sentences)};
const CUES=${JSON.stringify(cuesObj)};
const FIRST_DECOR=${JSON.stringify(firstDecorId)};

const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const TOK=[];
function buildText(){
  const box=document.getElementById('text'); box.innerHTML=''; TOK.length=0;
  STORY.forEach((sent,si)=>{
    const p=document.createElement('p'); p.className='para';
    const parts=sent.replace(/\\{([^}|]+)\\|([^}]+)\\}/g,(m,w,c)=>'\\u0001'+w+'\\u0002'+c+'\\u0003').split(/\\s+/);
    parts.forEach(part=>{
      let cues=[], text=part;
      const m=part.match(/^(.*)\\u0001(.*)\\u0002(.*)\\u0003(.*)$/);
      if(m){ text=m[1]+m[2]+m[4]; cues=m[3].split(','); }
      const n=norm(text); if(!n){ p.append(text+' '); return; }
      const sp=document.createElement('span'); sp.className='w'+(cues.length?' cue':''); sp.textContent=text;
      if(cues.length){ const ic=document.createElement('span'); ic.className='ico'; ic.textContent=cues.map(c=>CUES[c]?CUES[c].ico:'').join(''); sp.appendChild(ic); }
      const i=TOK.length; sp.onclick=()=>openWordMenu(i);
      TOK.push({text,norm:n,cues,el:sp,si}); p.appendChild(sp); p.append(' ');
    });
    box.appendChild(p);
  });
}

const S={pos:0,phraseStart:0,mode:null,fired:new Set(),decor:FIRST_DECOR,demoTimer:null};
const $=id=>document.getElementById(id);

function renderDecor(cueId){
  const target=cueId||FIRST_DECOR;
  const el=$('decorLayer');
  if(target && CUES[target]){ el.innerHTML=CUES[target].svg; S.decor=target; }
  else { el.innerHTML=''; }
}
function spawnEffect(cueId){
  const c=CUES[cueId]; if(!c) return;
  const slot=document.createElement('div'); slot.className='effect-slot'; slot.innerHTML=c.svg;
  $('effectsLayer').appendChild(slot);
  setTimeout(()=>slot.remove(),3500);
}
function fireCue(c,i){
  const key=c+'@'+i; if(S.fired.has(key)) return;
  S.fired.add(key); TOK[i].el.classList.add('fired');
  if(!CUES[c]) return;
  if(CUES[c].type==='decor') renderDecor(c);
  else spawnEffect(c);
}
function decorAt(p){
  let d=FIRST_DECOR;
  for(let i=0;i<p&&i<TOK.length;i++){
    TOK[i].cues.forEach(c=>{ if(CUES[c]&&CUES[c].type==='decor') d=c; });
  }
  return d;
}
function setPos(p,silent){
  p=Math.max(0,Math.min(TOK.length,p)); const old=S.pos; if(p===old) return;
  if(p>old){ for(let i=Math.max(0,old);i<p;i++){ TOK[i].el.classList.add('read'); TOK[i].el.classList.remove('cur'); if(!silent) TOK[i].cues.forEach(c=>fireCue(c,i)); } }
  else { for(let i=p;i<old;i++) TOK[i].el.classList.remove('read'); }
  if(old>=0&&old<TOK.length) TOK[old].el.classList.remove('cur');
  S.pos=p;
  if(p<TOK.length){ TOK[p].el.classList.add('cur'); TOK[p].el.scrollIntoView({block:'center',behavior:'smooth'}); }
  $('progBar').style.width=(TOK.length?p/TOK.length*100:0)+'%';
  if(p>=TOK.length){ setTimeout(finish,1400); }
}
function jumpTo(p){
  closeWordMenu(); p=Math.max(0,Math.min(TOK.length-1,p));
  $('endModal').classList.add('hidden');
  const keep=new Set();
  TOK.forEach((t,i)=>{ t.el.classList.toggle('read',i<p); t.el.classList.remove('cur'); const f=i<p&&t.cues.length>0; t.el.classList.toggle('fired',f); if(f) t.cues.forEach(c=>keep.add(c+'@'+i)); });
  S.fired=keep; $('effectsLayer').innerHTML=''; renderDecor(decorAt(p));
  S.pos=p; S.phraseStart=p; TOK[p].el.classList.add('cur');
  $('progBar').style.width=(p/TOK.length*100)+'%';
}
function openWordMenu(i){
  closeWordMenu(); const el=TOK[i].el, card=$('textCard'), m=document.createElement('div');
  m.className='wordmenu'; m.id='wordMenu';
  m.innerHTML='<button>▶ Lees vanaf hier</button>';
  m.querySelector('button').onclick=()=>jumpTo(i);
  card.appendChild(m);
  m.style.top=(el.offsetTop+el.offsetHeight+6)+'px';
  m.style.left=Math.max(8,Math.min(el.offsetLeft,card.clientWidth-160))+'px';
}
function closeWordMenu(){ const m=$('wordMenu'); if(m) m.remove(); }

function demoStep(){
  if(S.mode!=='demo'||S.pos>=TOK.length){ stopDemo(); return; }
  const t=TOK[S.pos]; setPos(S.pos+1,false); S.phraseStart=S.pos;
  const mult=parseFloat($('speedSel').value);
  let ms=(220+t.text.length*52)*mult;
  if(/[.!?]$/.test(t.text)) ms+=460*mult;
  if(t.cues.length) ms+=750;
  S.demoTimer=setTimeout(demoStep,ms);
}
function stopDemo(){ clearTimeout(S.demoTimer); S.demoTimer=null; $('demoBtn').textContent='▶️ Demo'; }
function startDemo(){
  $('startModal').classList.add('hidden');
  if(S.pos>=TOK.length) resetStory();
  S.mode='demo'; $('demoBtn').textContent='⏸ Pauze';
  $('statusTitle').textContent='Demo loopt…';
  demoStep();
}
function resetStory(){
  stopDemo(); S.fired.clear(); $('effectsLayer').innerHTML='';
  TOK.forEach(t=>t.el.classList.remove('read','cur','fired'));
  S.pos=-1; setPos(0,true); renderDecor(FIRST_DECOR);
}
function finish(){
  stopDemo();
  const keys=Object.keys(CUES);
  const found=new Set([...S.fired].map(k=>k.split('@')[0]));
  $('badges').innerHTML=keys.map(k=>'<span class="badge '+(found.has(k)?'':'miss')+'">'+CUES[k].ico+' '+CUES[k].name+'</span>').join('');
  $('endModal').classList.remove('hidden');
}

function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
function sim(r,e){if(!r||!e)return false;if(r===e)return true;const mn=Math.min(r.length,e.length),mx=Math.max(r.length,e.length);if(mn>=4&&(e.startsWith(r)||r.startsWith(e))&&mn>=.7*mx)return true;const tol=e.length>=8?2:e.length>=4?1:0;return tol>0&&lev(r,e)<=tol;}
function align(start,words){let p=start;for(let i=0;i<words.length;i++){for(let k=0;k<=4;k++){const j=p+k;if(j>=TOK.length)break;if(sim(words[i],TOK[j].norm)){p=j+1;break;}}}return p;}

const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null, recOn=false;
if(SR){
  $('micBtn').disabled=false; $('startMic').disabled=false;
  const startRec=()=>{
    if(recOn){ recOn=false; rec&&rec.stop(); $('micBtn').classList.remove('on'); return; }
    stopDemo(); S.mode='mic'; $('startModal').classList.add('hidden');
    rec=new SR(); rec.lang='nl-NL'; rec.continuous=true; rec.interimResults=true; recOn=true;
    $('micBtn').classList.add('on'); $('statusTitle').textContent='Ik lees met je mee…';
    rec.onresult=e=>{
      let txt=''; for(let i=e.resultIndex;i<e.results.length;i++) txt+=e.results[i][0].transcript+' ';
      const words=txt.split(/\\s+/).map(norm).filter(Boolean);
      const p=align(S.phraseStart,words); if(p>S.pos) setPos(p,false);
      if(e.results[e.results.length-1].isFinal) S.phraseStart=S.pos;
    };
    rec.onend=()=>{ if(recOn) try{rec.start();}catch(e){} else $('micBtn').classList.remove('on'); };
    rec.start();
  };
  $('micBtn').onclick=startRec; $('startMic').onclick=startRec;
}
$('startDemo').onclick=startDemo;
$('startManual').onclick=()=>{$('startModal').classList.add('hidden');S.mode='manual';$('statusTitle').textContent='Spatiebalk of → om verder te lezen';};
$('demoBtn').onclick=()=>{ if(S.mode==='demo'&&S.demoTimer) stopDemo(); else startDemo(); };
$('restartTop').onclick=()=>{ $('endModal').classList.add('hidden'); resetStory(); $('startModal').classList.remove('hidden'); };
$('infoTop').onclick=()=>$('startModal').classList.remove('hidden');
$('again').onclick=()=>{ $('endModal').classList.add('hidden'); resetStory(); $('startModal').classList.remove('hidden'); };
$('closeEnd').onclick=()=>$('endModal').classList.add('hidden');
$('tgAnim').onclick=e=>{ const on=!document.body.classList.toggle('no-anim'); e.target.classList.toggle('on',on); e.target.textContent=on?'🖼️ Plaatjes aan':'📄 Alleen tekst'; };
$('tgPreview').onclick=e=>{ const on=document.body.classList.toggle('preview-cues'); e.target.classList.toggle('on',on); e.target.textContent=on?'👀 Icoontjes vooraf aan':'🙈 Icoontjes vooraf uit'; };
document.addEventListener('keydown',e=>{
  if(!$('startModal').classList.contains('hidden')||!$('endModal').classList.contains('hidden')) return;
  if(e.key===' '||e.key==='ArrowRight'){ e.preventDefault(); stopDemo(); setPos(S.pos+1,false); S.phraseStart=S.pos; }
  if(e.key==='ArrowLeft'){ e.preventDefault(); stopDemo(); jumpTo(S.pos-1); }
});
document.addEventListener('click',e=>{ if(!e.target.closest('.wordmenu')&&!e.target.closest('.w')) closeWordMenu(); });

buildText(); resetStory();
</script>
</body>
</html>`;
}

/**
 * Bouwt een gestructureerd ZIP-pakket voor latere integratie in de echte Zwijsen Leestrainer.
 */
export async function exportAssetZip(project: StudioProject): Promise<Blob> {
  const zip = new JSZip();
  const markedText = buildMarkedText(project.tokens, project.keymoments);
  const readyMoments = project.keymoments.filter((k) => k.scene.layers.length > 0);
  const svgFolder = zip.folder('svgs');

  const cssChunks: string[] = [];
  const exportedMoments = readyMoments.map((km) => {
    const scopePrefix = `lt_${km.cueId.replace(/[^a-z0-9]/gi, '_')}`;
    const svgContent = serializeSceneToSvg(km.scene, {
      scopePrefix,
      includeStyle: true,
      includeXmlns: true,
    });
    const filePath = `svgs/${km.cueId}.svg`;
    svgFolder?.file(`${km.cueId}.svg`, svgContent);

    const animCss = buildAnimationCss(km.scene.layers, scopePrefix);
    if (animCss) {
      cssChunks.push(`/* ${km.cueId}: ${km.label} */\n${animCss}`);
    }

    return {
      id: km.id,
      cueId: km.cueId,
      type: km.type,
      phrase: km.phrase,
      tokenStart: km.tokenStart,
      tokenEnd: km.tokenEnd,
      label: km.label,
      emoji: km.emoji,
      svgFile: filePath,
      layers: km.scene.layers.map((l) => ({
        id: l.id,
        name: l.name,
        visible: l.visible,
        animation: l.animation,
      })),
    };
  });

  const manifest = {
    schemaVersion: 1,
    title: project.title,
    exportedAt: new Date().toISOString(),
    styleGuide: project.styleGuide,
    markedText,
    tokens: project.tokens.map((t) => ({
      index: t.index,
      paragraphIndex: t.paragraphIndex,
      raw: t.raw,
      word: t.word,
      norm: t.norm,
    })),
    keymoments: exportedMoments,
  };

  zip.file('story.json', JSON.stringify(manifest, null, 2));
  zip.file('story-marked.txt', markedText);
  zip.file('animations.css', cssChunks.join('\n\n'));

  return zip.generateAsync({ type: 'blob' });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
