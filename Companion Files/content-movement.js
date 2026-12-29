/* Shared content-simulation movement: world coordinates, simulation seconds. */
(function(g){'use strict';
const ANCHOR=Object.freeze({skillId:27009,baseMeters:13,masterMeters:2,masterMultiplier:1.2,maxMeters:15.4,travelSeconds:.4});
function create(){return {loaded:false,flight:null,used:0};}
function active(s,now){return !!s?.flight&&now>=s.flight.start&&now<s.flight.end;}
function toggle(s,now){if(active(s,now))return false;s.loaded=!s.loaded;return s.loaded;}
function landing(from,to,unitsPerMeter,limit){if(!Number.isFinite(unitsPerMeter)||unitsPerMeter<=0||![from?.x,from?.y,to?.x,to?.y].every(Number.isFinite))return null;const max=ANCHOR.maxMeters*unitsPerMeter,dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy),ratio=d>max?max/d:1;return limit({x:from.x+dx*ratio,y:from.y+dy*ratio});}
function begin(s,from,to,now,unitsPerMeter,limit){if(!s.loaded||active(s,now))return false;const dest=landing(from,to,unitsPerMeter,limit);if(!dest||Math.hypot(dest.x-from.x,dest.y-from.y)<.01)return false;s.flight={from:{x:from.x,y:from.y},to:dest,start:now,end:now+ANCHOR.travelSeconds};s.loaded=false;s.used++;return true;}
// Returns true on the landing step too, preventing a second movement on that tick.
function advance(s,p,now){const f=s?.flight;if(!f)return false;const u=Math.max(0,Math.min(1,(now-f.start)/ANCHOR.travelSeconds));p.x=f.from.x+(f.to.x-f.from.x)*u;p.y=f.from.y+(f.to.y-f.from.y)*u;if(now>=f.end){p.x=f.to.x;p.y=f.to.y;s.flight=null;}return true;}
const anchorCursorSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><g fill="none" stroke="#123e2d" stroke-width="3"><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="13"/><path d="M24 3L28 10 24 15 20 10ZM45 24L38 28 33 24 38 20ZM24 45L20 38 24 33 28 38ZM3 24L10 20 15 24 10 28Z"/></g><g fill="none" stroke="#7effa4" stroke-width="1.5"><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="13" stroke-dasharray="3 2"/><path d="M24 3L28 10 24 15 20 10ZM45 24L38 28 33 24 38 20ZM24 45L20 38 24 33 28 38ZM3 24L10 20 15 24 10 28ZM24 17L31 24 24 31 17 24Z M11 11Q24 7 37 11Q41 24 37 37Q24 41 11 37Q7 24 11 11Z"/><circle cx="24" cy="24" r="2"/></g></svg>`;
const anchorCursorValue=`url("data:image/svg+xml,${encodeURIComponent(anchorCursorSvg)}") 24 24, crosshair`;
function anchorCursor(canvas,loaded){if(canvas?.style){const value=loaded?anchorCursorValue:'';if(canvas.style.cursor!==value)canvas.style.cursor=value;}}
function walkingLocked(s){return !!s?.loaded||!!s?.flight;}
function marchSpeed(base,percent){return base*(1+Math.max(0,Number(percent)||0)/100);}
// Fixed-step catch-up for practice views. Bound exceptional stalls, never scale attack steps.
function frameDelta(ms){return Math.min(.5,Math.max(0,Number(ms)||0)/1000);}
// Rendering only: simulation remains on each game's original fixed time step.
function createRenderBudget(adaptivePixels=false,{clock=()=>g.performance?.now?.()??Date.now(),mobile=()=>g.matchMedia?.('(pointer: coarse), (max-width: 700px)')?.matches??false}={}){
 let lastPaint=-Infinity,lastCall=-Infinity,quality=1.25,hz=60,average=0,slow=0,fast=0,samples=0;
 const reset=()=>{lastPaint=-Infinity;lastCall=-Infinity;slow=fast=samples=0;average=0;quality=1.25;hz=60};
 return {get quality(){return quality},get hz(){return hz},reset,paint(now,draw,idle=false){
  if(!mobile()){draw();return true;}
  const gap=now-lastCall;lastCall=now;
  if(gap>250){lastPaint=-Infinity;slow=fast=0;average=0;samples=0;}
  if(now-lastPaint<(idle?125:1000/hz)-.8)return false;
  lastPaint=now;const before=clock();draw();const ms=Math.max(0,clock()-before);
  if(idle)return true;
  average=samples?average*.85+ms*.15:ms;samples++;
  // Sustained expensive frames lower pixel work first; then use 30 fps.
  if(average>12||(gap>22&&gap<250&&hz===60)){slow++;fast=0;}
  else if(average<7&&gap<20){fast++;slow=Math.max(0,slow-1);}else{slow=Math.max(0,slow-1);fast=0;}
  if(slow>=12){if(adaptivePixels&&quality>1)quality=1;else if(adaptivePixels&&quality>.8)quality=.8;else hz=30;slow=fast=0;}
  if(fast>=120){if(hz===30)hz=60;else if(adaptivePixels&&quality<1)quality=1;else if(adaptivePixels&&quality<1.25)quality=1.25;slow=fast=0;}
  return true;
 }};
}
// Right-button drag is camera-only; left click and touch keep their normal targeting.
// Touch gestures are independent of the mouse right-button camera and of joystick pointers.
function bindTouchArena(canvas,tap,rotate,{canInput=()=>true,threshold=8,onEnd=()=>{}}={}){let point=null;const ids=new Set();
 const down=e=>{if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;if(!canInput())return;e.preventDefault();ids.add(e.pointerId);try{canvas.setPointerCapture(e.pointerId)}catch{};if(ids.size>1){if(point)point.cancelled=true;return;}point={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,at:e.timeStamp,drag:false,cancelled:false};try{canvas.setPointerCapture(e.pointerId)}catch{}};
 const move=e=>{if(!point||point.id!==e.pointerId||point.cancelled||ids.size!==1)return;if(!canInput()){point.cancelled=true;return;}if(!point.drag&&Math.hypot(e.clientX-point.startX,e.clientY-point.startY)>=threshold)point.drag=true;if(point.drag){const dx=e.clientX-point.x;point.x=e.clientX;point.y=e.clientY;e.preventDefault();if(dx)rotate(dx*.008)}};
 const finish=e=>{if(!ids.has(e.pointerId))return;ids.delete(e.pointerId);if(!point||point.id!==e.pointerId)return;const p=point;point=null;onEnd();canvas.midirTouchSuppressUntil=Date.now()+500;if(e.type==='pointerup'&&!p.drag&&!p.cancelled&&Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<threshold&&canInput())tap?.(e,Math.max(0,(e.timeStamp-p.at)/1000));};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,finish);return ()=>{point=null;ids.clear();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.removeEventListener(ev,finish)}}
function bindCameraDrag(canvas,rotate){let drag=null;canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('pointerdown',e=>{if(e.button!==2||e.pointerType==='touch'||e.pointerType==='pen')return;e.preventDefault();drag={id:e.pointerId,x:e.clientX};try{canvas.setPointerCapture(e.pointerId);}catch{}});canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!(e.buttons&2)){drag=null;return;}const dx=e.clientX-drag.x;drag.x=e.clientX;if(dx)rotate(dx*.008);});for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null;});}
// Camera stick: vertical-only cone for zoom; diagonals always rotate. No shared movement state.
function cameraAxes(x,y){const m=Math.hypot(x,y);if(m<=.20)return {rotate:0,zoom:0};const strength=Math.min(1,(m-.20)/.80);return Math.abs(x)<=Math.abs(y)*.35?{rotate:0,zoom:-Math.sign(y)*strength}:{rotate:Math.sign(x)*strength,zoom:0};}
// Gate 1 uses the existing top-down projection, with a rotatable player-centered view.
function gate1Angle(r,center){const p=r.player;switch(r.cameraMode){case 'center':return Math.atan2(center.y-p.y,center.x-p.x)+Math.PI/2;case 'edge':return Math.atan2(p.y-center.y,p.x-center.x)+Math.PI/2;case 'south':return Math.PI;case 'east':return Math.PI/2;case 'west':return -Math.PI/2;case 'custom':return r.cameraRotation||0;default:return 0;}}
function gate1Rotate(r,center,delta){const a=gate1Angle(r,center)+delta;r.cameraRotation=Math.atan2(Math.sin(a),Math.cos(a));r.cameraMode='custom';return r.cameraRotation;}
function gate1Vector(x,y,a){return {x:x*Math.cos(a)-y*Math.sin(a),y:x*Math.sin(a)+y*Math.cos(a)};}
function gate1MinZoom(r,center,radius,w,h){const v=gate1Vector(center.x-r.player.x,center.y-r.player.y,-gate1Angle(r,center)),pad=18;return Math.min(w/(2*(radius+Math.abs(v.x)+pad)),h/(2*(radius+Math.abs(v.y)+pad)));}
function gate1Project(r,p,z,w,h,a){const v=gate1Vector(p.x-r.player.x,p.y-r.player.y,-a);return {x:w/2+v.x*z,y:h/2+v.y*z};}
function gate1Unproject(r,x,y,z,w,h,a){const v=gate1Vector((x-w/2)/z,(y-h/2)/z,a);return {x:r.player.x+v.x,y:r.player.y+v.y};}
function gate1Transform(ctx,r,z,w,h,a){const c=Math.cos(a)*z,s=Math.sin(a)*z,p=r.player;ctx.setTransform(c,-s,s,c,w/2-c*p.x-s*p.y,h/2+s*p.x-c*p.y);ctx.gate1Angle=a;}
function gate1CameraSelect(id,r){return `<label>Camera <select id="${id}">${[['center','Face Center'],['edge','Face Edge'],['north','Face North'],['south','Face South'],['east','Face East'],['west','Face West'],['custom','Custom']].map(([v,n])=>`<option value="${v}" ${(r.cameraMode||'north')===v?'selected':''}>${n}</option>`).join('')}</select></label>`;}
function cameraMarkup(){const label=htmlEsc(g.MIDIR_I18N?.t?.('Camera')||'Camera'),hint=htmlEsc(g.MIDIR_I18N?.t?.('Left/right rotate; straight up/down zoom')||'Left/right rotate; straight up/down zoom');return `<div class="content-camera-control"><div class="content-camera-pad" role="group" aria-label="${hint}" title="${hint}"><span class="camera-up" aria-hidden="true">+</span><span class="camera-down" aria-hidden="true">−</span><span class="camera-left" aria-hidden="true">↶</span><span class="camera-right" aria-hidden="true">↷</span><span class="content-camera-knob"></span></div><small>${label}</small></div>`;}
function bindCameraStick(pad,rotate,zoom){let id=null,axes={rotate:0,zoom:0};const knob=pad?.querySelector('.content-camera-knob');function reset(){const old=id;id=null;axes={rotate:0,zoom:0};if(knob)knob.style.transform='translate(-50%,-50%)';if(old!==null)try{if(pad.hasPointerCapture(old))pad.releasePointerCapture(old);}catch{}}
function move(e){if(e.pointerId!==id)return;e.preventDefault();const b=pad.getBoundingClientRect(),radius=Math.min(b.width,b.height)/2;if(!radius)return;let x=(e.clientX-b.left-b.width/2)/radius,y=(e.clientY-b.top-b.height/2)/radius;const d=Math.max(1,Math.hypot(x,y));x/=d;y/=d;axes=cameraAxes(x,y);if(knob)knob.style.transform=`translate(-50%,-50%) translate(${x*radius*.56}px,${y*radius*.56}px)`;}
function down(e){if(id!==null||e.button!==0)return;id=e.pointerId;try{pad.setPointerCapture(id);}catch{}move(e);}
function end(e){if(e.pointerId===id)reset();}const events=[['pointerdown',down],['pointermove',move],['pointerup',end],['pointercancel',end],['lostpointercapture',end]];for(const [type,fn] of events)pad?.addEventListener(type,fn);return {reset,dispose(){reset();for(const [type,fn] of events)pad?.removeEventListener(type,fn);},advance(dt){if(axes.rotate)rotate(axes.rotate*1.8*dt);else if(axes.zoom)zoom(axes.zoom*.9*dt);}};}
// Shared skill palette, distinct from movement and camera controls. Existing packed game icons only.
const SKILLS={"defense":["Defense","assets/icons/skills/gui_icon_skill_000_6_0.png"],"rescue": ["Hands of Restoration", "assets/icons/skills/gui_icon_skill_005_7_3.png"], "hands":["Hands of Restoration","assets/icons/skills/gui_icon_skill_005_7_3.png"], "hymn":["Hymn of Resurrection","assets/icons/skills/gui_icon_skill_005_4_4.png"], "potion": ["Potion", ""], "anchor": ["Anchor Rush", "assets/icons/skills/gui_icon_skill_003_0_15.png"], "taunt": ["Tenacious Taunt", "assets/icons/skills/gui_icon_skill_004_0_7.png"], "flag": ["Rally flag", ""], "iron": ["Iron Will", "assets/icons/skills/gui_icon_skill_004_2_4.png"], "trust": ["Shield of Trust", "assets/icons/skills/gui_icon_skill_003_5_5.png"], "dance": ["Dance of Death", "assets/icons/skills/gui_icon_skill_003_7_12.png"], "final": ["Final Shot", "assets/icons/skills/gui_icon_skill_001_3_4.png"], "pulse": ["Pulse of Purification", "assets/icons/skills/gui_icon_skill_005_5_4.png"], "blessing": ["Blessing of Protection", "assets/icons/skills/gui_icon_skill_005_3_4.png"], "echoes": ["Echoes of Salvation", "assets/icons/skills/gui_icon_skill_005_0_4.png"], "shadow": ["Shadow Cloak", "assets/icons/skills/gui_icon_skill_003_2_5.png"]};
// Shared Gate 2 defensive skills. Existing simulator timings retained; Guarded Footsteps assumes max subskill.
const SELF_SKILLS=Object.freeze({iron:{duration:180,cd:600},trust:{duration:4.6,cd:18},dance:{duration:5.6,cd:18},final:{duration:45,cd:80},shadow:{duration:10,cd:50}});
const SELF_KEYS=Object.freeze({iron:'1',trust:'2',dance:'3',final:'4',shadow:'5'});
const CAST_DELAY=.3,COMMAND_BONUSES=Object.freeze([0,1.2,2.4,3.6,4.8,6]),GEAR_MAX=Object.freeze({command:5,shadow:25});
function gearLevel(id,n){return Math.max(0,Math.min(GEAR_MAX[id]||0,Math.floor(Number(n)||0)));}
function gearBonus(id,n){const level=gearLevel(id,n);return id==='command'?COMMAND_BONUSES[level]:id==='shadow'?level*.5:0;}
function trainingGear(){const x=g.MIDIR_VERTRAG?.trainingGear?.()||{};return {command:gearLevel('command',x.command),shadow:gearLevel('shadow',x.shadow)};}
function trainingConfig(c){const gear=trainingGear();return {...c,extension:gearBonus('command',gear.command),shadowBonus:gearBonus('shadow',gear.shadow)};}
function selfActive(b,id,t){return t+1e-8>=(b?.[id+'From']??0)&&t+1e-8<(b?.[id+'Until']||0);}
function selfPending(b,id,t){return (b?.[id+'From']||0)>t+1e-8&&(b?.[id+'Until']||0)>t;}
function timedBuff(b,id,t,duration,delay=CAST_DELAY){b[id+'From']=t+delay;b[id+'Until']=b[id+'From']+duration;}

function skillLocked(b,t){return selfActive(b,'dance',t)||selfActive(b,'final',t);}
function cancelable(b,id,t){return (id==='final'||id==='dance')&&selfActive(b,id,t);}
function selfCast(b,cd,anchor,id,t){if(cancelable(b,id,t)){b[id+'Until']=t;return true;}const spec=SELF_SKILLS[id];if(!spec||skillLocked(b,t)||anchor.flight||t<(cd[id]||0))return false;anchor.loaded=false;timedBuff(b,id,t,spec.duration+(id==='shadow'?Math.max(0,Math.min(12.5,Number(b.shadowBonus)||0)):0),id==='trust'?CAST_DELAY:0);cd[id]=t+spec.cd;return true;}
const GATE2_MARCH=1.65, BRI_WALK_SCALE=.715;
function marchConfig(c={},legacyPizza=false){const n=Number(c.march),valid=c.march!=null&&Number.isFinite(n);return {marchEnabled:typeof c.marchEnabled==='boolean'?c.marchEnabled:!(legacyPizza&&valid&&n===0),march:valid&&n>0?Math.max(30,Math.min(99,Math.round(n))):65};}
function marchMultiplier(c){const m=marchConfig(c);return m.marchEnabled?1+m.march/100:1;}
function briWalk(base,c){return base*BRI_WALK_SCALE*marchMultiplier(c);}
function selfSpeed(b,t,c){return (selfActive(b,'shadow',t)?2:marchMultiplier(c))+(selfActive(b,'trust',t)?.38:0);}
function marchSettings(mode,c){const m=marchConfig(c),tr=s=>htmlEsc(g.MIDIR_I18N?.t?.(s)||s);return `<fieldset class="content-setup-group" data-setup-group="march"><legend>${tr('March Song')}</legend><div class="pizza-config"><label>${tr('March Song')}<select data-${mode}-config="marchEnabled"><option value="true" ${m.marchEnabled?'selected':''}>${tr('On')}</option><option value="false" ${!m.marchEnabled?'selected':''}>${tr('Off')}</option></select></label><label>${tr('March Song movement bonus (%)')} <output data-march-value>${m.march}%</output><input aria-label="${tr('March Song movement bonus (%)')}" type="range" data-${mode}-config="march" min="30" max="99" step="1" value="${m.march}" ${m.marchEnabled?'':'disabled'}></label></div></fieldset>`;}
if(typeof document!=='undefined')document.addEventListener('input',e=>{const el=e.target;if(!el?.matches?.('input[type="range"][data-pizza-config="march"],input[type="range"][data-rush-config="march"],input[type="range"][data-ddr-config="march"]'))return;const out=el.closest('label')?.querySelector('[data-march-value]');if(out)out.textContent=el.value+'%';});
// Full ground circle, projected with the same camera as the arena. Draw behind the actor.
function paintTrustGround(ctx,p,project,z,t,b){if(!selfActive(b,'trust',t))return false;ctx.save();const tau=Math.PI*2;function ring(r,color,width,fill){ctx.beginPath();for(let i=0;i<=64;i++){const a=i*tau/64,q=project({x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)});i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,width*z);ctx.stroke();}ring(25,'#fff2b6',2,'#f5d87626');ring(21,'#fffbe5',1.3);ring(16,'#f4d486',1);for(let i=0;i<8;i++){const a=i*tau/8+t*.35;const q=project({x:p.x+23*Math.cos(a),y:p.y+23*Math.sin(a)});const k=2.3*z;ctx.fillStyle='#fff9d7';ctx.beginPath();ctx.moveTo(q.x,q.y-k);ctx.lineTo(q.x+k,q.y);ctx.lineTo(q.x,q.y+k);ctx.lineTo(q.x-k,q.y);ctx.closePath();ctx.fill();}ctx.restore();return true;}
function selfTeleport(b,p,to,t,units,limit){if(!selfActive(b,'final',t))return false;const q=landing(p,to,units,limit);if(!q||Math.hypot(q.x-p.x,q.y-p.y)<.01)return false;Object.assign(p,q);return true;}
function selfState(b,cd,id,t){return selfPending(b,id,t)?'Casting '+(b[id+'From']-t).toFixed(1)+'s':selfActive(b,id,t)?'Active '+Math.max(0,b[id+'Until']-t).toFixed(1)+'s':t<(cd[id]||0)?(cd[id]-t).toFixed(1)+'s':skillLocked(b,t)?'Unavailable':'Ready';}
function htmlEsc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const loadedBadgeImages={};
function paintLoadedBadge(ctx,id,loaded,x,y,z=1){if(!loaded)return false;const size=Math.max(16,Math.min(30,16*z)),top=y-size/2;ctx.save();ctx.fillStyle='#132337';ctx.strokeStyle='#a7eaff';ctx.lineWidth=1.4;ctx.fillRect(x-size/2-2,top-2,size+4,size+4);ctx.strokeRect(x-size/2-2,top-2,size+4,size+4);if(!loadedBadgeImages[id]&&typeof Image!=='undefined'){const path=SKILLS[id][1],image=new Image();image.src=g.MIDIR_ICON_URL?.(path)||path;loadedBadgeImages[id]=image;}const image=loadedBadgeImages[id];if(image?.complete&&image.naturalWidth)ctx.drawImage(image,x-size/2,top,size,size);else{ctx.fillStyle='#d7f6ff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold ${size*.8}px sans-serif`;ctx.fillText(id==='anchor'?'↗':'🛡',x,y);}ctx.restore();return true;}
function paintAnchorLoaded(ctx,s,x,y,z=1){return paintLoadedBadge(ctx,'anchor',s?.loaded,x,y,z);}
function paintDefenseLoaded(ctx,loaded,x,y,z=1){return paintLoadedBadge(ctx,'defense',loaded,x,y,z);}
// Only skill modes that lock other actions receive a cancellable overhead badge; Iron Will is a technique.
function statusMarkup(mode){return `<button type="button" data-${mode}="cancel-active" id="${mode}-active-skill" class="content-active-skill" hidden><img alt=""></button><button type="button" data-${mode}="resume-overlay" id="${mode}-paused" class="content-paused" hidden>${htmlEsc(g.MIDIR_I18N?.t?.('Paused')||'Paused')} · ${htmlEsc(g.MIDIR_I18N?.t?.('Resume')||'Resume')}</button>`;}
function statusUpdate(mode,run,point,zoom){const pause=document.getElementById(mode+'-paused'),badge=document.getElementById(mode+'-active-skill');if(pause)pause.hidden=!run.paused||run.done||!!(run.guide&&!g.MIDIR_BRI_GUIDE?.blocked(run));if(!badge)return;const id=['final','dance'].find(id=>cancelable(run.buffs,id,run.elapsed));badge.hidden=!id||run.done||run.paused;if(!id)return;const attr='data-active-skill';if(badge.getAttribute(attr)!==id){badge.setAttribute(attr,id);const name=SKILLS[id][0],label='Cancel '+(g.MIDIR_I18N?.t?.(name)||name);badge.title=label;badge.setAttribute('aria-label',label);badge.querySelector('img').src=g.MIDIR_ICON_URL?.(SKILLS[id][1])||SKILLS[id][1];}badge.style.left=Math.max(3,Math.min(97,point.x/850*100))+'%';badge.style.top=Math.max(5,Math.min(95,(point.y-52*zoom)/540*100))+'%';}
function ageSkills(run,seconds,exclude=[]){if(!(seconds>0))return;for(const k of Object.keys(run.buffs||{}))if(k.endsWith('Until')||k.endsWith('From'))run.buffs[k]=Math.max(0,run.buffs[k]-seconds);for(const k of Object.keys(run.cooldowns||{}))if(!exclude.includes(k))run.cooldowns[k]=Math.max(0,run.cooldowns[k]-seconds);}
function paintStart(ctx,project,point,radius,width,height,time=0){
 const q=project(point);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();
 for(let i=0;i<=48;i++){const a=i*Math.PI/24,p=project({x:point.x+Math.cos(a)*radius,y:point.y+Math.sin(a)*radius});i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.closePath();ctx.fillStyle='rgba(100,231,177,.15)';ctx.fill();ctx.strokeStyle='#a5ffdb';ctx.lineWidth=3;ctx.shadowColor='#6effc4';ctx.shadowBlur=7;ctx.stroke();ctx.shadowBlur=0;
 const x=Math.max(54,Math.min(width-54,q.x)),y=Math.max(48,Math.min(height-44,q.y-36-3*Math.sin(time*3)));ctx.fillStyle='#142b30ee';ctx.fillRect(x-46,y-17,92,29);ctx.strokeStyle='#a5ffdb';ctx.lineWidth=1.5;ctx.strokeRect(x-46,y-17,92,29);ctx.textAlign='center';ctx.font='bold 17px system-ui';ctx.fillStyle='#e0fff2';ctx.fillText(g.MIDIR_I18N?.t?.('START')||'START',x,y+4);ctx.beginPath();ctx.moveTo(x,y+12);ctx.lineTo(Math.max(8,Math.min(width-8,q.x)),Math.max(8,Math.min(height-8,q.y)));ctx.stroke();ctx.restore();
}
function keyLabel(key){return key===' '?'SPACE':String(key||'').toUpperCase();}
const RESERVED_MOVEMENT_KEYS=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','z','x','escape'];
function keyConflict(keys,id,key,reserved=[]){const k=String(key).toLowerCase();return reserved.includes(k)||Object.entries(keys).some(([other,v])=>other!==id&&String(v).toLowerCase()===k);}
function validBinding(key){return typeof key==='string'&&key.length>0&&key.length<=16&&!['shift','control','alt','meta','escape','dead','unidentified','process','capslock','numlock','scrolllock','printscreen'].includes(key.toLowerCase());}
function updateHotkey(button,key){const label=keyLabel(key),node=button.querySelector('.content-skill-key');if(node)node.textContent=label;else if(button.matches('[data-hotkey-bind]'))button.querySelector('b').textContent=label;button.setAttribute('aria-keyshortcuts',key===' '?'Space':key.length===1?key.toUpperCase():key);if(button.dataset.skillTitle)button.title=button.dataset.skillTitle+' · '+label+' · '+(g.MIDIR_I18N?.t?.('Right-click to change key')||'Right-click to change key');}
function bindHotkeys(host,mode,keys,commit,{reserved=[],pause=null}={}){const bar=host?.querySelector?.('.content-skillbar'),editor=host?.querySelector?.('.content-key-editor');if(!bar&&!editor)return;const t=x=>g.MIDIR_I18N?.t?.(x)||x;const open=(button,id)=>{if(!Object.hasOwn(keys(),id)||host.querySelector('.content-key-dialog'))return;const resume=pause?.();const d=document.createElement('dialog');d.className='pizza-rally-confirm content-key-dialog';d.setAttribute('aria-label',t('Customize key bindings'));const h=document.createElement('h3');h.textContent=t(SKILLS[id]?.[0]||id)+' · '+keyLabel(keys()[id]);const hint=document.createElement('p');hint.textContent=t('Press a new key. Numbers and Tab are supported. Escape cancels.');const status=document.createElement('p');status.setAttribute('role','status');const cancel=document.createElement('button');cancel.type='button';cancel.textContent=t('Cancel');d.append(h,hint,status,cancel);host.append(d);let closed=false;function finish(){if(closed)return;closed=true;d.remove();resume?.();host.querySelector('canvas')?.focus({preventScroll:true});}cancel.addEventListener('click',()=>d.close());d.addEventListener('close',finish);d.addEventListener('cancel',e=>{e.preventDefault();d.close();});d.addEventListener('keydown',e=>{e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.key==='Escape'){d.close();return;}if(e.ctrlKey||e.metaKey||e.altKey||!validBinding(e.key))return;if(keyConflict(keys(),id,e.key,reserved)){status.textContent=t('That key is already assigned or reserved.');return;}const key=e.key.length===1?e.key.toLowerCase():e.key;commit(id,key);for(const el of host.querySelectorAll(`[data-${mode}="${id}"].content-skill,[data-hotkey-bind="${id}"]`))updateHotkey(el,key);d.close();});d.addEventListener('keyup',e=>e.stopImmediatePropagation());d.showModal();cancel.focus();};if(bar?.addEventListener)bar.addEventListener('contextmenu',e=>{const b=e.target.closest('.content-skill');if(!b)return;e.preventDefault();e.stopPropagation();open(b,b.getAttribute('data-'+mode));});if(editor?.addEventListener)editor.addEventListener('click',e=>{const b=e.target.closest('[data-hotkey-bind]');if(b){e.preventDefault();open(b,b.dataset.hotkeyBind);}});}
function skillButton(mode,id,key){const [name,path]=SKILLS[id],url=path&&(g.MIDIR_ICON_URL?.(path)||path);const label=g.MIDIR_I18N?.t?.(name)||name,hint=id==='potion'?'Restore HP. 30-second cooldown.':id==='final'?'Shift-click or tap to teleport for 45 seconds; click the active icon to cancel.':id==='shadow'?'100% movement bonus for 10 seconds; replaces March Song. 50-second cooldown.':id==='trust'?'Knockback protection and increased movement speed.':id==='dance'?'Movement only; knockback protection. Click the active icon to cancel.':'';const title=hint?label+' — '+(g.MIDIR_I18N?.t?.(hint)||hint):label;return `<button type="button" class="content-skill" data-${mode}="${id}" data-skill-title="${htmlEsc(title)}" title="${htmlEsc(title+' · '+keyLabel(key)+' · '+(g.MIDIR_I18N?.t?.('Right-click to change key')||'Right-click to change key'))}" aria-label="${htmlEsc(label)}" aria-keyshortcuts="${htmlEsc(key===' '?'Space':keyLabel(key))}"><span class="content-skill-key">${htmlEsc(keyLabel(key))}</span>${url?`<img src="${htmlEsc(url)}" alt="" draggable="false">`:['potion','rescue'].includes(id)?'<span class="content-potion-icon" aria-hidden="true">✚</span>':'<span class="content-flag-icon" aria-hidden="true">⚑</span>'}<span class="content-skill-name">${htmlEsc(label)}</span><small class="content-skill-state"></small></button>`;}
function skillState(button,state){const node=button?.querySelector('.content-skill-state'),label=g.MIDIR_I18N?.t?.(state)||state;if(node&&node.textContent!==label)node.textContent=label;}

