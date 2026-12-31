/* Aplicația instalată: codul este public, datele stau numai pe acest dispozitiv, importate dintr-un fișier privat. */
(()=>{const N={'data.json':'data','ligi.json':'ligi','vreme.json':'vreme','distante.json':'distante','calendar.json':'calendar'};
let X=null;const DBO=()=>new Promise((r,x)=>{const q=indexedDB.open('matchday',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});
const get=async()=>{const d=await DBO();return new Promise((r,x)=>{const q=d.transaction('f').objectStore('f').get('b');q.onsuccess=()=>r(q.result||null);q.onerror=()=>x(q.error)})};
const set=async v=>{const d=await DBO();return new Promise((r,x)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(v,'b');t.oncomplete=r;t.onerror=()=>x(t.error)})};
const F=window.fetch.bind(window);window.fetch=(u,o)=>{const k=N[String(u)];if(!k)return F(u,o);const v=X?.[k];return Promise.resolve(v?new Response(JSON.stringify(v),{headers:{'content-type':'application/json'}}):new Response('',{status:404}))};
const file=async(n,b)=>{const f=new File([b],n,{type:b.type});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')throw Error('cancel')}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
window.claude={use:async n=>n==='downloads'?{save:({filename,data})=>file(filename,data)}:null};
async function take(f){let j;try{j=JSON.parse(await f.text())}catch{throw Error('Fișierul nu poate fi citit.')}
  if(j?.app!=='matchday'||!Array.isArray(j.data?.matches)||!j.data.venues)throw Error('Acesta nu este un fișier de date Matchday.');
  await set(j);let l={};try{l=JSON.parse(localStorage.getItem('gs-local'))||{}}catch{}
  // modificările făcute pe telefon au prioritate
  localStorage.setItem('gs-local',JSON.stringify({PATCH:{...j.PATCH,...l.PATCH},PAY:{...j.PAY,...l.PAY}}));navigator.storage?.persist?.().catch(()=>{});location.reload()}
const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.hidden=true;document.body.append(inp);
const say=t=>{const e=document.getElementById('imx')||document.getElementById('toast');if(e){e.textContent=t;if(e.id==='toast')setTimeout(()=>e.textContent='',4000)}};
inp.onchange=()=>{const f=inp.files[0];inp.value='';if(f)take(f).catch(e=>say(e.message||'Importul nu a reușit.'))};
window.MDW={at:'',pick:()=>inp.click()};
const ios=/iP(hone|ad|od)/.test(navigator.userAgent),alone=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
function gate(){document.body.insertAdjacentHTML('afterbegin',`<div id="gate"><section><img src="app-icon.png" alt="" width="84" height="84"><h1>Matchday Iceland</h1>${ios&&!alone?'<ol><li>În Safari, apasă <b>Partajare</b>, apoi <b>Adaugă la ecranul principal</b>.</li><li>Deschide Matchday de pe ecranul principal.</li><li>Importă acolo fișierul <b>matchday-date.json</b>.</li></ol><button class="btn" type="button" id="imb">Import aici, fără instalare</button>':'<p>Importă fișierul <b>matchday-date.json</b>. Datele rămân numai pe acest dispozitiv.</p><button class="btn p" type="button" id="imb">Import date</button>'}<p id="imx" role="alert"></p><a href="../live/?b=1">Navigare live, fără import</a></section></div>`);document.getElementById('imb').onclick=()=>inp.click()}
const st=document.createElement('style');st.textContent='#gate{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:24px;overflow:auto;background:light-dark(#eef2ee,#0f1412)}#gate section{width:min(100%,380px);display:grid;gap:18px;justify-items:start;font-size:16px;line-height:1.5}#gate img{border-radius:20px}#gate h1{font:500 30px/1.1 var(--fd);letter-spacing:-.03em}#gate ol{padding-left:22px;display:grid;gap:10px}#gate .btn{min-height:50px;padding:0 24px;font-size:16px}#gate a{color:inherit;text-underline-offset:3px}#imx{color:light-dark(#b3261e,#ff9d94);font-weight:500}#imx:empty{display:none}.side .brand+nav{margin-top:0}';document.head.append(st);
get().catch(()=>null).then(async b=>{if(!b)return gate();X=b;window.MDH=b.home;MDW.at=b.at||'';for(const s of['plus.js','export.js','nav.js','app.js'])await new Promise((r,x)=>{const e=document.createElement('script');e.src=s;e.onload=r;e.onerror=x;document.body.append(e)})}).catch(()=>{document.querySelector('#view').innerHTML='<p class="empty">Aplicația nu a putut porni. Reîncarcă pagina.</p>'});
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='127.0.0.1')navigator.serviceWorker?.register('sw.js').catch(()=>{});
})();
