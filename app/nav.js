/* navigare pe hartă: traseul salvat până la stadion, urmărit prin GPS când dispozitivul îl permite, altfel estimat după ora plecării */
let NAV=null;
const IC_NAV={car:'<path fill="currentColor" fill-rule="evenodd" d="M7.200 4h9.600c1.100 0 2 .7 2.400 1.700l1.500 4.200c1 .5 1.800 1.500 1.800 2.700V18c0 .6-.4 1-1 1H20v1c0 .600-.4 1-1 1h-1.500c-.6 0-1-.4-1-1v-1h-9v1c0 .600-.4 1-1 1H5c-.6 0-1-.4-1-1v-1H2.500c-.6 0-1-.4-1-1v-5.400c0-1.200.7-2.200 1.800-2.700l1.500-4.200C5.200 4.700 6.100 4 7.200 4Zm.300 2.300L6.200 9.700h11.600l-1.300-3.400h-9ZM6.200 12.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3Zm11.600 0a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3Z"/>',walk:'<circle cx="13.500" cy="3.700" r="2.200" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" d="M7.500 12.500 9 9l3.500-1.500 2 3.500 3.500 1.500M12.200 8l-1.700 6 3.500 3 1 5M10.500 14l-1 3.500L6.500 22"/>',play:'<path fill="currentColor" d="M7 4.600c0-1.200 1.300-1.900 2.300-1.300l10.400 7.400c.9.600.9 2 0 2.600L9.300 20.700c-1 .6-2.300-.1-2.300-1.300V4.600Z"/>',pause:'<rect x="5" y="4" width="5" height="16" rx="1.600" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.600" fill="currentColor"/>'};
const navKm=([a,b],[c,d])=>Math.hypot((c-a)*Math.cos((b+d)/2*Math.PI/180),d-b)*111.32;
// lungimile cumulate ale traseului, aduse la distanța rutieră cunoscută
function navLine(v){const g=[...v.g,[v.lo,v.la]],c=[0];for(let i=1;i<g.length;i++)c.push(c[i-1]+navKm(g[i-1],g[i]));const f=v.km/(c.at(-1)||1);return{g,c:c.map(x=>x*f)}}
// profil de timp: capetele traseului în oraș la 30 km/h, restul la viteza care dă durata cunoscută
function navProf(v){const D=v.km,T=v.min,c=Math.min(3,D*.2),e=c*2;return T-2*e>0&&(D-2*c)/(T-2*e)>=.5?[c,e]:[0,0]}
const navAt=(v,m)=>{const D=v.km,T=v.min,[c,e]=navProf(v);m=Math.max(0,Math.min(T,m));return m<e?m/2:m>T-e?D-(T-m)/2:c+(m-e)*(D-2*c)/(T-2*e)};
const navMin=(v,s)=>{const D=v.km,T=v.min,[c,e]=navProf(v);s=Math.max(0,Math.min(D,s));return s<c?s*2:s>D-c?T-(D-s)*2:e+(s-c)*(T-2*e)/(D-2*c)};
function navPos(L,s){let i=1;while(i<L.c.length-1&&L.c[i]<s)i++;const a=L.g[i-1],b=L.g[i],q=Math.max(0,Math.min(1,(s-L.c[i-1])/((L.c[i]-L.c[i-1])||1)));return{p:[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q],i,a,b}}
function navSnap(L,p){let o={d:1e9,s:0};const kx=Math.cos(p[1]*Math.PI/180);for(let i=1;i<L.g.length;i++){const a=L.g[i-1],b=L.g[i],ux=(b[0]-a[0])*kx,uy=b[1]-a[1],q=Math.max(0,Math.min(1,((p[0]-a[0])*kx*ux+(p[1]-a[1])*uy)/((ux*ux+uy*uy)||1))),d=navKm(p,[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]);if(d<o.d)o={d,s:L.c[i-1]+(L.c[i]-L.c[i-1])*q}}return o}
// pe jos: distanță aproximată din linia dreaptă (x1,3, cel mult cât drumul auto), la 5 km/h
const navEnd=v=>[v.lo,v.la],navFoot=(v,p=HOME)=>Math.min(p===HOME?v.km:1e9,navKm(p,navEnd(v))*1.3),KMH=5;
const navTot=(v,md=NAV.md)=>md==='foot'?navFoot(v)/KMH*60:v.min,navSt=(v,m)=>NAV.md==='foot'?v.km*Math.max(0,Math.min(1,m/navTot(v))):navAt(v,m),navMt=(v,s)=>NAV.md==='foot'?s/v.km*navTot(v):navMin(v,s);
const navOff=()=>!!NAV.gps&&NAV.gps.d>=.5;
// kilometrii și minutele rămase pentru un mod de deplasare, din poziția GPS sau din poziția estimată
function navLeft(md){const v=V[NAV.k],g=NAV.gps,s=navS();
  if(md==='foot'){const k=g?navFoot(v,g.p):navFoot(v)*(1-s/v.km);return[k,k/KMH*60]}
  if(navOff()){const k=navKm(g.p,navEnd(v))*Math.max(1.2,Math.min(1.7,v.km/(navKm(HOME,navEnd(v))||1)));return[k,k/(v.km/v.min)]}
  return[Math.max(0,v.km-s),Math.max(0,v.min-navMin(v,s))]}