// All core selections stay on one screen. Existing packed skill icons and cached art only.
function setupIcon(mode,key,value){
 const v=String(value),skill=id=>SKILLS[id][1],asset=n=>'assets/'+n;
 if(key==='primary'||key==='fallback')return {path:asset('gate2/floor.png'),direction:Number(value)};
 if(key==='party'||key==='count')return {path:asset('vertrag-players/archer-0.png')};
 if(key==='dead')return {path:asset('vertrag-players/archer-'+(Number(value)?'6':'0')+'.png')};
 if(mode==='gate3'&&key==='mode')return {path:asset('gate3/winged-sentinel-v3.png')};
 if(mode==='gate3'&&key==='guided')return null;
 if(key==='mode')return {path:v==='normal'?skill('taunt'):asset('vertrag/charge0.png')};
 if(key==='difficulty')return {path:skill(v==='hs'?'pulse':v==='veteran'?'iron':'blessing')};
 if(key==='hsDifficulty')return {path:asset(v==='easy'?'equipment/healing-wand.png':v==='normal'?'equipment/wand.png':'equipment/staff.png')};
 if(key==='strategy')return {path:mode==='ddr'?skill(v==='rotation'?'anchor':v==='controlled'?'trust':'shadow'):asset('gate2/floor.png')};
 if(key==='pattern')return {path:skill('anchor')};
 if(key==='guided')return {path:asset(v==='true'?(mode==='pizza'?'vertrag/giant-phase-arena.png':'gate2/floor.png'):(mode==='pizza'?'vertrag/idle0.png':'brontanas/idle.png'))};
 if(key==='layout')return {path:asset('gate2/floor.png')};
 if(key==='audio')return {path:asset('equipment/instrument.png')};
 return null;
}
function setupWizard(mode,c,steps,advanced=''){
 const tr=s=>htmlEsc(g.MIDIR_I18N?.t?.(String(s))||String(s));
 const small=new Set(['party','count','dead','primary','fallback','pattern','audio','layout']);
 const picture=(s,v)=>{const art=setupIcon(mode,s.key,v);if(!art)return '';const url=g.MIDIR_ICON_URL?.(art.path)||art.path;return `<span class="content-choice-art" aria-hidden="true"><img src="${htmlEsc(url)}" alt="" draggable="false">${art.direction!==undefined?`<i class="content-choice-direction dir-${art.direction}"></i>`:''}</span>`;};
 const group=s=>{const compact=small.has(s.key);return `<fieldset class="content-setup-group ${compact?'compact':''}" data-setup-group="${htmlEsc(s.key)}"><legend>${tr(s.title)}</legend><p class="hint">${tr(s.description||'')}</p>${s.options?`<div class="content-setup-choices ${compact?'compact':''}">${s.options.map(([v,n,d])=>{const selected=String(v)===String(c[s.key]);return `<button type="button" data-${mode}="wizard:pick:${htmlEsc(s.key)}:${htmlEsc(String(v))}" class="content-setup-choice ${selected?'selected':''}" aria-pressed="${selected}" ${compact?`title="${tr(d||n)}"`:''}>${picture(s,v)}<span class="content-choice-copy"><strong>${tr(n)}</strong>${!compact&&d?`<span>${tr(d)}</span>`:''}</span></button>`;}).join('')}</div>${compact?`<p class="content-choice-hint">${tr(s.options.find(o=>String(o[0])===String(c[s.key]))?.[2]||'')}</p>`:''}`:`<label class="content-setup-number">${tr(s.title)}<input type="number" data-${mode}-config="${htmlEsc(s.key)}" min="${s.min}" max="${s.max}" step="${s.increment||1}" value="${htmlEsc(c[s.key])}"></label>`}</fieldset>`;};
 return `<div class="content-setup content-setup-single" data-setup-step="single"><div class="content-setup-head"><h3>${tr('Practice setup')}</h3>${marchConfig(c).marchEnabled?`<p class="hint">${marchConfig(c).march}% ${tr('March Song')}</p>`:`<p class="hint">${tr('March Song')}: ${tr('Off')}</p>`}</div><div class="content-setup-groups">${steps.filter(s=>!s.advanced).map(group).join('')}</div><details class="vt-details"><summary>${tr('Advanced calibration and controls')}</summary><div class="content-setup-groups">${steps.filter(s=>s.advanced).map(group).join('')}</div>${marchSettings(mode,c)}${advanced}</details><button type="button" class="primary content-setup-start" data-${mode}="start">${tr('Start practice')}</button></div>`;
}
function setupAction(mode,id,steps,update,render){if(!id.startsWith('wizard:'))return false;const [,action,key,value]=id.split(':');if(action!=='pick')return true;const s=steps.find(s=>s.key===key),opt=s?.options?.find(o=>String(o[0])===value);if(!opt)return true;update(s.key,opt[0]);render();return true;}
function setupReset(mode){} // No page index to reset; saved choices persist.
const arcanaSprites={as:'archer',dd:'mage',ek:'dual',hs:'saint',sg:'guardian',ev:'lance',ag:'guns',fa:'alch',mp:'puppet',bb:'brawler'};
let selectedArcana='as',selectedSkin=null;const actorImages=new Map(),actorMotion=new WeakMap();
function setArcana(id){if(arcanaSprites[id])selectedArcana=id;}
function setSkin(id){selectedSkin=arcanaSprites[id]?id:null;}
function actorArcana(index,override){const self=arcanaSprites[override]?override:selectedArcana;return index===0?self:Object.keys(arcanaSprites).filter(k=>k!==self)[(index-1)%9];}
function actorImage(key,frame){if(typeof Image==='undefined')return null;const path=`assets/vertrag-players/${arcanaSprites[key]}-${frame}.png`;if(!actorImages.has(path)){const im=new Image();im.decoding='async';im.src=path;actorImages.set(path,im);}return actorImages.get(path);}
function warmActors(count,override){for(let i=0;i<count;i++)for(let f=0;f<7;f++){const im=actorImage(i===0&&selectedSkin?selectedSkin:actorArcana(i,override),f);if(im?.decode)im.decode().catch(()=>{});}}
// A single connected emerald crystal formation, with a broad translucent core and
// smaller faceted growths fused into its shared base. Geometry is normalized to the actor.
function paintCrystallization(ctx,w,h,z,opacity,variant='green'){
 ctx.save();ctx.globalAlpha=opacity;
 // The same faceted formation can stand alone as Elevated Ground in blue.
 const tint=color=>variant==='blue'?color.replace(/rgba\((\d+),(\d+),(\d+),([.\d]+)\)/,(_,r,g,b,a)=>'rgba('+Math.round(Number(r)*.8+Number(g)*.25)+','+Math.round(Number(g)*.91+Number(r)*.17)+','+Math.min(255,Math.round(Number(g)*.88+Number(b)*.35+40))+','+a+')'):color;
 const groundY=y=>y+.10*Math.max(0,Math.min(1,(y+.22)/.26));
 const face=(points,color,edge=null)=>{ctx.beginPath();for(const [i,q] of points.entries()){if(i===0)ctx.moveTo(q[0]*w,groundY(q[1])*h);else ctx.lineTo(q[0]*w,groundY(q[1])*h);}ctx.closePath();ctx.fillStyle=tint(color);ctx.fill();if(edge){ctx.strokeStyle=tint(edge);ctx.lineWidth=Math.max(.55,z*.27);ctx.stroke();}};
 // Footprint and connected silhouette keep every facet joined at the feet.
 ctx.beginPath();ctx.ellipse(0,h*.10,w*.49,h*.065,0,0,Math.PI*2);ctx.fillStyle=tint('rgba(8,40,18,.53)');ctx.fill();
 const shell=[[-.49,-.035],[-.43,-.18],[-.47,-.49],[-.34,-.57],[-.22,-.48],[-.21,-.67],[-.045,-.85],[.18,-.69],[.21,-.38],[.32,-.46],[.47,-.51],[.45,-.23],[.34,-.09],[.46,-.04],[.30,.025],[-.20,.04]];
 face(shell,'rgba(29,117,44,.48)','rgba(17,95,44,.82)');
 // Left crystal: wide crown, shaded outer plane, and a luminous inner plane.
 face([[-.47,-.49],[-.34,-.57],[-.27,-.47],[-.32,-.32]],'rgba(118,223,99,.82)');
 face([[-.47,-.49],[-.32,-.32],[-.22,-.02],[-.39,-.08]],'rgba(42,158,70,.82)');
 face([[-.34,-.57],[-.27,-.47],[-.15,-.055],[-.22,-.02],[-.32,-.32]],'rgba(102,214,88,.72)');
 // Right crystal, fused with the same root; broad facets rather than outlines.
 face([[.32,-.46],[.47,-.51],[.45,-.23],[.26,-.015],[.20,-.10]],'rgba(24,122,52,.80)');
 face([[.32,-.46],[.47,-.51],[.32,-.28],[.19,-.05],[.12,-.10]],'rgba(109,218,86,.78)');
 face([[.32,-.28],[.45,-.23],[.26,-.015],[.19,-.05]],'rgba(52,171,61,.83)');
 // Broad central crystal: one connected tapered prism, transparent enough to see the trapped actor.
 face([[-.045,-.85],[-.21,-.67],[-.11,-.54],[.055,-.60]],'rgba(138,231,116,.67)');
 face([[-.045,-.85],[.18,-.69],[.055,-.60]],'rgba(76,190,77,.78)');
 face([[-.21,-.67],[-.11,-.54],[-.06,.002],[-.21,-.07]],'rgba(45,168,67,.64)');
 face([[-.11,-.54],[.055,-.60],[.10,.015],[-.06,.002]],'rgba(102,215,82,.60)');
 face([[.055,-.60],[.18,-.69],[.21,-.07],[.10,.015]],'rgba(32,143,52,.67)');
 // Fused foreground foot facets bridge the core and side growths; no isolated shards.
 face([[-.49,-.035],[-.40,-.16],[-.26,-.12],[-.20,.04],[-.37,.02]],'rgba(23,107,43,.92)');
 face([[-.40,-.16],[-.26,-.12],[-.31,-.045],[-.37,.02],[-.49,-.035]],'rgba(63,185,76,.84)');
 face([[-.26,-.12],[-.15,-.07],[-.06,.002],[.10,.015],[.16,-.09],[.30,.025],[-.20,.04]],'rgba(69,181,68,.88)');
 face([[.16,-.09],[.33,-.14],[.46,-.04],[.30,.025],[.10,.015]],'rgba(24,113,43,.92)');
 face([[.16,-.09],[.33,-.14],[.29,-.045],[.10,.015]],'rgba(93,204,76,.83)');
 ctx.restore();
}
// Shared per-attempt resurrection contract. No actor revives without a living HS casting Hymn.
const REVIVE=Object.freeze({cooldown:4,cast:1,wait:10,hp:.5,handsCooldown:2,handsHeal:35});
const reviveState=r=>r.revival??={pending:null,choice:false,waiting:false,used:false};
const reviveEligible=p=>!!p&&!p.alive&&!p.revivesUsed;
function healerAvailable(p){return !!(p?.hs&&p.alive&&!p.crystallized&&p.crystalAt==null&&!p.anchor?.flight);}
function markDeath(r,p,people,previousStage=r.stage){p.deathAt=r.elapsed;p.hp=0;const v=reviveState(r);if(p===r.player&&reviveEligible(p)&&!v.used&&people.some(q=>q!==p&&healerAvailable(q))&&!r.guide?.stage?.includes('demo')){v.choice=true;v.stage=previousStage;}return v.choice;}
function waitForRescue(r){const v=reviveState(r);if(!v.choice||v.used)return false;v.choice=false;v.used=true;v.waiting=true;v.until=r.elapsed+REVIVE.wait;r.done=false;r.paused=false;r.stage=v.stage;r.result=null;r.won=false;r.finishedAt=null;r.player.goal=null;r.clickTarget=null;return true;}
function hymn(r,caster,target,range,allowed=()=>true){const v=reviveState(r);if(!healerAvailable(caster)||caster.knocked>r.elapsed||caster===r.player&&r.anchor?.flight||!reviveEligible(target)||!allowed(target)||v.pending||r.elapsed<(caster.hymnReady||0)||Math.hypot(caster.x-target.x,caster.y-target.y)>range||target===r.player&&!v.waiting)return false;v.pending={caster,target,allowed,at:r.elapsed+REVIVE.cast};caster.hymnReady=r.elapsed+REVIVE.cooldown;return true;}
function reviveTick(r,people,{range,maxHP=100,revived=()=>{},move=()=>{},allow=true,allowed=()=>true,failed=()=>{r.done=true;r.result='Rescue failed';}}={}){
 const v=reviveState(r);if(!allow||r.done||v.choice)return;
 if(v.pending&&(!allowed(v.pending.target)||!v.pending.allowed(v.pending.target)))v.pending=null;
 if(v.pending&&r.elapsed>=v.pending.at){const {caster,target}=v.pending;v.pending=null;if(healerAvailable(caster)&&!(caster.knocked>r.elapsed)&&!(caster===r.player&&r.anchor?.flight)&&reviveEligible(target)&&Math.hypot(caster.x-target.x,caster.y-target.y)<=range){target.revivesUsed=1;target.alive=true;target.hp=maxHP*REVIVE.hp;target.shield=0;target.ordinaryShield=0;target.defense=false;target.crystallized=false;target.crystalAt=null;target.crystalUntil=0;target.crystalGraceUntil=0;target.immuneUntil=0;target.goal=null;target.knocked=0;if(target.anchor){target.anchor.flight=null;target.anchor.loaded=false;}if(target===r.player){v.waiting=false;if(r.anchor){r.anchor.flight=null;r.anchor.loaded=false;}}revived(target,caster);}}
 if(v.waiting&&(!people.some(p=>p!==r.player&&healerAvailable(p))||r.elapsed>=v.until)){v.waiting=false;failed();return;}
 if(v.pending)return;const hs=people.find(p=>p!==r.player&&healerAvailable(p));if(!hs)return;
 const corpses=people.filter(p=>reviveEligible(p)&&allowed(p)&&((p!==r.player&&!r.player.hs)||v.waiting&&p===r.player)&&p.deathAt!=null).sort((a,b)=>Number(b===r.player)-Number(a===r.player)||Math.hypot(a.x-hs.x,a.y-hs.y)-Math.hypot(b.x-hs.x,b.y-hs.y));
 const target=corpses[0];if(!target)return;if(Math.hypot(target.x-hs.x,target.y-hs.y)>range)move(hs,target);else hymn(r,hs,target,range,allowed);
}
function revivePossible(r,people){return people.some(p=>healerAvailable(p))&&people.some(p=>reviveEligible(p)&&(p!==r.player||reviveState(r).waiting));}
function rescueStatus(host,r){if(!host)return;let el=host.querySelector('.bri-rescue-wait');if(!r.revival?.waiting){el?.remove();return;}if(!el){el=document.createElement('div');el.className='bri-rescue-wait';(host.querySelector('.bri-game-frame')||host).append(el);}el.textContent='Waiting for Harmonic Saint · '+Math.max(0,r.revival.until-r.elapsed).toFixed(1)+'s';}
function reviveChoice(host,r,onWait,onEnd){if(!r?.revival?.choice||!host)return false;if(host.querySelector('.bri-rescue-choice'))return true;const el=document.createElement('div');el.className='bri-rescue-choice';el.innerHTML='<h3>Await rescue?</h3><p>One resurrection attempt. An assisted clear earns fewer Training Points.</p><button type="button" class="primary">Wait for Rescue</button> <button type="button">End attempt</button>';const [wait,end]=el.querySelectorAll('button');wait.onclick=()=>{if(waitForRescue(r)){el.remove();onWait();}};end.onclick=()=>{r.revival.choice=false;el.remove();onEnd();};(host.querySelector('.bri-game-frame')||host).append(el);return true;}
function paintReviveMarker(ctx,x,y,z,t){const b=Math.sin(t*5)*3*z;ctx.save();ctx.translate(x,y+b);ctx.scale(z,z);ctx.fillStyle='#472411';ctx.beginPath();ctx.ellipse(0,0,7,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffbd5a';ctx.beginPath();ctx.moveTo(-5,5);ctx.lineTo(-4,-3);ctx.lineTo(0,-7);ctx.lineTo(5,-6);ctx.lineTo(3,-1);ctx.lineTo(0,3);ctx.closePath();ctx.fill();ctx.strokeStyle='#fff0a3';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-5,6);ctx.lineTo(4,-6);ctx.stroke();ctx.fillStyle='#ffe6a0';ctx.beginPath();ctx.moveTo(-4,9);ctx.lineTo(4,9);ctx.lineTo(0,14);ctx.closePath();ctx.fill();ctx.restore();}
function paintCorpse(ctx,p,project,z,t,index,role){const v=project(p),im=actorImage(role||actorArcana(index),0),w=33*z,h=41*z;ctx.save();ctx.translate(v.x,v.y);if(ctx.gate1Angle)ctx.rotate(ctx.gate1Angle);ctx.fillStyle='#08090b88';ctx.beginPath();ctx.ellipse(0,0,18*z,5*z,0,0,Math.PI*2);ctx.fill();ctx.save();ctx.globalAlpha=.8;ctx.rotate(Math.PI/2);if(im?.complete&&im.naturalWidth)ctx.drawImage(im,-w/2,-h*.5,w,h);else{ctx.fillStyle='#85918c';ctx.fillRect(-3*z,-14*z,6*z,27*z);}ctx.restore();ctx.restore();if(reviveEligible(p)&&p.reviveMarker!==false){ctx.save();ctx.translate(v.x,v.y);if(ctx.gate1Angle)ctx.rotate(ctx.gate1Angle);paintReviveMarker(ctx,0,-22*z,z*.85,t);ctx.restore();}}
function paintActor(ctx,p,project,z,t,index,override,stagger=false,crystal=false,opacity=1,role,label){if(p.alive===false){paintCorpse(ctx,p,project,z,t,index,role);return;}const s=project(p),key=index===0&&selectedSkin?selectedSkin:arcanaSprites[role]?role:actorArcana(index,override);let m=actorMotion.get(p);if(!m)m={x:p.x,y:p.y,t,moveUntil:-1,flip:false};if(t>m.t){if(Math.hypot(p.x-m.x,p.y-m.y)>.08){m.moveUntil=t+.12;const old=project(m);if(Math.abs(s.x-old.x)>.15)m.flip=s.x<old.x;}m.x=p.x;m.y=p.y;m.t=t;}actorMotion.set(p,m);const frame=stagger?6:crystal?0:t<m.moveUntil?2+Math.floor(t*10)%3:Math.floor(t*2)%2,im=actorImage(key,frame),w=33*z,h=41*z;
 ctx.save();ctx.globalAlpha=opacity;ctx.translate(s.x,s.y);ctx.fillStyle=index===0?'#4addd370':'#0006';ctx.beginPath();ctx.ellipse(0,0,6*z,3*z,0,0,Math.PI*2);ctx.fill();ctx.save();if(m.flip)ctx.scale(-1,1);if(im?.complete&&im.naturalWidth)ctx.drawImage(im,-w/2,-h*.81,w,h);else{ctx.fillStyle=index===0?'#b4e8f3':'#d6b45d';ctx.fillRect(-3*z,-20*z,6*z,12*z);ctx.fillRect(-4*z,-8*z,3*z,8*z);ctx.fillRect(z,-8*z,3*z,8*z);ctx.beginPath();ctx.arc(0,-24*z,3.5*z,0,Math.PI*2);ctx.fill();}ctx.restore();if(crystal)paintCrystallization(ctx,w,h,z,opacity);ctx.textAlign='center';ctx.font=`bold ${Math.max(10,Math.min(14,9*z))}px sans-serif`;ctx.fillStyle=index===0?'#e8f7ff':'#f6e6b5';ctx.shadowColor='#05090c';ctx.shadowBlur=4;ctx.fillText(label||(index===0?(g.MIDIR_I18N?.t?.('You')||'You'):key.toUpperCase()),0,Math.max(12,7*z));ctx.restore();}

g.MIDIR_CONTENT_MOVEMENT=Object.freeze({CAST_DELAY,gearLevel,gearBonus,trainingGear,trainingConfig,timedBuff,selfPending,GATE2_MARCH,BRI_WALK_SCALE,marchConfig,marchMultiplier,briWalk,SELF_SKILLS,SELF_KEYS,selfActive,skillLocked,cancelable,statusMarkup,statusUpdate,ageSkills,selfCast,selfSpeed,paintTrustGround,selfTeleport,selfState,setupWizard,setupAction,setupReset,setArcana,setSkin,actorArcana,warmActors,paintActor,paintCrystallization,paintCorpse,REVIVE,reviveState,reviveEligible,healerAvailable,markDeath,waitForRescue,hymn,reviveTick,revivePossible,reviveChoice,rescueStatus,gate1Angle,gate1Rotate,gate1Vector,gate1MinZoom,gate1Project,gate1Unproject,gate1Transform,gate1CameraSelect,cameraAxes,cameraMarkup,bindCameraStick,skillButton,skillState,paintStart,keyLabel,keyConflict,validBinding,bindHotkeys,RESERVED_MOVEMENT_KEYS,paintAnchorLoaded,paintDefenseLoaded,anchorCursor,walkingLocked,bindTouchArena,bindCameraDrag,frameDelta,createRenderBudget,ANCHOR,create,active,toggle,landing,begin,advance,marchSpeed});
})(typeof window==='undefined'?globalThis:window);

