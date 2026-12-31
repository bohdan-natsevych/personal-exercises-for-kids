// a stand-in for a phone: the real page and Firebase's real browser code, its own browser storage, its own internet switch
const {JSDOM,VirtualConsole,ResourceLoader}=require('jsdom'),net=require('net'),{webcrypto}=require('crypto'),{IDBFactory,IDBKeyRange}=require('fake-indexeddb');const FDB=require('fake-indexeddb');
const KEY='testkeytestkeytestkey234567',HOST='http://127.0.0.1:5000',DB='http://127.0.0.1:8080/v1/projects/demo-gym/databases/(default)/documents/family/'+KEY+'/saved';let errs=[];const sleep=(t)=>new Promise(r=>setTimeout(r,t));
async function until(f,ms=9000){const t=Date.now();for(;;){let v;try{v=f()}catch(e){v=false}if(v)return v;if(Date.now()-t>ms)return false;await sleep(25)}}
async function phone(name){const socks=new Set();let on=true;const srv=net.createServer(c=>{if(!on){c.destroy();return}const s=net.connect(8080,'127.0.0.1');socks.add(c);socks.add(s);c.pipe(s);s.pipe(c);for(const x of [c,s]){x.on('error',()=>{c.destroy();s.destroy()});x.on('close',()=>{socks.delete(x);c.destroy();s.destroy()})}});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const P={name,port:srv.address().port,idb:new IDBFactory(),ls:{},clear(){P.idb=new IDBFactory();P.ls={}},page:null,
 async net(v){on=v;if(!v)for(const s of socks)s.destroy();if(P.page)P.page.w.dispatchEvent(new P.page.w.Event(v?'online':'offline'))},
 async open(path='/f/'+KEY,o={}){const vc=new VirtualConsole();vc.on('jsdomError',e=>{errs.push(name+': '+e.message);});vc.on('error',(...a)=>{const t=a.map(String).join(' ');if(!/Could not reach|WebChannel|offline|Failed to obtain|RPC|INTERNAL UNHANDLED/.test(t))errs.push(name+' console: '+t.slice(0,300))});
  const dom=await JSDOM.fromURL(HOST+path,{runScripts:'dangerously',resources:'usable',virtualConsole:vc,pretendToBeVisual:true,beforeParse(w){
   Object.defineProperty(w,'GYM_CONFIG',{get:()=>({projectId:'demo-gym',apiKey:'fake',appId:'1:1:web:1',emulator:P.port}),set(){}});
   if(o.noIdb)Object.defineProperty(w,'indexedDB',{get(){return undefined}});else{w.indexedDB=P.idb;w.IDBKeyRange=IDBKeyRange;for(const k of ['IDBCursor','IDBCursorWithValue','IDBDatabase','IDBFactory','IDBIndex','IDBObjectStore','IDBOpenDBRequest','IDBRequest','IDBTransaction','IDBVersionChangeEvent'])w[k]=FDB[k]}
   for(const k in P.ls)w.localStorage.setItem(k,P.ls[k]);
   Object.defineProperty(w.navigator,'onLine',{get:()=>on});Object.defineProperty(w,'crypto',{value:webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.Uint8Array=Uint8Array;w.ArrayBuffer=ArrayBuffer;w.structuredClone=structuredClone;
   w.fetch=fetch;w.ReadableStream=ReadableStream;w.Headers=Headers;w.Request=Request;w.Response=Response;w.AbortController=AbortController;w.AbortSignal=AbortSignal;
   w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.IntersectionObserver=class{observe(){}unobserve(){}}}});
  const d=dom.window.document,q=(s)=>d.querySelector(s),qa=(s)=>[...d.querySelectorAll(s)],vis=(e)=>!e.closest('[hidden]');
  const h=P.page={d,q,qa,w:dom.window,btn:(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent===t&&vis(b)),note:()=>q('#save').textContent,score:()=>{const s=q('#score');return s&&vis(s)?s.textContent:'hidden'},wait:()=>vis(q('#wait'))?q('#wait').textContent:'',
   week:async n=>{q('#pick-'+n).click();await sleep(10)},day:async n=>{qa('.days button')[n].click();await sleep(10)},end:()=>q('.end .big').textContent,panel:(t)=>qa('.panel').find(p=>p.querySelector('h3').textContent===t),row:(t)=>qa('.rows li').find(l=>l.textContent.startsWith(t)),
   tap:async(t,root=d)=>{const b=h.btn(root,t);if(!b)throw new Error(name+': no button '+t);b.click();await sleep(30)},tickAll:async()=>{for(const c of qa('.move')){const p=h.btn(c,'Passed');if(p&&p.getAttribute('aria-pressed')!=='true'&&h.btn(c,'Not yet').getAttribute('aria-pressed')!=='true'){p.click();await sleep(5)}const b=c.querySelector('.tick');if(b.getAttribute('aria-pressed')!=='true'){b.click();await sleep(5)}}},
   type:async(sel,v,t)=>{q(sel).value=v;h.btn(d,t).form.dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));await sleep(120)},parent:async()=>{q('#parents').click();await sleep(10)}};
  await until(()=>q('#save')&&q('.days'));return h},
 async shut(){if(!P.page)return;P.ls={};const l=P.page.w.localStorage;for(let i=0;i<l.length;i++)P.ls[l.key(i)]=l.getItem(l.key(i));P.page.w.close();P.page=null;await sleep(30)}};return P}
const server=async()=>{const o={};let t='';do{const r=await (await fetch(DB+'?pageSize=300'+(t?'&pageToken='+t:''))).json();for(const x of r.documents||[])o[x.name.split('/').pop()]=x.fields;t=r.nextPageToken}while(t);return o};
const wipe=()=>fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-gym/databases/(default)/documents',{method:'DELETE'});
module.exports={phone,sleep,until,server,wipe,errs,KEY,DB};
