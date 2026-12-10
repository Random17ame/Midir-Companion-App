'use strict';
// Exercise the shipped service worker with storage/network doubles; not a native PWA test.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'service-worker.js'),'utf8'),scope='https://example.invalid/companion/';
const listeners={},stores=new Map();let online=true,quota=false,claimed=false,skipped=false;
const key=req=>new URL(typeof req==='string'?req:req.url,scope).href;
const response=(text,status=200)=>new Response(text,{status});
const caches={async open(name){if(!stores.has(name)){const rows=new Map();stores.set(name,{rows,async match(req){return rows.get(key(req))?.clone()},async put(req,res){if(quota)throw Error('quota');rows.set(key(req),res.clone())},async addAll(paths){for(const p of paths){assert(fs.existsSync(path.join(root,typeof p==='string'?p:decodeURIComponent(new URL(p.url).pathname.slice(new URL(scope).pathname.length)))),String(p));rows.set(key(p),response('cached:'+key(p)))}}});}return stores.get(name)},async keys(){return [...stores.keys()]},async delete(name){return stores.delete(name)}};
const self={location:new URL(scope),registration:{scope},navigator:{storage:{estimate:async()=>({usage:1,quota:100})}},clients:{claim:async()=>{claimed=true}},skipWaiting:async()=>{skipped=true},addEventListener:(name,fn)=>listeners[name]=fn};
vm.runInNewContext(src+'\nthis.versions={SHELL,ART,CORE};',{self,caches,URL,Request,fetch:async req=>{if(!online)throw Error('offline');return response('network:'+req.url)}});
async function lifecycle(name){let wait;listeners[name]({waitUntil:p=>wait=p});await wait;}
function fetchEvent(relative,method='GET'){let reply;listeners.fetch({request:{url:new URL(relative,scope).href,method},respondWith:p=>reply=p});return reply;}
(async()=>{const shell=src.match(/const SHELL='([^']+)'/)[1],art=src.match(/ART='([^']+)'/)[1],core=JSON.parse(src.match(/const CORE=(\[.*?\]);/s)[1]);
 const html=fs.readFileSync(path.join(root,'Midir Companion.html'),'utf8');for(const m of html.matchAll(/<script[^>]*src="([^"]+)"/g))assert(core.includes('./Companion Files/'+m[1]),'missing shell script '+m[1]);
 await caches.open('midir-shell-previous');await caches.open('midir-art-previous');await caches.open('unrelated-app');await lifecycle('install');assert(!skipped,'updates must wait for old clients to close');await lifecycle('activate');assert(claimed);assert.deepEqual(new Set(await caches.keys()),new Set([shell,art,'unrelated-app']));
 online=false;for(const relative of ['index.html','Midir Companion.html','Companion Files/app.js','Companion Files/combat-worker.js','Companion Files/assets/herbs/base.png']){const res=await fetchEvent(relative);assert(res.ok);assert((await res.text()).startsWith('cached:'));}
 await assert.rejects(fetchEvent('Companion Files/not-cached.js'),/Offline asset unavailable/);online=true;quota=true;
 assert((await (await fetchEvent('Companion Files/app.js')).text()).startsWith('cached:'),'active shell must stay version-consistent online');assert((await (await fetchEvent('Companion Files/new.js')).text()).startsWith('network:'),'non-core online fallback');
 for(const relative of ['private.html','user-backup.zip','Companion Files/report.json','https://other.invalid/app.js','../other/app.js'])assert.equal(fetchEvent(relative),undefined);assert.equal(fetchEvent('index.html','POST'),undefined);
 console.log(`PASS ${core.length} core paths, HTML script coverage, install/activate and cache isolation, offline core reads, cache-first online shell, online cache quota failure, report and backup request exclusion (service-worker doubles)`);
})().catch(e=>{console.error(e);process.exitCode=1});
