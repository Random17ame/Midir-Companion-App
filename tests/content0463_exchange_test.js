'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('Companion Files/content-bastion.js','utf8'),storage=new Map(),key='arcana-bastion-prototype-v1';
let blocked=false,notices=0;
const cx={console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(blocked)throw Error('quota');storage.set(k,v)}},MIDIR_ACHIEVEMENT_DELIVERY:{progress:()=>notices++}};
cx.window=cx;storage.set(key,JSON.stringify({cleared:3,checkpoint:4,treasures:['1:4','1:4','fake']}));
vm.createContext(cx);vm.runInContext(source,cx);
const C=cx.MIDIR_BASTION_CORE,B=cx.MIDIR_BASTION,p=()=>B.exportState();
A.equal(p().shop.marks,18);A.equal(p().records.clears,0);A.equal(p().treasures.length,1);A.equal(p().checkpoint,4);
const r=C.makeRun(1,'fa');
const secret=r.f.rooms.find(x=>x.puzzle?.kind==='secret'&&!p().treasures.includes('1:'+x.id));
C.finishPuzzle(r,secret);A.equal(p().shop.marks,21);C.finishPuzzle(r,secret);A.equal(p().shop.marks,21);
let s=C.makeRun(1,'fa');s.room=s.f.exit;Object.assign(s.player,C.exitSpot(s));C.interact(s);A.equal(p().shop.marks,21,'locked exit cannot pay');
for(const room of s.f.rooms)if(room.puzzle&&room.puzzle.kind!=='secret'){s.solved.add(room.id);s.enc[room.id].remaining=0;}C.interact(s);A.equal(p().shop.marks,26);A.equal(p().records.clears,1);A.equal(p().records.byArcana.fa[0],1);C.interact(s);A.equal(p().shop.marks,26);
const old=JSON.stringify(p().expedition);
const id='midir-reforge-sandbox-v1';let wallet={ducats:0,tools:0};
cx.MIDIR_REFORGE={exportState:()=>({...wallet}),importState:v=>{wallet={...v};storage.set(id,JSON.stringify(wallet))},addDucats:n=>{wallet.ducats+=n;storage.set(id,JSON.stringify(wallet));return wallet.ducats},addDazzlingTools:n=>{wallet.tools+=n;storage.set(id,JSON.stringify(wallet));return true}};
A(C.purchaseShop('ducats'));A.equal(wallet.ducats,1000);A.equal(p().shop.marks,18);A.equal(p().shop.spent,8);A.equal(p().shop.purchases.ducats,1);A.equal(JSON.stringify(p().expedition),old);
A(!C.purchaseShop('nonexistent'));A(!C.purchaseShop('training'));A.equal(p().shop.marks,18);
blocked=true;A(!C.purchaseShop('ducats'));blocked=false;A.equal(p().shop.marks,18);A.equal(wallet.ducats,1000);
cx.MIDIR_REFORGE.addDucats=n=>{wallet.ducats+=n;return wallet.ducats};A(!C.purchaseShop('ducats'));A.equal(p().shop.marks,18);A.equal(wallet.ducats,1000,'provider save failure rolls back');
let tickets=0;cx.MIDIR_EV_DEFENSE={exportState:()=>({tickets}),importState:v=>{tickets=v.tickets},grantTickets:n=>{tickets+=n;storage.set('midir-ev-tower-lab-v1',JSON.stringify({tickets}))}};A(C.purchaseShop('ticket'));A.equal(tickets,1);A.equal(p().shop.marks,10);
const backup=p();B.importState(backup);A.equal(p().shop.marks,10);A.equal(p().records.clears,1);A(notices>0);
const app=fs.readFileSync('Companion Files/app.js','utf8'),start=app.indexOf('const achievementKinds='),end=app.indexOf('\n];',start);
vm.runInContext(app.slice(start,end+3)+';this.defs=achievementKinds;',cx);
const defs=cx.defs.filter(x=>x.id.startsWith('bastion-'));A.equal(new Set(defs.map(x=>x.id)).size,defs.length);
A.equal(defs.find(x=>x.id==='bastion-floor-20').planned,undefined);
for(let n=40;n<=100;n+=10)A.equal(defs.find(x=>x.id==='bastion-floor-'+n).planned,true);
for(let k of Object.keys(C.KITS))A.equal(defs.find(x=>x.id==='bastion-century-'+k).planned,true);
// Older milestones are explicit calls; encounter challenges use a shared persisted-evidence loop.
const challengeIds=new Set(C.BASTION_CHALLENGES.map(d=>d.id));
for(const d of defs)if(d.planned){A(!app.includes('add("'+d.id+'"'),'future awards cannot evaluate');A(!challengeIds.has(d.id),'planned challenge cannot evaluate');}else if(!challengeIds.has(d.id))A(app.includes('add("'+d.id+'"'),'active rule '+d.id);
for(const d of C.BASTION_CHALLENGES){const actual=defs.find(x=>x.id===d.id);A(actual&&!actual.planned,'registered active challenge '+d.id);A.equal(actual.name,d.name);A.equal(actual.description,d.description);}
// Run the actual achievement evaluator block against persisted progress, not a duplicate formula.
const awardBlock=app.slice(app.indexOf(' const bastion=window.MIDIR_BASTION?.getProgress?.()'),app.indexOf(' const thetaAwards='));
cx.MIDIR_VERTRAG={exportState:()=>({spentPoints:500,skins:['a','b','c','d','e'],gear:{a:{owned:1},b:{owned:1},c:{owned:1},d:{owned:1},e:{owned:1}}})};
const unlocked=[];cx.add=(id)=>unlocked.push(id);vm.runInContext('(()=>{'+awardBlock+'})()',cx);
for(const id of ['bastion-floor-1','bastion-secret-1','bastion-shop-first','bri-shop-100','bri-shop-500','bri-skins','bri-gear'])A(unlocked.includes(id),id);
for(const id of ['bastion-floor-5','bastion-floor-20','bastion-floor-100','bastion-kit-fa','bastion-shop-all','bri-shop-2000'])A(!unlocked.includes(id),id);
const finale=C.makeRun(20,'fa');finale.room=finale.f.exit;Object.assign(finale.player,C.exitSpot(finale));for(const room of finale.f.rooms){finale.enc[room.id].remaining=0;if(room.puzzle&&room.puzzle.kind!=='secret')finale.solved.add(room.id);}C.interact(finale);A(finale.winner);vm.runInContext('(()=>{'+awardBlock+'})()',cx);A(unlocked.includes('bastion-floor-20'));A(!unlocked.includes('bastion-floor-30'));
const final30=C.makeRun(30,'fa');final30.room=final30.f.exit;Object.assign(final30.player,C.exitSpot(final30));for(const room of final30.f.rooms){final30.enc[room.id].remaining=0;if(room.puzzle&&room.puzzle.kind!=='secret')final30.solved.add(room.id);}C.interact(final30);A(final30.winner);vm.runInContext('(()=>{'+awardBlock+'})()',cx);A(unlocked.includes('bastion-floor-30'));A(!unlocked.includes('bastion-floor-40'));
const cacheBackup=p(); cacheBackup.arcanaProgress.fa.treasures=Array.from({length:30},(_,i)=>C.makeRun(i+1,'fa').f.rooms.filter(r=>r.puzzle?.kind==='secret').map(r=>(i+1)+':'+r.id)).flat().slice(0,200);B.importState(cacheBackup);vm.runInContext('(()=>{'+awardBlock+'})()',cx);A(unlocked.includes('bastion-secret-200')); 
// Exercise the actual dynamic award bridge against a clean profile and each saved challenge.
const challengeBackup=p();
const evaluate=()=>{unlocked.length=0;vm.runInContext('(()=>{'+awardBlock+'})()',cx);return unlocked.filter(id=>challengeIds.has(id));};
const blank=p();blank.records.challenges=[];B.importState(blank);A.equal(evaluate().length,0,'no challenge without evidence');
for(const id of challengeIds){const profile=p();profile.records.challenges=[id];B.importState(profile);A.deepEqual(evaluate(),[id],'persisted challenge awards only '+id);}
B.importState(challengeBackup);
A(app.includes('bastion:window.MIDIR_BASTION?.exportState?.()'));A(app.includes('trainingExtras?.bastion'));A(fs.readFileSync('Companion Files/lazy-features.js','utf8').includes("bastion:['arcana-bastion-prototype-v1']"));
console.log('PASS Bastion migration, unique secrets, validated clear, shop grant/rollback, resource isolation, backup and future award catalog.');
