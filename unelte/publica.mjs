// Criptează datele unei aplicații și actualizează folderul date/. Nu conține și nu cere niciun secret: folosește cheia publică.
// node unelte/publica.mjs matchday data=f.json ligi=f.json vreme=f.json distante=f.json calendar=f.json matches=db.txt payouts=db.txt
// node unelte/publica.mjs hub crm=db.txt tasks=db.txt goals=… funds=… news=… gaps=… pages=… daily=… trash=… meta=…   (colecție goală: nume=gol)
// node unelte/publica.mjs <app> fix=f.json   schimbă doar partea fixă (rar, odată cu o versiune nouă de aplicație)
import{readFileSync as rd,writeFileSync as wr,existsSync as ex}from'fs';import{webcrypto as C,createHash}from'crypto';import{gzipSync}from'zlib';
const D=new URL('../date/',import.meta.url).pathname,[app,...a]=process.argv.slice(2),A=Object.fromEntries(a.map(x=>{const i=x.indexOf('=');return[x.slice(0,i),x.slice(i+1)]})),fail=m=>{console.error('OPRIT:',m);process.exit(1)},te=new TextEncoder;
const js=f=>JSON.parse(rd(f,'utf8')),col=f=>f==='gol'?{}:Object.fromEntries(rd(f,'utf8').split('\n').filter(l=>l.startsWith('{')).map(l=>JSON.parse(l)).filter(x=>x.data&&x.id).map(x=>[x.id,x.data]));
async function enc(name,o){const S=C.subtle,pub=await S.importKey('jwk',js(D+'cheie.json'),{name:'ECDH',namedCurve:'P-256'},false,[]),e=await S.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),r=new Uint8Array(await S.exportKey('raw',e.publicKey)),z=await S.deriveBits({name:'ECDH',public:pub},e.privateKey,256),h=await S.importKey('raw',z,'HKDF',false,['deriveKey']),k=await S.deriveKey({name:'HKDF',hash:'SHA-256',salt:r,info:te.encode('date-1')},h,{name:'AES-GCM',length:256},false,['encrypt']),iv=C.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await S.encrypt({name:'AES-GCM',iv,additionalData:te.encode(name)},k,gzipSync(JSON.stringify(o),{level:9})));wr(D+name,Buffer.concat([r,iv,ct]))}
const st=ex(D+'stare.json')?js(D+'stare.json'):{},now=new Date().toISOString(),H=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0,20),P=st[app]||{};
if(!/^(matchday|hub)$/.test(app))fail('aplicație necunoscută');
if(A.fix){const o=js(A.fix);await enc(app+'-fix.bin',o);st[app]={...P,f:app+'.bin',x:app+'-fix.bin',hx:H(o)}}
else{let o;
  if(app==='matchday'){for(const k of['data','ligi','vreme','distante','calendar','matches','payouts'])if(!A[k])fail('lipsește '+k);o={data:js(A.data),ligi:js(A.ligi),vreme:js(A.vreme),distante:js(A.distante),calendar:js(A.calendar),PATCH:col(A.matches),PAY:col(A.payouts)};if(!(o.data.matches?.length>20)||!o.data.venues||!o.ligi.lg||!o.vreme.at)fail('datele Matchday par incomplete')}
  else{const K=['crm','tasks','goals','funds','news','gaps','pages','daily','trash','meta'];for(const k of K)if(!A[k])fail('lipsește '+k);const c=Object.fromEntries(K.map(k=>[k,col(A[k])]));delete c.meta.sync;c.meta.acl={users:{local:{name:'Ionuț',role:'admin'}}};if(Object.keys(c.crm).length<100||Object.keys(c.tasks).length<5)fail('datele BPF Hub par incomplete');o={c}}
  const hd=H(o);if(P.hd===hd&&P.hx){console.log(app+': fără schimbări');process.exit(0)}await enc(app+'.bin',{...o,at:now});st[app]={...P,f:app+'.bin',x:app+'-fix.bin',hd,at:now}}
st[app].h=H([st[app].hd,st[app].hx]);wr(D+'stare.json',JSON.stringify(st,null,1)+'\n');console.log(app+': actualizat',st[app].at||now);
