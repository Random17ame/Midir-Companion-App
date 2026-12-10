"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const app=fs.readFileSync(path.join(__dirname,'../Companion Files/app.js'),'utf8');
const src=app.slice(app.indexOf('function achReadReuse('),app.indexOf('async function achStreamProjection('));
vm.runInNewContext(src+`
const c=achReadReuse(4096,2);const a={id:'a',damage:[1,2,3]},b={id:'b'},d={id:'d'};c.put(a);c.put(b);assert.equal(c.get('a'),a);c.put(d);assert.equal(c.get('b'),undefined);assert.equal(c.take('a'),a);assert.equal(c.get('a'),undefined);assert.equal(c.stats().entries,1);c.put({id:'oversized',text:'x'.repeat(5000)});assert.equal(c.get('oversized'),undefined);const cycle={id:'cycle'};cycle.self=cycle;c.put(cycle);assert.equal(c.get('cycle'),undefined);c.put({id:'d',text:'x'.repeat(5000)});assert.equal(c.get('d'),undefined);assert.equal(c.stats().estimatedBytes,0);const large=achReadReuse(2000,8);for(let i=0;i<20;i++){large.put({id:String(i),damage:[1,2,3]});assert(large.stats().estimatedBytes<=2000);assert(large.stats().entries<=8);}large.clear();assert.equal(large.stats().entries,0);assert.equal(large.stats().estimatedBytes,0);`,{assert});
console.log('PASS bounded LRU, ownership handoff, replacement, oversized/cyclic bypass, capacity and cleanup');
