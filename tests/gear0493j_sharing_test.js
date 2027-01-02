'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window=global;
for(const f of ['gear-catalog','gear-item-icons','equipment-icons','reforge-data','echostone-talent-map','gear-loadouts'])require('../Companion Files/'+f+'.js');
const g=MIDIR_GEAR,p=g.normalize();
const add=(type,name,slot)=>{const i={...g.blankItem(type),name};p.items.push(i);p.base.slots[slot]=i.id;return i;};
add('Accessory','Ancient Horned Ring','accessory1');
add('Headgear','Custom hat','head');
add('Wings','Other (Enchantable) Wings','robe');
p.titles.push({id:'title-regression-1',kind:'main',name:'Example title',bonuses:'Max Damage +10'},{id:'title-regression-2',kind:'secondary',name:'Ancient Horned Ring',bonuses:'Magic Attack +10'});
p.base.slots.title=p.titles[0].id;p.base.slots.title2=p.titles[1].id;
const snapshot=g.showcaseData(p,'base');assert.equal(snapshot.entries.length,5);
for(const slot of ['title','title2']){
 const {entries}=g.showcaseData(p,'base',slot);
 assert.equal(entries.length,1);assert.equal(entries[0].icon,'');assert.equal(entries[0].symbol,'★');assert(entries[0].lines[0].startsWith('Bonuses:'));
}
const dir=path.resolve(__dirname,'../Companion Files');
const atlas=MIDIR_GEAR_SHARE_ICONS;
for(const [file,uri] of Object.entries(atlas)){
 assert(uri.startsWith('data:image/png;base64,'));
 assert.equal(Buffer.from(uri.split(',')[1],'base64').subarray(0,8).toString('hex'),'89504e470d0a1a0a',file);assert(!fs.existsSync(path.join(dir,file)));
}
for(const {path:file} of Object.values(MIDIR_GEAR_ITEM_ICONS))assert(atlas[file],file);
const draw=[],labels=[],downloads=[],colors=[];let attached=false,decodeFails=false;
global.Image=class {width=32;height=32;async decode(){assert(this.src.startsWith('data:image/png;base64,'));if(decodeFails)throw Error('decode failed');}};
const ctx={measureText:t=>({width:String(t).length*10}),fillRect(){colors.push(this.fillStyle);},strokeRect(){colors.push(this.strokeStyle);},fillText(t){labels.push(t);},drawImage(i){assert(i.src.startsWith('data:image/png;base64,'));draw.push(i.src);}};
global.getComputedStyle=()=>({getPropertyValue:k=>({'--bg':'#123456','--panel2':'#234567','--line':'#345678','--accent':'#aabbcc','--text':'#eeeeee','--muted':'#bbbbbb'})[k]||''});
global.document={documentElement:{},body:{append(){attached=true;}},createElement(tag){if(tag==='canvas')return {getContext:()=>ctx,toBlob(cb,format){assert.equal(format,'image/png');cb(new Blob(['mock'],{type:format}));}};if(tag==='a')return {click(){assert(attached);downloads.push(this.download);},remove(){attached=false;}};throw Error(tag);}};
global.URL={createObjectURL:()=> 'blob:local', revokeObjectURL(){}};
global.setTimeout=(cb)=>{cb();return 0;};
(async()=>{
 await g.exportShowcase(p,'base');assert.equal(draw.length,3);assert(labels.includes('★'));assert(colors.includes('#123456'));assert(colors.includes('#234567'));assert(colors.includes('#345678'));assert.equal(downloads.length,1);
 for(const slot of ['title','title2'])await g.exportShowcase(p,'base',slot);
 await g.exportShowcase(p,'base',null,{name:'Ancient Horned Ring',kind:'Upgrade',detail:'Test recommendation',sourceLabel:'Test source'});
 assert.equal(draw.length,4);assert(downloads.every(x=>x.endsWith('.png')));
 decodeFails=true;await g.exportShowcase(p,'base','accessory1');assert.equal(draw.length,4);assert(labels.includes('◇'));
 await assert.rejects(g.exportShowcase(g.normalize(),'base'),/No equipment to share/);
 assert.equal(downloads.length,5);assert.equal(attached,false);
 console.log('PASS full loadout titles, individual titles, recommendation, local embedded inventory icons, fallback symbols and download flow');
})().catch(err=>{console.error(err);process.exitCode=1;});
