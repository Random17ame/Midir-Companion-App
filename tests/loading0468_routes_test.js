'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const app=fs.readFileSync('Companion Files/app.js','utf8'),i18n=fs.readFileSync('Companion Files/i18n.js','utf8');
const helper=app.slice(app.indexOf('function loadingRouteTitle('),app.indexOf('function pane('));
const routes=[
 ['vault','','The Vault'],['home','','The Vault'],['imports','','The Vault'],['records','','The Vault'],['encounter','','The Vault'],
 ['rotation','reference','Arcana Simulators'],['rotation','reforge','Reforge Simulator'],['rotation','as-invaders','Crom Bás Invaders'],
 ['content','menu','Content Simulation'],['content','vertrag','Gate 1 · Vertrag Giant Survival'],['content','pizza','Gate 1 · Pizza Pattern'],
 ['content','rush','Gate 2 · Storm Rush'],['content','ddr','Gate 2 · 50% Horse DDR'],['content','gate3','Gate 3 · Divine Edge and Divine Spear'],
 ['content','shop','Brí Leith Training Shop'],['bastion','','Arcana Dungeon'],['debuff','','Debuff Academy'],['settings','','Settings'],
 ['content','toString','Content Simulation'],['unknown','','Arcana Companion']
];
for(const lang of ['en','ko','es']){
 const cx={window:{},localStorage:{getItem:()=>lang},esc:x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;')};
 vm.createContext(cx);vm.runInContext(i18n,cx);vm.runInContext(helper,cx);
 for(const [page,view,label] of routes){
  A.equal(cx.loadingRouteTitle(page,view),cx.esc(cx.window.MIDIR_I18N.t(label)));
  if(lang!=='en'&&page!=='unknown')A.notEqual(cx.loadingRouteTitle(page,view),label,'Translated destination: '+label);
 }
 A.equal(cx.loadingRouteTitle('rotation','ag-position'),cx.esc(cx.window.MIDIR_I18N.t('Field & Firing Lane Lab')));
}
A.match(app,/pane\(loadingRouteTitle\(state\.page,state\.page==='content'\?contentView:rotationView\),'<p class="hint" role="status">/);
A.doesNotMatch(app,/pane\('The Vault','<p class="hint" role="status">/);
// Execute the actual lazy render wrapper against a controlled asynchronous loader.
(async()=>{
 const jobs=[],root={innerHTML:''},state={page:'content',arcana:'as'};
 const cx={state,contentView:'pizza',lastHubArcana:'as',rotationView:'reference',rhExpanded:null,rhInteractiveCache:null,reportStorageBlocked:false,vaultIndexedJob:null,rhBoundedJob:null,rhBackgroundClear(){},bindLitanyApi(){},bindReforgeApi(){},window:{MIDIR_LAZY_FEATURES:{required:()=>['test'],claim(){},ready:()=>false,ensure:()=>new Promise((resolve,reject)=>jobs.push({resolve,reject}))}},esc:String,pane:(title,body)=>'<h2>'+title+'</h2>'+body,$:id=>id==='app'?root:null,render(){}};
 vm.createContext(cx);vm.runInContext(helper,cx);
 vm.runInContext(app.slice(app.indexOf('const lazyRenderOriginal=render;'),app.indexOf('// Achievement delivery is presentation-only.')),cx);
 cx.render();A.match(root.innerHTML,/<h2>Gate 1 · Pizza Pattern<\/h2>/);
 state.page='bastion';cx.render();A.match(root.innerHTML,/<h2>Arcana Dungeon<\/h2>/);
 jobs[0].reject(Error('stale'));await new Promise(r=>setImmediate(r));
 A.match(root.innerHTML,/<h2>Arcana Dungeon<\/h2>/);A.doesNotMatch(root.innerHTML,/Could not load feature/);
 jobs[1].reject(Error('current'));await new Promise(r=>setImmediate(r));
 A.match(root.innerHTML,/<h2>Arcana Dungeon<\/h2>/);A.match(root.innerHTML,/Could not load feature/);
 A.match(root.innerHTML,/lazy-feature-retry/);
 console.log('PASS route-specific saved-data and lazy loading headings, three languages, retry heading, and stale navigation protection.');
})().catch(e=>{console.error(e);process.exitCode=1;});
