'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'Companion Files/pwa.js'),'utf8');
const block=source.slice(source.indexOf(" const APP_RELEASE='0.4.49a'"),source.lastIndexOf('\n}\n})();'));
const turn=()=>new Promise(r=>setImmediate(r));
function emitter(obj={}){const events=new Map();return Object.assign(obj,{addEventListener(n,cb){if(!events.has(n))events.set(n,[]);events.get(n).push(cb)},emit(n){for(const cb of events.get(n)||[])cb({})}})}
async function setup(){
 let badge,hint,latest='0.4.49a',reloaded=0,fetched=0,updateCalls=0,approval=true,blocked=true,failProbe=false,net=true,downloadFail=false;
 const node=()=>({textContent:'',disabled:false,title:'',classList:{toggle(){}},setAttribute(){},insertAdjacentElement(_,e){hint=e},remove(){if(hint===this)hint=null}});
 const document=emitter({baseURI:'https://example.invalid/companion/Companion%20Files/',readyState:'complete',visibilityState:'visible',createElement(){return node()},querySelector(){return {append(n){badge=n}}},getElementById(){return hint}});
 const sw=emitter({controller:null,register:async()=>registration});const window=emitter({confirm:()=>approval});
 function worker(version){return emitter({state:'installed',postMessage(d,ports){queueMicrotask(()=>{let result;if(d.type==='arcana-offline-status')result={ready:true,missing:0,version};else if(d.type==='arcana-apply-update'){assert.equal(d.version,version);result=blocked?{ok:false,reason:'other-windows'}:{ok:true};if(result.ok){queueMicrotask(()=>{sw.controller=this;registration.waiting=null;sw.emit('controllerchange')})}}else throw Error(d.type);ports[0].send(result)})}})}
 sw.controller=worker('0.4.49a');
 const registration=emitter({waiting:null,installing:null,update:async()=>{updateCalls++;if(downloadFail)throw Error('offline');registration.waiting=worker(latest);registration.emit('updatefound')}});
 const navigator={serviceWorker:sw,storage:{persist:async()=>true},get onLine(){return net}};
 class MessageChannel{constructor(){this.port1={onmessage:null,close(){}};this.port2={send:d=>this.port1.onmessage?.({data:d})}}}
 const context={window,document,navigator,location:{reload(){reloaded++}},MessageChannel,URL,AbortController,Date,WeakSet,setTimeout:(fn,ms)=>{const t=setTimeout(fn,ms);if(ms>=10000)t.unref();return t},clearTimeout,setInterval:()=>0,
  fetch:async(url,opts)=>{fetched++;assert(url.pathname.endsWith('/companion/arcana-release.json'));assert(url.searchParams.has('check'));assert.equal(opts.cache,'no-store');if(failProbe)throw Error('network');return {ok:true,json:async()=>({schema:1,version:latest})}},
  offlineCheck:0,offlineReady:false,offlineState:'',dialog:null,installControls(){},translate(){},console};
 vm.runInNewContext(block,context);await turn();await turn();
 return {get badge(){return badge},get hint(){return hint?.textContent||''},get fetched(){return fetched},get updateCalls(){return updateCalls},get reloaded(){return reloaded},sw,registration,
 setLatest(v){latest=v},setBlocked(v){blocked=v},setApproval(v){approval=v},setNet(v){net=v},setProbeFailure(v){failProbe=v},setDownloadFailure(v){downloadFail=v},online(){window.emit('online')}};
}
(async()=>{
 const a=await setup();assert.equal(a.badge.textContent,'Offline ready');
 await a.badge.onclick();assert.equal(a.hint,'You are up to date.');assert.equal(a.updateCalls,0);
 a.setLatest('0.4.49b');await a.badge.onclick();assert.equal(a.badge.textContent,'Updates Available');assert.equal(a.updateCalls,0,'check alone does not start download');
 a.setDownloadFailure(true);await a.badge.onclick();assert.equal(a.badge.textContent,'Updates Available');assert.match(a.hint,/download failed/);assert.equal(a.reloaded,0);
 a.setDownloadFailure(false);await a.badge.onclick();assert.match(a.hint,/Close other Companion tabs/);assert.equal(a.updateCalls,2);assert.equal(a.reloaded,0);assert.equal(a.badge.textContent,'Updates Available');
 a.setBlocked(false);a.setApproval(false);await a.badge.onclick();assert.match(a.hint,/ready to restart/);assert.equal(a.updateCalls,2,'already staged worker reused');assert.equal(a.reloaded,0);
 a.setApproval(true);await a.badge.onclick();await turn();assert.equal(a.reloaded,1);
 const b=await setup();b.setNet(false);let before=b.fetched;await b.badge.onclick();assert.equal(b.fetched,before);assert.match(b.hint,/Offline/);assert.equal(b.badge.textContent,'Offline ready');
 b.setNet(true);b.setProbeFailure(true);await b.badge.onclick();assert.match(b.hint,/Could not check/);assert.equal(b.badge.textContent,'Offline ready');
 b.setProbeFailure(false);b.setLatest('0.4.50');b.online();await turn();await turn();assert.equal(b.badge.textContent,'Updates Available');assert.equal(b.updateCalls,0);
 console.log('PASS offline button: network-only version check, passive detection, suffix ordering, manual download, retry, multiple-window gate, cancel, reuse staged worker, reload and offline handling (UI doubles)');
})().catch(e=>{console.error(e);process.exitCode=1});