const navEl=()=>NAV.base+(NAV.t0?(Date.now()-NAV.t0)/6e4:0),navS=()=>NAV.gps&&!navOff()?NAV.gps.s:0;
const navSave=()=>ls.set('nav',{k:NAV.k,base:NAV.base,t0:NAV.t0,md:NAV.md});
function navOpen(k){
  if(!V[k]?.g)return;if(dlg.open)dlg.close();navStop();const r=false,o=null; // fără GPS poziția nu se mișcă: nicio cursă simulată
  NAV={k,md:r&&o.md==='foot'?'foot':'car',ge:0,base:r?o.base:0,t0:r?o.t0:0,L:navLine(V[k]),fol:!!r,span:V[k].km>20?900:560,gps:null,lock:null,w:null,iv:0};
  U.vsel=k;if(!list().some(m=>m.v===k))F={...F0};saveU();
  navGps();if(!FS)full(true);else render();if(r)navGo()}
function navStop(){if(!NAV)return;clearInterval(NAV.iv);if(NAV.w!=null)navigator.geolocation.clearWatch(NAV.w);NAV.lock?.release?.().catch(()=>{});NAV=null;$('#nvp')?.remove();$('.mapp')?.classList.remove('navon')}
function navClose(){ls.set('nav',null);navStop();full(false)}
function navGps(){const n=NAV;if(!navigator.geolocation){n.ge=2;return}if(n.w!=null)navigator.geolocation.clearWatch(n.w);n.ge=0;
  try{n.w=navigator.geolocation.watchPosition(e=>{if(NAV!==n)return;const p=[e.coords.longitude,e.coords.latitude],f=!n.gps;n.ge=0;n.gps={p,acc:e.coords.accuracy,...navSnap(n.L,p)};if(f)n.fol=true;navTick()},e=>{if(NAV===n){n.gps=null;n.ge=e.code||2;navTick()}},{enableHighAccuracy:true,maximumAge:2000,timeout:20000})}catch{n.ge=2}}
const navAsk=()=>{const n=NAV;navGps();navUi();setTimeout(()=>{if(NAV===n&&n.ge)toast(n.ge===1?'Accesul la locație este blocat pentru această aplicație.':'Poziția GPS nu este disponibilă acum.')},900)};
function navMode(md){const s=navS(),run=!!NAV.t0;NAV.md=md;if(!NAV.gps){NAV.base=navMt(V[NAV.k],s);if(run)NAV.t0=Date.now()}navSave();navTick()}
const navDur=m=>{m=Math.max(0,Math.ceil(m-1e-6));return m>=60?`${Math.floor(m/60)}<small> h </small>${m%60}<small> min</small>`:`${m}<small> min</small>`};
function navGo(){ // pornire: ceas, ecran activ, GPS dacă este permis
  if(!NAV.t0)NAV.t0=Date.now();NAV.fol=true;navSave();clearInterval(NAV.iv);NAV.iv=setInterval(navTick,1000);navWake();
  navTick()}
