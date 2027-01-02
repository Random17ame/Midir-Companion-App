const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const context={window:{},console};vm.createContext(context);
vm.runInContext(fs.readFileSync(__dirname+'/../Companion Files/ogham-runes.js','utf8'),context);
const O=context.window.MIDIR_OGHAM;
const expected=[
 ['ek','Flashing Steel: Sword Dance','Luis,Tinne,Peithe'],
 ['hs','Hymn of Resurrection: Chorus','Fearn,Coll,Uilleand'],
 ['dd','Twilight Surge: Gloaming','Sail,Gort,Emancholl'],
 ['as','Ignis Plume: Eruption','Nin,Cert,Emancholl'],
 ['sg','Deliver Judgment: Judgment Day','Beithe,Gétal,Iphin'],
 ['ev','Arc Impact: Overheat','Luis,Ruis,Ailm'],
 ['ag','Fatal Scope: Precision Optics','Sail,Muin,Idad'],
 ['fa','Elemental Compounding: Distillation','Fearn,Ruis,Onn'],
 ['mp','Live Wire: Web Sensation','Nin,Dair,Úr'],
 ['bb','Earthshaker: Crater','Beithe,Úath,Straiph']
];
assert.equal(O.RECIPES.length,30);
assert.equal(O.RECIPES.filter(r=>r.upcoming).length,0);
for(const [arc,name,words] of expected){
 const id=arc+'-3',recipe=O.RECIPES.find(r=>r.id===id);
 assert.equal(recipe.en,name);assert.equal(recipe.words.join(','),words);
 const p=O.init({});p.awakening[arc]=20;
 const runes=words.split(',').map(w=>O.addRune(p,w,'fine'));
 const ids=runes.map(r=>r.id);
 assert.equal(O.combinations(p,arc).find(r=>r.id===id).active,false);
 for(let i=0;i<3;i++)assert.equal(O.equip(p,arc,i,ids[i]),true);
 const active=O.combinations(p,arc).find(r=>r.id===id);
 assert.equal(active.active,true);assert.equal(active.points,5);
 assert.equal(O.recommendations(p,arc).find(r=>r.id===id).missing.length,0);
 O.alternateClear(p,arc);
 for(let i=0;i<3;i++)assert.equal(O.alternateEquip(p,arc,i,ids[i]),true);
 assert.equal(O.compareRuneSets(p,arc).synergyB.find(r=>r.id===id).active,true);
 O.alternateEquip(p,arc,2,null);
 assert.equal(O.compareRuneSets(p,arc).synergyB.find(r=>r.id===id).active,false);
 assert.equal(O.combinations(p,arc).find(r=>r.id===id).active,true);
}
console.log('PASS ten official NA third synergy names and recipes, activation, recommendations, and comparison');
