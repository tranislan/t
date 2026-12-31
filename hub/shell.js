/* BPF Hub, versiunea de test pentru telefon. Codul este public, datele stau numai pe acest dispozitiv, importate dintr-un fișier privat. */
(()=>{
const open=()=>new Promise((r,x)=>{const q=indexedDB.open('bpf-hub',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});
const get=async k=>{const d=await open();return new Promise((r,x)=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>r(q.result??null);q.onerror=()=>x(q.error)})};
const put=async(...kv)=>{const d=await open();return new Promise((r,x)=>{const t=d.transaction('f','readwrite'),o=t.objectStore('f');for(const[k,v]of kv)o.put(v,k);t.oncomplete=r;t.onerror=()=>x(t.error)})};
let C={};const L={};const copy=v=>JSON.parse(JSON.stringify(v));
const tell=c=>{const docs=Object.entries(C[c]||{}).map(([id,v])=>({id,data:()=>copy(v)}));for(const f of L[c]||[])f({docs})};
let q=Promise.resolve();const keep=c=>{q=q.catch(()=>{}).then(()=>put(['c',C]));return q.then(()=>{setTimeout(tell,0,c)})};
const doc=p=>{const[c,id]=p.split('/'),b=()=>C[c]??={};return{set:v=>{b()[id]=copy(v);return keep(c)},update:v=>{if(!b()[id])return Promise.reject({code:'not_found'});Object.assign(b()[id],copy(v));return keep(c)},delete:()=>{delete b()[id];return keep(c)}}};
const collection=c=>{const o={limit:()=>o,orderBy:()=>o,onSnapshot:f=>{(L[c]??=[]).push(f);setTimeout(()=>f({docs:Object.entries(C[c]||{}).map(([id,v])=>({id,data:()=>copy(v)}))}),0);return()=>{L[c]=L[c].filter(x=>x!==f)}}};return o};
const save=async({filename,data})=>{const f=new File([data],filename,{type:data.type});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
window.claude={use:async n=>({db:{doc,collection},downloads:{save},user:{canEdit:async()=>true,can:async()=>true,me:async()=>({id:'local',name:HX.me})}})[n]||null};
async function take(f){let j;try{j=JSON.parse(await f.text())}catch{throw Error('Fișierul nu poate fi citit.')}
  if(j?.app!=='bpf-hub'||!j.c?.tasks||!j.x)throw Error('Acesta nu este fișierul de date BPF Hub.');
  await put(['b',j],['c',j.c]);navigator.storage?.persist?.().catch(()=>{});location.reload()}
const inp=document.createElement('input');inp.type='file';inp.id='hubfile';inp.accept='.json,application/json';inp.hidden=true;document.body.append(inp);
inp.onchange=()=>{const f=inp.files[0];inp.value='';if(f)take(f).catch(e=>{const m=e.message||'Importul nu a reușit.',g=document.getElementById('imx');g?g.textContent=m:toast(m)})};
let at='';window.HUB={pick:()=>inp.click(),reset:async()=>{const b=await get('b');await put(['c',b.c]);location.reload()},when:()=>new Date(at).toLocaleDateString('ro-RO',{day:'numeric',month:'long',year:'numeric'})};
const ios=/iP(hone|ad|od)/.test(navigator.userAgent),alone=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
const gate=()=>{document.body.insertAdjacentHTML('afterbegin',`<div id="gate"><section><img src="icon-180.png" alt="" width="84" height="84"><h1>BPF Hub</h1>${ios&&!alone?'<ol><li>În Safari, apasă <b>Partajare</b>, apoi <b>Adaugă la ecranul principal</b>.</li><li>Deschide BPF Hub de pe ecranul principal.</li><li>Importă acolo fișierul <b>bpf-hub-date.json</b>.</li></ol><button type="button" id="imb">Import aici, fără instalare</button>':'<p>Importă fișierul <b>bpf-hub-date.json</b>. Datele rămân numai pe acest dispozitiv.</p><button type="button" id="imb">Import date</button>'}<p id="imx" role="alert"></p></section></div>`);document.getElementById('imb').onclick=()=>inp.click()};
Promise.all([get('b'),get('c')]).catch(()=>[]).then(([b,c])=>{if(!b)return gate();window.HX=b.x;at=b.at;C=c||b.c;const e=document.createElement('script');e.src='app.js';document.body.append(e)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
