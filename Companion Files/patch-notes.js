/* Published GitHub release notes, loaded only when the player opens Patch Notes. */
(function(g){'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tr=s=>esc(g.MIDIR_I18N?.t(s)||s);
 let request=null;
 function safeHref(s){try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
 // Treat releases as data, not executable HTML. Preserve all wording, and
 // render the common Markdown forms used in published GitHub summaries.
 function inline(s){
  const parts=String(s).split(/(`[^`\n]+`|\[[^\]\n]+\]\(https:\/\/[^\s)]+\))/g);
  return parts.map(p=>{
   if(p.startsWith('`')&&p.endsWith('`')&&p.length>2)return '<code>'+esc(p.slice(1,-1))+'</code>';
   const link=p.match(/^\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)$/),href=link&&safeHref(link[2]);
   if(href)return '<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(link[1])+'</a>';
   return esc(p).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/(^|\s)\*([^*\n]+)\*(?=$|[\s.,:;!?])/g,'$1<em>$2</em>');
  }).join('');
 }
 function markdown(body){
  const lines=String(body??'').replace(/\r\n?/g,'\n').split('\n'),out=[];let code=null,list='',paragraph=[];
  function flush(){if(paragraph.length){out.push('<p>'+paragraph.map(inline).join('<br>')+'</p>');paragraph=[];}}
  function closeList(){if(list){out.push('</'+list+'>');list='';}}
  for(const line of lines){
   if(code!==null){if(/^\s*```\s*$/.test(line)){out.push('<pre><code>'+esc(code.join('\n'))+'</code></pre>');code=null;}else code.push(line);continue;}
   if(/^\s*```/.test(line)){flush();closeList();code=[];continue;}
   if(!line.trim()){flush();closeList();continue;}
   const h=line.match(/^\s*(#{1,6})\s+(.+)$/),li=line.match(/^\s*([-*+] |(\d+)\.\s+)(.+)$/);
   if(h){flush();closeList();const n=Math.min(6,h[1].length+2);out.push('<h'+n+'>'+inline(h[2])+'</h'+n+'>');continue;}
   if(li){flush();const kind=li[2]?'ol':'ul';if(list!==kind){closeList();list=kind;out.push('<'+kind+(kind==='ol'?' start="'+Number(li[2])+'"':'')+'>');}out.push('<li>'+inline(li[3])+'</li>');continue;}
   if(/^\s*(?:---+|___+|\*\*\*+)\s*$/.test(line)){flush();closeList();out.push('<hr>');continue;}
   closeList();paragraph.push(line);
  }
  flush();closeList();if(code!==null)out.push('<pre><code>'+esc(code.join('\n'))+'</code></pre>');
  return out.join('');
 }
 function listing(data){
  if(!data||data.schema!==1||!Array.isArray(data.releases))return '<p class="hint">'+tr('Patch notes could not be opened.')+'</p>';
  const records=data.releases.filter(r=>r&&typeof r.tag==='string'&&typeof r.body==='string');
  if(!records.length)return '<p class="hint">'+tr('No published release notes are bundled in this copy. The published Companion includes release history from GitHub.')+'</p>';
  return records.map((r,i)=>{
   const name=typeof r.title==='string'&&r.title.trim()?r.title:r.tag;
   const date=typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}/.test(r.date)?r.date.slice(0,10):'';
   return '<details class="patch-note" '+(i===0?'open':'')+'><summary><span data-i18n-skip><strong>'+esc(name)+'</strong>'+(name===r.tag?'':'<small>'+esc(r.tag)+'</small>')+'</span><span class="patch-note-date">'+(r.prerelease?tr('Prerelease')+' · ':'')+esc(date)+'</span></summary><div class="patch-note-body" data-i18n-skip>'+(r.body.trim()?markdown(r.body):'<p class="hint">No release description.</p>')+'</div></details>';
  }).join('');
 }
 function view(){return '<section class="card patch-notes-page"><div class="patch-notes-heading"><h2>'+tr('Patch Notes')+'</h2><button type="button" data-act="page:vault">'+tr('Return to Vault')+'</button></div><div id="patch-notes-history" aria-live="polite"><p class="hint">'+tr('Loading patch notes…')+'</p></div></section>';}
 function load(){
  if(g.ARCANA_RELEASE_HISTORY)return Promise.resolve(g.ARCANA_RELEASE_HISTORY);
  if(request)return request;
  request=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='release-history.js';script.onload=()=>{script.remove();g.ARCANA_RELEASE_HISTORY?resolve(g.ARCANA_RELEASE_HISTORY):reject(Error('Missing release history'));};script.onerror=()=>{script.remove();reject(Error('Could not load release history'));};document.head.append(script);}).catch(err=>{request=null;throw err;});
  return request;
 }
 async function mount(el){
  if(!el)return;
  try{const data=await load();if(el.isConnected)el.innerHTML=listing(data);}catch{if(el.isConnected){el.innerHTML='<p class="hint">'+tr('Patch notes are unavailable in this copy.')+'</p><button type="button" data-patch-retry>'+tr('Try again')+'</button>';el.querySelector('[data-patch-retry]').onclick=()=>mount(el);}}
 }
 const RELEASE='0.4.93m',SEEN='arcana-patch-notes-seen-version',DURATION=3000;
 function versionParts(v){const m=/^(\d+)\.(\d+)\.(\d+)([a-z]?)$/.exec(String(v));return m?[+m[1],+m[2],+m[3],m[4]?m[4].charCodeAt(0)-96:0]:null;}
 function isUpgrade(previous,current){const a=versionParts(previous),b=versionParts(current);if(!a||!b)return false;for(let i=0;i<4;i++)if(a[i]!==b[i])return b[i]>a[i];return false;}
 // Legacy installs predate the version marker. Recognize their existing profile
 // by key only, without loading any saved profile contents.
 function markVersion(storage,current){try{const previous=storage.getItem(SEEN),legacy=previous===null&&Object.keys(storage).includes('midir-companion-01');const show=isUpgrade(previous,current)||legacy;storage.setItem(SEEN,current);return show;}catch{return false;}}
 function toast(doc,onOpen,delay=setTimeout){
  const box=doc.createElement('div');box.className='patch-update-toast';box.setAttribute('role','status');box.setAttribute('aria-live','polite');
  const button=doc.createElement('button');button.type='button';button.textContent='See patch notes for more details about this update';button.className='patch-update-link';
  let closed=false;const close=()=>{if(closed)return;closed=true;box.remove();};
  button.onclick=()=>{close();onOpen();};box.append(button);doc.body.append(box);g.MIDIR_I18N?.apply(box);
  delay(()=>{if(!closed)box.classList.add('patch-update-fading');},DURATION-180);
  delay(close,DURATION);return box;
 }
 function initNotice(){let show=false;try{show=markVersion(g.localStorage,RELEASE);}catch{}if(!show)return;
  const start=()=>{if(g.ARCANA_OPEN_PATCH_NOTES)toast(document,()=>g.ARCANA_OPEN_PATCH_NOTES());};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 }
 g.ARCANA_PATCH_NOTES=Object.freeze({view,mount,listing,markdown,markVersion,isUpgrade,toast});
 if(typeof document!=='undefined')initNotice();
})(typeof window==='object'?window:globalThis);