const navWake=()=>{const n=NAV;navigator.wakeLock?.request('screen').then(l=>{if(NAV===n&&n.t0)n.lock=l;else l.release()}).catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(NAV?.t0&&!document.hidden){navWake();navTick()}});
function navPause(){NAV.base=Math.min(navTot(V[NAV.k]),navEl());NAV.t0=0;clearInterval(NAV.iv);NAV.lock?.release?.().catch(()=>{});NAV.lock=null;navSave();navTick()}
function navCam(){if(!NAV||!MAPI)return;if(NAV.fol){const p=NAV.gps?NAV.gps.p:navPos(NAV.L,navS()).p;MAPI.center(p[0],p[1],NAV.span)}else MAPI.soon()}
const navFree=()=>{if(NAV?.fol){NAV.fol=false;navUi()}};
function navOn(){ // după fiecare desenare a hărții
  const x=$('.mapp');x.classList.add('navon');$('#nvp')?.remove();const v=V[NAV.k],e=document.createElement('section');e.id='nvp';e.setAttribute('aria-label','Navigare');
  const m=NAV.m=fut().find(m=>m.v===NAV.k);
  e.innerHTML=`<header><span style="--s:46px">${vcrest(NAV.k)}</span><div><h2>${esc(v.n)}</h2><p>${iAd(v)}</p></div><button class="rb s" data-act="nvx" aria-label="Închidere navigare">${ic('x',16)}</button></header><div class="nvt" role="group" aria-label="Mod de deplasare">${[['car','car','Mașină'],['foot','walk','Pe jos']].map(([k,i,t])=>`<button data-act="nvd" data-k="${k}">${ic(i,20)}<span>${t}<b class="num" id="nv-${k}"></b></span></button>`).join('')}</div><div class="nvk"><b class="fig num" id="nv-m"></b><dl><div><dt>Rămași</dt><dd class="num" id="nv-d"></dd></div><div><dt>Sosire</dt><dd class="num" id="nv-a"></dd></div></dl></div><input type="range" id="nv-r" min="0" max="1000" step="1" aria-label="Poziția pe traseu"><p class="nvs"><span id="nv-s" role="status"></span><button class="lk" data-act="nvg" id="nv-g" hidden>Activare GPS</button></p>${m?`<p class="nvm">${ic('ball',14)}<span>${esc(m.hc)} – ${esc(m.ac)}, ${+m.d.slice(8)} ${ms(m.d)}, ora ${esc(m.t)}<i id="nv-o"></i></span></p>`:''}<div class="btns"><button class="btn p" data-act="nvp" id="nv-p"></button><button class="btn" data-act="nvf" id="nv-f"></button><a class="btn" id="nv-l" target="_blank" rel="noopener">${ic('nav',18)}<span id="nv-lt"></span></a></div>`;
  x.append(e);$('#nv-r').oninput=q=>{NAV.base=navMt(v,q.target.value/1000*v.km);if(NAV.t0)NAV.t0=Date.now();NAV.fol=true;navSave();navUi();navCam()};
  navUi();if(NAV.fol)navCam();else MAPI.select(NAV.k)}
