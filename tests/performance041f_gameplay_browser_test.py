"""Controlled browser tests of live control identity, actual rhythm clock and frame-batched drag.
No hardware FPS or native input latency claims. Test-only hooks expose existing game state.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
def hook(file,marker,extra):
 s=(base/file).read_text();assert s.count(marker)==1;return s.replace(marker,extra+';'+marker)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in ((390,844),(844,390),(1200,800)):
  pg=browser.new_page(viewport={'width':width,'height':height},has_touch=width<1000,is_mobile=width<1000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div>');pg.add_style_tag(content=(base/'styles.css').read_text())
  pg.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)},configurable:true});let id=0;const queue=new Map();window.requestAnimationFrame=f=>{queue.set(++id,f);return id};window.cancelAnimationFrame=i=>queue.delete(i);window.flushFrame=()=>{const batch=[...queue.values()];queue.clear();batch.forEach(f=>f(performance.now()));};}''')
  pg.add_script_tag(content=(base/'mobile-movement.js').read_text())
  pg.add_script_tag(content=hook('as-chicken-invaders.js','window.MIDIR_AS_INVADERS={','window.invTest={start,updateHud,profile:()=>profile,world:()=>world}'))
  inv=pg.evaluate('''()=>{const root=document.getElementById('root');root.innerHTML=MIDIR_AS_INVADERS.view();MIDIR_AS_INVADERS.bind();invTest.start();const w=invTest.world(),p=invTest.profile();p.skills.urgent=true;p.hotbar[0]='urgent';invTest.updateHud();const host=document.getElementById('asci-skills'),button=host.firstElementChild;w.lastCast.urgent=w.t;invTest.updateHud();const disabled=button.disabled,cd=button.querySelector('small').textContent;for(let i=0;i<20;i++){w.t+=.12;invTest.updateHud();if(host.firstElementChild!==button)throw Error('Hotbar control replaced')}w.t+=100;invTest.updateHud();const ready=!button.disabled&&button.classList.contains('ready')&&button.querySelector('small').textContent==='Ready';MIDIR_AS_INVADERS.leave();return {count:host.children.length,disabled,cd,ready};}''')
  assert inv['disabled'] and inv['ready'] and inv['count']==9,inv
  pg.add_script_tag(content=hook('mp-rhythm.js','window.MIDIR_MP_RHYTHM={','window.mpTest={state,start,stop,hit,advanceNotes}'))
  mp=pg.evaluate('''()=>{const root=document.getElementById('root');root.innerHTML=MIDIR_MP_RHYTHM.view();MIDIR_MP_RHYTHM.onRender();mpTest.start();const s=mpTest.state,b=document.getElementById('mp-rhythm-stage').getBoundingClientRect();s.nextWhite=s.nextBlack=1e9;s.notes=[{kind:'white',t:1100,x:.48,y:.52,done:false}];s.mouse={x:.48*b.width,y:.52*b.height};s.elapsed=800;s.runStart=performance.now()-1100;mpTest.hit('a');const hit=s.hit,score=s.score; s.notes=[{kind:'white',t:2200,x:.48,y:.52,done:false}];s.elapsed=2200;s.runStart=performance.now()-2450;mpTest.hit('a');const miss=s.miss;mpTest.stop();return {hit,score,miss}}''')
  assert mp=={'hit':1,'score':300,'miss':1},mp
  pg.add_script_tag(content=hook('frame-bowling.js','window.MIDIR_FRAMES={','window.fbTest={sessions}'))
  drag=pg.evaluate('''()=>{const root=document.getElementById('root');root.innerHTML='<div id="fb-host">'+MIDIR_FRAMES.view('ag')+'</div>';MIDIR_FRAMES.bind('ag');const svg=document.getElementById('fb-stage'),s=fbTest.sessions.ag,original=svg.querySelector('[data-fb-drag="aim"]');svg.setPointerCapture=()=>{};const send=(target,type,id,x,y)=>{const point=svg.createSVGPoint();point.x=x;point.y=y;const screen=point.matrixTransform(svg.getScreenCTM());target.dispatchEvent(new PointerEvent(type,{pointerId:id,bubbles:true,clientX:screen.x,clientY:screen.y}));};send(original,'pointerdown',1,s.aim.x,s.aim.y);for(let i=0;i<40;i++)send(svg,'pointermove',1,220+i,140+i);const stable=svg.querySelector('[data-fb-drag="aim"]')===original;const position={...s.aim};flushFrame();const after=svg.querySelector('[data-fb-drag="aim"]');send(svg,'pointermove',1,310,180);send(svg,'pointerup',1,310,180);const final=svg.querySelector('[data-fb-drag="aim"] circle');return {stable,onePaint:after!==original,position,final:[Number(final.getAttribute('cx')),Number(final.getAttribute('cy'))],model:[s.aim.x,s.aim.y]};}''')
  assert drag['stable'] and drag['onePaint'] and abs(drag['position']['x']-259)<1 and abs(drag['position']['y']-179)<1 and drag['final']==drag['model'],drag
  assert not errors,errors
  print(f'PASS {width}x{height}: stable 9-slot Crom hotbar, fresh rhythm hit/miss clock, 40 Frame Bowling drag events batched into one visual update and final release flush',flush=True)
  pg.close()
 browser.close()
