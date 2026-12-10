'use strict';
// Evaluate the actual display helpers in a small instrumented DOM/storage-free fixture.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const app=fs.readFileSync(path.join(__dirname,'../Companion Files/app.js'),'utf8');
const markup=app.slice(app.indexOf('const craftLiveMarkup='),app.indexOf('\nfunction craftUpdate(){'));
const update=app.slice(app.indexOf('function craftDamageUpdate(){'),app.indexOf('function craftDamageCompleted('));
const calculate=app.slice(app.indexOf('function craftDamageCalculate('),app.indexOf('function craftDamagePanel('));
function node(){return {_html:'',_text:'',writes:0,set innerHTML(v){this._html=v;this.writes++},get innerHTML(){return this._html},set textContent(v){this._text=v;this.writes++},get textContent(){return this._text}}}
const total=node(),breakdown=node(),next=node();let lookups=0;const reference={ref:new Map([['strike',{value:250,estimated:false}]])};
const context={craftSession:{actions:[{skill:'strike'}],damageReference:reference},$:id=>id==='craft-damage-total'?total:breakdown,fmt:String,rhKey:x=>x.toLowerCase(),craftSkill:id=>{lookups++;return {name:id}},next};
vm.createContext(context);vm.runInContext(markup+'\n'+calculate+'\n'+update,context);
vm.runInContext("craftSetLiveMarkup(next,'first');craftDamageUpdate();for(let i=0;i<100;i++){craftSetLiveMarkup(next,'first');craftDamageUpdate()}",context);
assert.equal(lookups,1);assert.equal(next.writes,1);assert.equal(total.writes,1);assert.equal(total.textContent,'250');
vm.runInContext("craftSession.actions.push({skill:'strike'});craftDamageUpdate();craftSetLiveMarkup(next,'second')",context);
assert.equal(lookups,3);assert.equal(total.textContent,'500');assert.equal(next.writes,2);
context.craftSession.damageReference={ref:new Map([['strike',{value:300,estimated:true}]])};vm.runInContext('craftDamageUpdate()',context);
assert.equal(total.textContent,'600');assert(breakdown.textContent.includes('2 estimated-value actions'));
console.log('PASS Crafter: 100 unchanged timer ticks reuse score and markup; new action and reference replacement refresh exact value.');