function navUi(){
  if(!NAV||!$('#nvp'))return;const v=V[NAV.k],s=navS(),off=navOff(),g=NAV.gps,A={car:navLeft('car'),foot:navLeft('foot')},[km,l]=A[NAV.md],end=g?navKm(g.p,navEnd(v))<.12:v.km-s<.05;
  for(const k in A){const b=$('#nv-'+k);b.innerHTML=navDur(A[k][1]);b.closest('button').setAttribute('aria-pressed',NAV.md===k)}
  $('#nvp').dataset.e=end?'':l<20?'g':l<=40?'o':'r';$('#nv-m').innerHTML=end?'Sosire':navDur(l);$('#nv-d').textContent=nr(km,1)+' km';
  const T=n=>new Date(n).toISOString().slice(11,16);const ar=new Date(Date.now()+l*6e4).toISOString(),dz1=ar.slice(0,10);$('#nv-a').textContent=(dz1!==new Date().toISOString().slice(0,10)?`${+dz1.slice(8)} ${ms(dz1)}, `:'')+ar.slice(11,16);
  const o=$('#nv-o'),lv=NAV.m&&ts(NAV.m)-(MSOS+l)*6e4;if(o)o.textContent=l<360&&lv>Date.now()?`. Plecare recomandată la ${T(lv)}.`:'.';
  $('#nv-l').href=maps(v).replace('driving',NAV.md==='foot'?'walking':'driving');
  const r=$('#nv-r'),pc=off?0:s/v.km;if(document.activeElement!==r||NAV.t0||g)r.value=pc*1000;r.style.setProperty('--v',pc*100+'%');r.disabled=true;r.hidden=!g;$('#nv-p').hidden=$('#nv-f').hidden=!g;$('#nv-l').className='btn'+(g?'':' p');$('#nv-lt').textContent=g?'Google Maps':'Pornire în Google Maps';
  const t=g?off?'GPS activ, în afara traseului salvat. Timp aproximativ':`GPS activ, precizie ${Math.round(g.acc)} m`:'Timp calculat din Reykjavík, fără GPS și fără trafic',t2=t+(NAV.md==='foot'?' · pe jos la 5 km/h':'');
  if($('#nv-s').textContent!==t2)$('#nv-s').textContent=t2;$('#nv-s').parentNode.className='nvs '+(g?off?'wa':'ok':'');$('#nv-g').hidden=true;
  const p=NAV.t0?'pause':'play',b=$('#nv-p');if(b.dataset.s!==p){b.dataset.s=p;b.innerHTML=ic(p,15)+(NAV.t0?'Pauză':'Pornire')}
  const f=NAV.fol?'a':'c',c=$('#nv-f');if(c.dataset.s!==f){c.dataset.s=f;c.innerHTML=NAV.fol?ic('fold',15)+'Tot traseul':ic('pin',15)+'Recentrare'}}
function navTick(){if(!NAV)return;if(!$('#nvp'))return;navUi();navCam()}
const navView=()=>{if(NAV.fol){NAV.fol=false;MAPI.select(NAV.k)}else{NAV.fol=true;navCam()}navUi()};
// desenul peste hartă: partea parcursă, partea rămasă și poziția
function navPaint(el,svg,sx,sy){
  const s=navS(),q=navPos(NAV.L,s),f=p=>PX(p[0]).toFixed(1)+' '+PY(p[1]).toFixed(1),d=a=>a.length>1?'M'+a.map(f).join('L'):'';
  $('.nvd',svg).setAttribute('d',d([...NAV.L.g.slice(0,q.i),q.p]));$('.nvh',svg).setAttribute('d',d([q.p,...NAV.L.g.slice(q.i)]));$('.nvl',svg).setAttribute('d',d([q.p,...NAV.L.g.slice(q.i)]));
  let k=$('.puck',el);if(!k){k=document.createElement('i');k.className='puck';k.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500 19 20l-7-3.600L5 20Z"/></svg>';$('.pins',el).after(k)}
  const p=NAV.gps?NAV.gps.p:q.p,an=Math.atan2(PX(q.b[0])-PX(q.a[0]),PY(q.a[1])-PY(q.b[1]))*180/Math.PI;k.style.transform=`translate(${sx(PX(p[0])).toFixed(1)}px,${sy(PY(p[1])).toFixed(1)}px) rotate(${an.toFixed(0)}deg)`}