/* Brí Leith mission progression: bounded profile data, earned IDs, observed events only. */
(function(g){'use strict';
const IDS={"pizza": ["pizza-fresh", "pizza-double", "pizza-chef", "pizza-slice", "pizza-head", "pizza-recipe", "pizza-staff", "pizza-frying", "pizza-line", "pizza-chaos", "pizza-michelin", "pizza-takeout", "pizza-scratch", "pizza-sender", "pizza-table", "pizza-toppings"], "rush": ["rush-weather", "rush-chaser", "rush-reliant", "rush-sacred", "rush-room", "rush-touch", "rush-eye", "rush-season", "rush-responder", "rush-hands", "rush-healer", "rush-coverage", "rush-medicine", "rush-angel", "rush-oath", "rush-breath", "rush-trust", "rush-wand", "rush-whisperer"], "ddr": ["ddr-lessons", "ddr-solo", "ddr-two", "ddr-three", "ddr-four", "ddr-house", "ddr-works", "ddr-steps", "ddr-feet", "ddr-chairs", "ddr-danger", "ddr-grand", "ddr-choreo", "ddr-lava", "ddr-safety", "ddr-late", "ddr-hands"]};
const n=v=>Math.max(0,Math.min(1000000000,Math.floor(Number(v)||0)));
function clean(mode,v){const earned={};for(const id of IDS[mode])if(Number.isFinite(v?.earned?.[id])&&v.earned[id]>0)earned[id]=Math.min(Date.now(),v.earned[id]);return {earned,clears:n(v?.clears),dodges:n(v?.dodges),protects:n(v?.protects),streak:Math.min(5,n(v?.streak)),veteranFour:v?.veteranFour===true,sizes:[...new Set((Array.isArray(v?.sizes)?v.sizes:[]).filter(x=>Number.isInteger(x)&&x>=1&&x<=8))],rocks:[...new Set((Array.isArray(v?.rocks)?v.rocks:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<4))]};}
function eligible(mode,r){const c=r.config;if(mode==='pizza')return c.dead===0&&c.speed===140&&c.tauntRadius===96&&c.extension===0&&(c.marchEnabled===false||c.march<=65);if(mode==='rush')return !c.guided&&(c.marchEnabled===false||!(c.march>65));if(mode==='ddr')return (c.marchEnabled===false||!(c.march>65))&&!c.guided&&c.layout!=='clear'&&c.protection===7&&c.width===35.5;return false;}
function finalize(mode,saved,r,abandoned=false){if(r.briResult)return r.briResult;const p=saved.bri=clean(mode,saved.bri),m=r.briMetrics||{},c=r.config,standard=eligible(mode,r),assisted=!!r.revival?.used,won=!abandoned&&!assisted&&(mode==='pizza'?r.player.alive&&r.stats.phaseResults.length===2&&r.stats.waves===20:mode==='rush'?r.result==='cleared':r.result==='cleared');const fresh=[];const award=(key,ok,intro=false)=>{const id=mode+'-'+key;if(ok&&!abandoned&&(standard||intro)&&!p.earned[id]){p.earned[id]=Date.now();fresh.push(id);}};
let avoided=0,qualifies=false;
if(mode==='pizza'){const st=r.stats,full=c.count===7&&c.dead===0,chaos=c.mode==='chaos',all=r.party.every(x=>x.alive);avoided=st.dodges||0;qualifies=full&&chaos;if(standard&&!abandoned){p.dodges=n(p.dodges+avoided);if(won)p.clears=n(p.clears+1);}award('fresh',st.phaseResults.length>=1,true);award('double',won);award('chef',new Set(st.catches.map(x=>x.phase)).size===2);award('slice',p.dodges>=100);award('head',won&&st.led===20);award('recipe',won&&qualifies);award('staff',won&&full&&all);award('frying',m.spinEscaped);award('line',won&&full&&!chaos&&!st.prepHits);award('michelin',won&&qualifies&&all&&!st.prepHits);award('takeout',p.clears>=25);award('scratch',st.clutch>0);award('sender',m.throwEscaped);award('table',won&&qualifies&&r.party.every(x=>!x.alive));award('toppings',won&&chaos&&m.corpsePhases?.length===2);}
if(mode==='rush'){const st=r.metrics,v=c.difficulty==='veteran',hs=c.difficulty==='hs',real=hs&&c.hsDifficulty==='realistic',eight=c.party===8;avoided=m.avoided||0;qualifies=real&&eight;if(standard&&!abandoned){p.protects=n(p.protects+(m.teammatesProtected||0));if(won){p.clears=n(p.clears+1);if(v&&c.party===4)p.veteranFour=true;}}award('weather',st.completed>=1,true);award('chaser',won&&c.difficulty==='normal');award('reliant',won&&v);award('sacred',st.completed>=3&&st.preserved);award('room',won&&v&&st.preserved);award('touch',won&&v&&!m.knockbacks);award('eye',won&&v&&!m.unprotected);award('season',p.clears>=25);award('responder',won&&hs&&c.hsDifficulty==='easy');award('hands',won&&hs&&c.hsDifficulty==='normal');award('healer',won&&real);award('coverage',p.protects>=100);award('medicine',hs&&m.partyProtected);award('angel',won&&qualifies&&st.preserved);award('breath',m.breathEscaped);award('trust',m.trustPair);award('wand',won&&qualifies&&!m.blessing);award('whisperer',won&&v&&!r.anchor.used);}
if(mode==='ddr'){const st=r.stats,size=c.party;avoided=st.dodged||0;qualifies=size===8&&!r.deaths;if(standard&&!abandoned){p.dodges=n(p.dodges+(m.preProtectionDodges||0));if(won){p.clears=n(p.clears+1);if(!p.sizes.includes(size))p.sizes.push(size);const rock=m.clearRock;if(Number.isInteger(rock)&&rock>=0&&rock<4&&!p.rocks.includes(rock))p.rocks.push(rock);}}award('lessons',won,true);award('solo',won&&size===1);award('two',won&&size===2);award('three',won&&size===3);award('four',won&&size===4);award('house',won&&qualifies);award('works',won&&size===3&&r.strategy==='reactive');award('steps',won&&size===3&&r.strategy==='rotation');award('feet',won&&!m.activeAnchors);award('chairs',p.rocks.length===4);award('danger',p.dodges>=500);award('grand',p.sizes.length===8);award('lava',won&&m.crossedGunk);award('safety',st.protected>=10);award('late',won&&m.lateProtection);award('hands',won&&(m.lastAction??0)<=20-5+1e-7);}
// Streaks are consecutive attempts of this mode; other settings, failures and explicit abandons break them.
if(standard&&!abandoned&&won&&qualifies)p.streak=Math.min(5,p.streak+1);else p.streak=0;
award(mode==='pizza'?'chaos':mode==='rush'?'oath':'choreo',p.streak>=5);
const points=standard&&!abandoned?Math.floor(Math.min(250,Math.max(0,Math.round(avoided*2+(won?30:0))))*(assisted?.5:1)):0;
return r.briResult={won,abandoned,standard,points,fresh,assisted};}
function metrics(r){return r.briMetrics??={};}
function credit(result){if(result.credited)return;if(result.points){if(!g.MIDIR_VERTRAG?.earnTrainingPoints)return;g.MIDIR_VERTRAG.earnTrainingPoints(result.points);}result.credited=true;}
const tr=s=>g.MIDIR_I18N?.t?.(s)||s,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mission(mode,result,stats='',note=''){const b=result||{won:false,points:0,standard:false,fresh:[]};return `<section class="card vt-shell bri-mission ${b.won?'bri-mission-clear':'bri-mission-fail'}"><div class="bri-mission-emblem" aria-hidden="true">${b.won?'✓':'×'}</div><h2>${esc(tr(b.won?'Mission Clear':b.assisted?'Assisted attempt':'Mission Fail'))}</h2><p class="hint">${esc(note)}</p><div class="vt-results">${stats}<span>${esc(tr('Training Points'))} <b>+${b.points}</b></span><span>${esc(tr('New achievements'))} <b>${b.fresh.length}</b></span></div>${b.standard&&!b.abandoned?'':`<p class="hint">${esc(tr(b.abandoned?'Attempt abandoned — no rewards.':'Practice settings — introductory achievements only; no Training Points.'))}</p>`}<div class="button-row"><button class="primary" data-${mode}="setup" type="button">${esc(tr('Return to setup'))}</button></div></section>`;}
g.MIDIR_BRI_PROGRESS=Object.freeze({clean,eligible,finalize,metrics,credit,mission});
})(typeof window==='undefined'?globalThis:window);

