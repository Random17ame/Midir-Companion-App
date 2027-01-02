const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
require('../Companion Files/patch-notes.js');
const p=global.ARCANA_PATCH_NOTES, key='arcana-patch-notes-seen-version';
function storage(values={}){return Object.assign({getItem(k){return this[k]??null},setItem(k,v){this[k]=v}},values)}
let s=storage();
assert.equal(p.markVersion(s,'0.4.93m'),false);
assert.equal(p.markVersion(s,'0.4.93m'),false);
assert.equal(p.markVersion(s,'0.4.93n'),true);
assert.equal(p.markVersion(s,'0.4.93n'),false);
assert.equal(p.markVersion(s,'0.4.93m'),false);
assert.equal(p.markVersion(storage({'midir-companion-01':'existing'}),'0.4.93m'),true);
assert.equal(p.markVersion(storage({[key]:'0.4.92'}),'0.4.93m'),true);
assert.equal(p.markVersion(storage({[key]:'invalid'}),'0.4.93m'),false);
const body='## Changes\n- **Test**\n- [Official](https://example.com/path)\n<script>alert(1)</script>\n[Bad](javascript:alert(1))';
const html=p.listing({schema:1,releases:[{title:'<first>',tag:'v0.4.93m',date:'2027-01-01',body},{title:'Old',tag:'v0.4.92',date:'2026-12-31',body:'older'}]});
assert.equal((html.match(/<details class="patch-note" open>/g)||[]).length,1);
assert.match(html,/&lt;first&gt;/);assert.match(html,/<strong>Test<\/strong>/);
assert.match(html,/href="https:\/\/example.com\/path"/);assert(!html.includes('<script>'));assert(!html.includes('href="javascript:'));
assert.match(p.listing({schema:1,releases:[]}),/No published release notes/);
const tasks=[],make=()=>({children:[],classList:{add(v){this.added=v}},append(child){this.children.push(child)},setAttribute(){},remove(){this.removed=true}});
const doc={createElement:make,body:make()},timer=(fn,ms)=>tasks.push({fn,ms});let opens=0;
let toast=p.toast(doc,()=>opens++,timer);
assert.equal(toast.children[0].textContent,'See patch notes for more details about this update');
assert.deepEqual(tasks.map(x=>x.ms),[2820,3000]);
tasks[0].fn();assert.equal(toast.classList.added,'patch-update-fading');
tasks[1].fn();assert(toast.removed);assert.equal(opens,0);
toast=p.toast(doc,()=>opens++,timer);toast.children[0].onclick();assert(toast.removed);assert.equal(opens,1);
const source=fs.readFileSync(path.join(root,'Companion Files/app.js'),'utf8');
assert.match(source,/data-overview-page="settings"[^]*?data-overview-page="patch-notes"/);
assert.match(source,/ARCANA_OPEN_PATCH_NOTES=\(\)=>\{setOverviewOpen\(false\);page\('patch-notes'\)/);
const sw=fs.readFileSync(path.join(root,'service-worker.js'),'utf8');
assert(sw.includes('./Companion Files/release-history.js'));assert(sw.includes('./Companion Files/patch-notes.js'));
for(const page of ['index.html','Arcana Companion.html','Midir Companion.html']){
 const markup=fs.readFileSync(path.join(root,page),'utf8');assert(markup.indexOf('src="patch-notes.js"')<markup.indexOf('src="app.js"'));assert(!markup.includes('src="release-history.js"'));
}
console.log('Patch Notes UI: safe rendering, one-time update, direct click, 3s timeout, offline wiring passed');
