const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=process.argv[2]||require('path').resolve(__dirname,'..');
const file=require('path').join(root,'Companion Files/i18n.js');
const code=fs.readFileSync(file,'utf8');
let stored='en',output=[];
function CanvasRenderingContext2D(){};
CanvasRenderingContext2D.prototype.fillText=function(t){output.push('fill:'+t)};
CanvasRenderingContext2D.prototype.strokeText=function(t){output.push('stroke:'+t)};
const document={documentElement:{lang:'en'},getElementById:()=>null,createTreeWalker:()=>({nextNode:()=>false}),querySelectorAll:()=>[],body:null};
const window={CanvasRenderingContext2D,MutationObserver:null};
const context={window,document,localStorage:{getItem:()=>stored,setItem:(k,v)=>stored=v},NodeFilter:{SHOW_TEXT:4},Node:{TEXT_NODE:3},console};
vm.runInNewContext(code,context,{filename:'i18n.js'});
const i=window.MIDIR_I18N;
const smoke=(lang,values)=>{i.set(lang);for(const [en,expected] of values)assert.strictEqual(i.t(en),expected,en+' '+lang)};
smoke('es',[['Time Trial','Contrarreloj'],['POWER STRUGGLE','PULSO DE FUERZA'],['Wave 12/50','Oleada 12/50'],['Score 25','Puntuación 25'],['This label is unknown','This label is unknown']]);
smoke('ko',[['Time Trial','시간 제한 도전'],['POWER STRUGGLE','힘겨루기'],['Mana Pressure','마나 압력']]);
smoke('en',[['Time Trial','Time Trial'],['Mana Pressure','Mana Pressure']]);
const version=fs.readFileSync(require('path').join(root,'README.md'),'utf8').match(/^# Arcana Companion (\d+\.\d+\.\d+[a-z]?)/)[1];const badge='Offline Companion '+version;
assert(fs.readFileSync(require('path').join(root,'Midir Companion.html'),'utf8').includes('>'+badge+'</span>'));
smoke('en',[[badge,badge]]);smoke('ko',[['Calculating recorded results…','기록 결과 계산 중…']]);smoke('es',[['Calculating recorded results…','Calculando resultados registrados…']]);smoke('ko',[[badge,'오프라인 컴패니언 '+version]]);smoke('es',[[badge,'Companion sin conexión '+version]]);
for(const v of ['0.4.27a','0.4.27b','0.4.28','0.4.28a','0.4.28b','0.4.28c','0.4.28d','0.4.28e','0.4.28f','0.4.28g','0.4.28h','0.4.28i','0.4.28j','0.4.28k','0.4.29','1.2.3','9.8.7z']){smoke('ko',[['Offline Companion '+v,'오프라인 컴패니언 '+v]]);smoke('es',[['Offline Companion '+v,'Companion sin conexión '+v]]);}
for(const lang of ['ko','es']){i.set(lang);for(const label of ['Receive an observed Tuan extension of Overture or Vivace in a session report.','Receive an observed Tuan extension of March Song in a session report.','Receive an observed Tuan music extension (explicit marker or qualifying duration pattern).'])assert.notStrictEqual(i.t(label),label);}
for(const lang of ['ko','es']){i.set(lang);assert.notStrictEqual(i.t('Skip the Vault on launch and load features when needed.'),'Skip the Vault on launch and load features when needed.');}
i.setup();i.set('es');const ctx=new window.CanvasRenderingContext2D();ctx.fillText('Time Trial');ctx.strokeText('Score 25');assert.deepStrictEqual(output,['fill:Contrarreloj','stroke:Puntuación 25']);
i.set('en');ctx.fillText('Time Trial');assert.strictEqual(output[2],'fill:Time Trial');
console.log('Localization 0.3.10 multilingual dictionary + dynamic counter + canvas tests passed');