// Shared, local guided-practice presentation. Combat and rewards stay in each simulator.
(function(g){'use strict';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modalStages=new Set(['intro','handoff','offer','retry','complete','demoError']);
const blocked=r=>!!r?.guide&&modalStages.has(r.guide.stage);
const watching=r=>r?.guide?.stage==='demo';
const ownsInput=r=>!blocked(r)&&!watching(r);
const rate=(r,combat=true)=>!r?.guide?1:blocked(r)?0:combat?(r.guide.stage==='slow'?.5:1):1;
const names={intro:'Watch the mechanic',demo:'Instructor demonstration',handoff:'Your turn',slow:'Slow-motion practice',offer:'Tutorial complete!',full:'Full-speed guided practice',retry:'Try again',complete:'Full-speed clear!',demoError:'Demonstration interrupted'};
function markup(mode){return '<aside id="'+mode+'-guide" class="bri-guide" hidden></aside>';}
// Each run owns a private review cursor and frozen first-appearance scenes.
const tipSessions=new WeakMap();
function cloneScene(value,seen=new WeakMap()){
 if(!value||typeof value!=='object')return value;if(seen.has(value))return seen.get(value);
 const out=Array.isArray(value)?[]:value instanceof Set?new Set():value instanceof Map?new Map():{};seen.set(value,out);
 if(value instanceof Set){for(const v of value)out.add(cloneScene(v,seen));}else if(value instanceof Map){for(const [k,v] of value)out.set(cloneScene(k,seen),cloneScene(v,seen));}else for(const k of Object.keys(value))out[k]=cloneScene(value[k],seen);
 return out;
}
function tipSession(r,rows){let t=tipSessions.get(r);if(!t){t={index:0,selected:null,scenes:{},confirmed:new Set(),rows};tipSessions.set(r,t);}return t;}
function tips(r,rows,eligible,active){
 const t=tipSession(r,rows);
 if(!r.paused){const id=rows[t.index].id;if(!t.scenes[id]||eligible.includes(id)&&!t.confirmed.has(id)){t.scenes[id]=cloneScene(r);if(eligible.includes(id))t.confirmed.add(id);}
  const next=rows.findIndex((row,i)=>i>t.index&&eligible.includes(row.id));if(next>=0&&(next===t.index+1||!watching(r)&&rows[next].id==='protected')){t.index=next;t.scenes[rows[t.index].id]=cloneScene(r);t.confirmed.add(rows[t.index].id);}
 }
 const index=r.paused&&t.selected!==null?t.selected:t.index;
 return {rows,active,tip:rows[index],tipIndex:index};
}
function captureTip(r,id){const t=tipSessions.get(r);if(t&&!t.confirmed.has(id)){t.scenes[id]=cloneScene(r);t.confirmed.add(id);}}
function tipScenes(r){return tipSessions.get(r)?.scenes||{};}
function navigateTip(r,tree,delta,build){
 if(!tree)return;const t=tipSession(r,tree.rows);if(t.selected===null)t.selected=t.index;
 t.selected=(t.selected+delta+t.rows.length)%t.rows.length;r.paused=true;
 const id=t.rows[t.selected].id;if(!t.scenes[id]&&!t.built){t.built=true;Object.assign(t.scenes,{...build(),...t.scenes});}
}
function resumeTip(r){const t=tipSessions.get(r);if(t)t.selected=null;r.paused=false;}
function reviewScene(r){const t=tipSessions.get(r);return r.paused&&t?.selected!==null&&t?.selected!==undefined?t.scenes[t.rows[t.selected].id]||r:r;}
function reviewTip(r){const t=tipSessions.get(r);return r.paused&&t?t.rows[t.selected??t.index].id:null;}
function glowPath(ctx,project,points,color='#fff1a4',closed=true){
 if(!points?.length)return;ctx.save();ctx.shadowColor=color;ctx.shadowBlur=14;ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();points.map(project).forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));if(closed)ctx.closePath();ctx.stroke();ctx.restore();
}
function glowRing(ctx,project,p,r,color){glowPath(ctx,project,Array.from({length:48},(_,i)=>({x:p.x+r*Math.cos(i*Math.PI/24),y:p.y+r*Math.sin(i*Math.PI/24)})),color);}
function glowActor(ctx,project,p,zoom=1,color='#fff1a4'){const q=project(p);ctx.save();ctx.shadowColor=color;ctx.shadowBlur=16;ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(q.x,q.y-23*zoom,13*zoom,25*zoom,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
function sync(host,mode,r,copy,overview=null){
 const el=host?.querySelector('#'+mode+'-guide');if(!el)return;
 if(!r?.guide){el.hidden=true;return;}
 const stage=r.guide.stage,modal=blocked(r),text=String(copy||''),tree=!modal&&overview?.rows?.length?overview:null,signature=[stage,text,r.paused,tree?JSON.stringify([tree.tip||tree.rows,tree.tipIndex,!!tree.pause]):''].join('|');el.hidden=false;
 if(tree){const active=tree.tip?.id||tree.active;if(el.dataset.guideActive!==active)el.dataset.guideActive=active;}else if(el.dataset.guideActive!==undefined)delete el.dataset.guideActive;
 if(el.dataset.signature===signature)return;el.dataset.signature=signature;
 el.className='bri-guide '+(modal?'bri-guide-dialog':'bri-guide-live');el.setAttribute('role',modal?'dialog':'status');if(modal){el.setAttribute('aria-label',names[stage]);el.setAttribute('aria-modal','false');}else{el.removeAttribute('aria-label');el.removeAttribute('aria-modal');}
 const button=(id,label,primary=false)=>'<button type="button" '+(primary?'class="primary" ':'')+'data-'+mode+'="guide:'+id+'">'+escape(label)+'</button>';
 let controls=stage==='intro'?button('watch','Watch demonstration',true)+button('slow','Skip to practice'):stage==='handoff'?button('slow','Begin slow practice',true)+button('watch','Watch again'):stage==='offer'?button('full','Try at full speed',true)+button('slow','Repeat slow practice')+button('exit','Return to setup'):stage==='retry'?button(r.guide.retry||'slow','Try again',true)+button('watch','Watch demonstration')+button('exit','Return to setup'):stage==='complete'?button('full','Play again',true)+button('exit','Return to setup'):stage==='demoError'?button('watch','Watch again',true)+button('slow','Begin practice')+button('exit','Return to setup'):watching(r)?button('slow','Skip'):''; 
 if(tree?.tip){const nav=(id,label,word)=>'<button type="button" data-'+mode+'="guide:'+id+'" aria-label="'+word+'" title="'+word+'">'+label+'</button>';controls='<div class="bri-tip-nav">'+nav('tip-back','◀','Previous tip')+(r.paused?nav('tip-resume','▶ Resume','Resume demonstration'):'')+nav('tip-next','▶','Next tip')+'</div>'+controls;}
 else if(tree?.pause)controls='<button type="button" data-'+mode+'="pause" aria-pressed="'+String(!!r.paused)+'">'+escape(r.paused?'Resume':'Pause to read')+'</button>'+controls;
 const label=stage==='demo'?' · 1× during mechanics':stage==='slow'?' · 0.5× during mechanics':stage==='full'?' · 1×':'';
 const body=tree?.tip?'<div class="bri-guide-tip" data-guide-step="'+escape(tree.tip.id)+'">'+escape(tree.tip.text)+'</div>':tree?'<div class="bri-guide-tree">'+tree.rows.map(row=>'<div class="bri-guide-step" data-guide-step="'+escape(row.id)+'">'+escape(row.text)+'</div>').join('')+'</div>':'<p>'+escape(text)+'</p>';
 const title='<div class="bri-guide-title">'+escape(names[stage]||'Guided practice')+'<small>'+escape(label)+'</small></div>',buttons=controls?'<div class="bri-guide-buttons">'+controls+'</div>':'';
 el.innerHTML=tree?.tip||tree?.pause?'<div class="bri-guide-toolbar">'+title+buttons+'</div>'+body:title+body+buttons;
}
function arrow(ctx,project,a,b,label='',color='#81d9ff'){
 const p=project(a),q=project(b),dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d<5)return;const ux=dx/d,uy=dy/d,tip={x:q.x,y:q.y},tail={x:p.x+ux*Math.min(14,d*.22),y:p.y+uy*Math.min(14,d*.22)};
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(tip.x,tip.y);ctx.strokeStyle='#081827';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle=color;ctx.lineWidth=3.5;ctx.stroke();ctx.beginPath();ctx.moveTo(tip.x,tip.y);ctx.lineTo(tip.x-ux*13-uy*7,tip.y-uy*13+ux*7);ctx.lineTo(tip.x-ux*13+uy*7,tip.y-uy*13-ux*7);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#081827';ctx.lineWidth=1.5;ctx.stroke();if(label)tag(ctx,q.x,q.y+19,label);ctx.restore();
}
function tag(ctx,x,y,text){ctx.save();ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(String(text)).width+16;ctx.fillStyle='rgba(5,17,29,.92)';ctx.fillRect(x-w/2,y-11,w,22);ctx.strokeStyle='#6abce8';ctx.lineWidth=1;ctx.strokeRect(x-w/2,y-11,w,22);ctx.fillStyle='#e6f7ff';ctx.fillText(String(text),x,y);ctx.restore();}
function seed(n){let x=n>>>0;return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
g.MIDIR_BRI_GUIDE=Object.freeze({blocked,watching,ownsInput,rate,markup,sync,arrow,tag,seed,tips,captureTip,tipScenes,navigateTip,resumeTip,reviewScene,reviewTip,glowPath,glowRing,glowActor});
})(typeof window==='undefined'?globalThis:window);
