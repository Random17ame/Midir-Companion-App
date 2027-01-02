/* Arcana Companion: contextual HTTPS installation and opt-in portable desktop migration. */
(()=>{'use strict';
// Only publisher-configured destinations may receive a direct portable handoff.
function trustedWebsite(value){try{const u=new URL(String(value||''));return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash?u:null;}catch{return null;}}
const official=trustedWebsite(window.ARCANA_HOST_URL);
const protocol='midir-desktop-migration-v1',backupName='Companion-Transfer-Backup.zip',handoffLimit=384*1048576;
const mobile=()=>!!(navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(/Macintosh/i.test(navigator.userAgent||'')&&navigator.maxTouchPoints>1));
const appleMobile=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(/Macintosh/i.test(navigator.userAgent||'')&&navigator.maxTouchPoints>1);
const standalone=()=>['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(mode=>matchMedia(`(display-mode: ${mode})`).matches)||navigator.standalone===true;
const portable=()=>location.protocol==='file:'&&!mobile()&&!standalone();
const hosted=()=>location.protocol==='https:'&&window.isSecureContext;
const canInstall=()=>location.protocol!=='file:'&&window.isSecureContext&&!installed&&!standalone();
const ui=()=>window.MIDIR_DESKTOP_PROFILE;
const translate=()=>window.MIDIR_I18N?.apply(document);
const text=(el,value)=>{el.textContent=value;translate()};
let offlineReady=false,offlineCheck=0,offlineState='Preparing offline files…';
let pending=null,installed=false,dialog=null,backup=null,backupUrl='',peer=null,token='',incoming=null,busy=false,sendOnce=false;
function status(value){if(dialog)text(dialog.querySelector('[data-status]'),value)}
function panel(title,body){
 if(dialog)dialog.remove();dialog=document.createElement('dialog');dialog.id='midir-desktop-migration';dialog.className='profile-backup-dialog desktop-migration-dialog';dialog.setAttribute('aria-labelledby','desktop-migration-title');
 dialog.innerHTML=`<div class="profile-backup-heading"><h2 id="desktop-migration-title">${title}</h2><button type="button" class="subtle" data-close aria-label="Close">×</button></div>${body}<p class="hint" data-status role="status" aria-live="polite"></p>`;
 document.body.append(dialog);dialog.querySelector('[data-close]').onclick=()=>{if(!busy)dialog.close()};dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});dialog.showModal();translate();return dialog;
}
function clearBackup(){if(backupUrl)URL.revokeObjectURL(backupUrl);backupUrl='';backup=null;void ui()?.releaseMigration?.();}
function openPortable(){
 if(!portable()||busy)return;
 if(dialog?.open)return;
 if(dialog){dialog.showModal();return;}
 panel('Install Companion',`<p>Install the official desktop web app for offline use and automatic application updates.</p><p class="hint">Your portable profile stays here. A Transfer backup includes all available saved reports and progress, even when advanced features are hidden.</p><div class="desktop-migration-actions"><button type="button" class="primary" data-prepare>Prepare Transfer backup</button><a data-download hidden download="${backupName}">Download Transfer backup</a><button type="button" class="primary" data-transfer disabled>Open website &amp; transfer profile</button><button type="button" data-skip>Install without transferring</button></div>${official?'':`<label for="arcana-host-url">Official website address</label><input class="desktop-host-url" id="arcana-host-url" type="url" placeholder="https://…" autocomplete="off"><p class="hint">Enter the trusted HTTPS website address supplied by the publisher. Download your backup and restore it manually on that site.</p><button type="button" data-open-host>Open website</button>`}<p class="hint">Save the backup first. If direct transfer is unavailable, use Settings → Your progress → Backup on the website to restore the ZIP. The browser must confirm installation.</p>`);
 const prepare=dialog.querySelector('[data-prepare]'),download=dialog.querySelector('[data-download]'),transfer=dialog.querySelector('[data-transfer]'),skip=dialog.querySelector('[data-skip]');
 if(!official){transfer.hidden=true;skip.hidden=true;dialog.querySelector('[data-open-host]').onclick=()=>{const u=trustedWebsite(dialog.querySelector('#arcana-host-url').value);if(!u){status('Enter a valid HTTPS website address.');return;}window.open(u.href,'_blank','noopener,noreferrer');};}
 prepare.onclick=async()=>{if(busy)return;busy=true;prepare.disabled=skip.disabled=transfer.disabled=true;download.hidden=true;peer=null;token='';clearBackup();status('Preparing Transfer backup…');try{backup=await ui()?.prepare();if(!backup)throw Error('unavailable');backupUrl=URL.createObjectURL(backup);download.href=backupUrl;download.hidden=false;status('Backup ready. Download it before continuing.')}catch{status('Backup preparation failed. Your portable profile has not changed.');}finally{busy=false;prepare.disabled=skip.disabled=false}};
 dialog.addEventListener('close',()=>{peer=null;token='';clearBackup();download.hidden=true;download.removeAttribute('href');transfer.disabled=true;status('');});
 download.onclick=()=>{if(!backup)return;if(backup.size>handoffLimit){status('Large backup: open the website and restore the downloaded ZIP manually.');return;}transfer.disabled=false;};
 transfer.onclick=()=>{if(!official||!backup||busy||backup.size>handoffLimit)return;try{token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');sendOnce=false;const url=new URL(official);url.hash='desktop-migration='+token;peer=window.open(url.href,'_blank');status(peer?'Continue in the website window. Keep this window open until restoration finishes.':'Website window blocked. Allow pop-ups or use the downloaded backup.');}catch{status('Direct transfer unavailable. Use the downloaded backup.')}};
 skip.onclick=()=>{if(!official)return;const url=new URL(official);url.hash='desktop-install';window.open(url.href,'_blank','noopener');status('Continue on the official website.');};
}
function installControls(){
 const b=document.querySelector('#midir-desktop-install');if(b)b.hidden=!(portable()||canInstall());
 const native=dialog?.querySelector('[data-native-install]');if(native){native.hidden=installed||standalone()||!pending;native.disabled=!pending||busy||!offlineReady;}
 const note=dialog?.querySelector('[data-install-note]');if(note)note.hidden=!!pending||installed||standalone();
}
async function promptInstall(){if(!pending||installed||standalone()||busy||!offlineReady)return;const event=pending;pending=null;installControls();try{await event.prompt();const choice=await event.userChoice;if(choice?.outcome!=='accepted'&&!dialog?.open&&canInstall())openHosted(false);status(choice?.outcome==='accepted'?'Installation accepted. Open Companion from your desktop, home screen or app menu.':'Installation cancelled. You can use the browser menu to install later.')}catch{if(!dialog?.open&&canInstall())openHosted(false);status('Use the browser menu to install Companion.')}finally{installControls()}}
function openHosted(migration){
 if(dialog?.open)return;
 if(dialog?.querySelector('#desktop-backup-picker')){dialog.showModal();installControls();return;}
 const apple=appleMobile(),phone=mobile();
 const instructions=apple?'On iPhone or iPad, tap Share in your browser → Add to Home Screen, enable Open as Web App if offered, then tap Add. If unavailable, use Safari.':phone?'Open the browser menu and choose Install app or Add to Home screen. If unavailable, open Companion in a browser that supports installation.':'In Chrome or Edge, use the install icon in the address bar or the browser menu to install this site as an app. Shortcut creation depends on the browser.';
 const backupGuide=apple?`<p class="hint">An installed iPhone or iPad web app may have separate storage. If you have saved progress, download a Transfer backup before installing. Restore it only if progress is missing.</p><div class="desktop-migration-actions"><button type="button" data-ios-prepare>Prepare Transfer backup</button><a data-ios-download hidden download="${backupName}">Download Transfer backup</a></div><p class="hint">Open the home-screen app and use Settings → Your progress → Backup to restore the ZIP if needed. Keep the original browser profile and backup.</p>`:'';
 panel('Install Companion',`<p>${migration?'Restore your portable profile before installing.':'Install Companion for offline use and automatic application updates.'}</p>${migration?'<div class="desktop-migration-actions"><button type="button" class="primary" data-restore disabled>Restore transferred profile</button><label for="desktop-backup-picker">Restore from backup file</label><input id="desktop-backup-picker" type="file" accept=".zip,.json,application/zip,application/json"></div><p class="hint">Restoring replaces the website profile after confirmation. Your portable profile is not changed.</p>':''}<div class="desktop-migration-actions"><button type="button" class="primary" data-native-install disabled>Install app</button></div><p class="hint" data-install-note>${instructions}</p><p class="hint" data-offline-status role="status">${offlineState}</p>${backupGuide}<p class="hint">${apple?'Verify your progress in the installed app before removing any browser data.':'The installed app normally shares this browser profile. Keep your backup until you verify your progress.'}</p>`);
 dialog.querySelector('[data-native-install]').onclick=()=>promptInstall();
 if(apple){const prepare=dialog.querySelector('[data-ios-prepare]'),download=dialog.querySelector('[data-ios-download]');let url='';
  const clear=()=>{if(url)URL.revokeObjectURL(url);url='';download.hidden=true;download.removeAttribute('href');void ui()?.releaseMigration?.();};
  dialog.addEventListener('close',clear);
  prepare.onclick=async()=>{if(busy)return;busy=true;prepare.disabled=true;clear();installControls();status('Preparing Transfer backup…');try{const blob=await ui()?.prepareHosted();if(!blob)throw Error('unavailable');url=URL.createObjectURL(blob);download.href=url;download.hidden=false;status('Backup ready. Download it before continuing.')}catch{status('Backup preparation failed. Your browser profile has not changed.')}finally{busy=false;prepare.disabled=false;installControls()}};
 }
 if(migration){const restore=dialog.querySelector('[data-restore]'),picker=dialog.querySelector('#desktop-backup-picker');
 async function restoreFile(file){if(!file||busy)return;busy=true;restore.disabled=picker.disabled=true;installControls();status('Restoring profile…');try{const ok=await ui()?.restore(file);if(ok===true){incoming=null;status('Profile restored. You can now install Companion.');try{peer?.postMessage({type:protocol,token,step:'restored'},'*')}catch{}}else status('Restore not completed. Retry or use the backup file.')}catch{status('Restore not completed. Retry or use the backup file.')}finally{busy=false;restore.disabled=!incoming;picker.disabled=false;installControls()}}
 restore.onclick=()=>incoming&&restoreFile(new File([incoming],backupName,{type:'application/zip'}));
 picker.onchange=()=>{const file=picker.files[0];picker.value='';return restoreFile(file)};
 status('Waiting for the portable profile. You can restore from the backup file instead.');}
 installControls();
}
window.addEventListener('message',e=>{
 const msg=e.data;if(!msg||msg.type!==protocol||msg.token!==token||!token||e.source!==peer)return;
 if(portable()&&official&&e.origin===official.origin){if(msg.step==='ready'&&backup&&!sendOnce){try{peer.postMessage({type:protocol,token,step:'backup',blob:backup},official.origin);sendOnce=true;}catch{status('Direct transfer unavailable. Use the downloaded backup.')}}else if(msg.step==='restored'){status('Website profile restored. Your portable profile is unchanged.');}}
 else if(hosted()&&e.origin==='null'&&msg.step==='backup'&&!incoming&&msg.blob instanceof Blob&&msg.blob.size>0&&msg.blob.size<=handoffLimit){incoming=msg.blob;const b=dialog?.querySelector('[data-restore]');if(b){b.disabled=false;status('Profile received locally. Restore it when ready.');}}
});
const installButton=document.querySelector('#midir-desktop-install');if(installButton)installButton.onclick=()=>{if(portable())openPortable();else if(canInstall()){if(dialog?.querySelector('#desktop-backup-picker')||appleMobile()||!pending||!offlineReady)openHosted(false);else promptInstall()}};
installControls();
if(hosted()&&!mobile()&&!standalone()){
 const match=location.hash.match(/^#desktop-migration=([a-f0-9]{32})$/);if(match||location.hash==='#desktop-install'){
  // Keep the random handshake identifier out of history; no profile data enters the URL.
  history.replaceState(null,'',location.pathname+location.search);openHosted(!!match);
  if(match&&window.opener){peer=window.opener;token=match[1];try{peer.postMessage({type:protocol,token,step:'ready'},'*')}catch{status('Direct transfer unavailable. Use the downloaded backup.')}}
 }
}
if('serviceWorker' in navigator&&window.isSecureContext&&location.protocol!=='file:'){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;installControls()});
 window.addEventListener('appinstalled',()=>{installed=true;pending=null;installControls();void navigator.storage?.persist?.().catch(()=>{});});
 for(const mode of ['standalone','fullscreen','minimal-ui','window-controls-overlay'])matchMedia(`(display-mode: ${mode})`).addEventListener?.('change',installControls);
 const APP_RELEASE='0.4.94c',UPDATE_INTERVAL=300000;
 const badge=document.createElement('button');badge.type='button';badge.id='arcana-offline-status';badge.className='subtle';badge.setAttribute('aria-live','polite');document.querySelector('.header-right')?.append(badge);
 let registration,registering=null,latest='',lastProbe=0,probe=null,operation='',baseStatus='Preparing offline files…',message='',manualRestart=false,previousController=navigator.serviceWorker.controller;
 const watched=new WeakSet();
 const versionParts=v=>{const m=/^(\d+)\.(\d+)\.(\d+)([a-z]?)$/.exec(String(v));return m?[+m[1],+m[2],+m[3],m[4]?m[4].charCodeAt(0)-96:0]:null;};
 const newer=(a,b)=>{const x=versionParts(a),y=versionParts(b);if(!x||!y)return false;for(let i=0;i<4;i++)if(x[i]!==y[i])return x[i]>y[i];return false;};
 const available=()=>!!navigator.serviceWorker.controller&&(newer(latest,APP_RELEASE)||!!registration?.waiting||!!registration?.installing);
 function renderStatus(){
  const value=operation||(available()?'Updates Available':baseStatus);
  offlineState=value;badge.textContent=value;badge.disabled=!!operation;badge.classList.toggle('arcana-update-available',!operation&&available());
  badge.title=available()?'Download and apply the update. Companion will restart.':'Check for updates and verify offline files';
  const note=dialog?.querySelector('[data-offline-status]');if(note)note.textContent=value;
  let hint=document.getElementById('pwa-update-ready');
  if(message){if(!hint){hint=document.createElement('p');hint.id='pwa-update-ready';hint.className='hint pwa-update-note';hint.setAttribute('role','status');badge.insertAdjacentElement('afterend',hint);}hint.textContent=message;}
  else hint?.remove();
  installControls();translate();
 }
 function report(value,ready=false){baseStatus=value;offlineReady=ready;renderStatus();}
 async function workerRequest(worker,data,timeout=15000){
  if(!worker)return null;const channel=new MessageChannel();
  return new Promise(resolve=>{let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);channel.port1.close();resolve(v);};const timer=setTimeout(()=>finish(null),timeout);channel.port1.onmessage=e=>finish(e.data);try{worker.postMessage(data,[channel.port2]);}catch{finish(null);}});
 }
 async function verify(repair=false){const check=++offlineCheck,worker=navigator.serviceWorker.controller;if(!worker){report('Preparing offline files…');return;}const result=await workerRequest(worker,{type:'arcana-offline-status',repair});if(check!==offlineCheck)return;if(result?.ready)report('Offline ready',true);else report(result?.missing?'Offline files missing · retry':'Offline unavailable · retry');}
 function watch(){
  if(!registration)return;const worker=registration.installing||registration.waiting;
  if(worker&&!watched.has(worker)){watched.add(worker);worker.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!navigator.serviceWorker.controller)report('Offline preparation failed · retry');if(worker.state==='activated')void verify();renderStatus();watch();});}
  renderStatus();
 }
 async function register(){
  if(registering)return registering;if(registration)return registration;
  registering=(async()=>{try{registration=await navigator.serviceWorker.register('../service-worker.js',{scope:'../',updateViaCache:'none'});registration.addEventListener('updatefound',watch);watch();if(navigator.serviceWorker.controller)void verify();return registration;}
   catch(err){if(navigator.serviceWorker.controller)void verify();else report('Offline preparation failed · retry');console.warn('Companion offline installation unavailable:',err);return null;}
   finally{registering=null;}})();return registering;
 }
 async function checkLatest(force=false){
  if(!navigator.onLine)return false;if(probe)return probe;
  if(!force&&Date.now()-lastProbe<UPDATE_INTERVAL)return true;
  lastProbe=Date.now();
  probe=(async()=>{let timer,abort;try{
    abort=new AbortController();timer=setTimeout(()=>abort.abort(),10000);
    const url=new URL('../arcana-release.json',document.baseURI);url.searchParams.set('check',String(Date.now()));
    const res=await fetch(url,{cache:'no-store',credentials:'same-origin',signal:abort.signal});
    if(!res.ok)throw Error('release probe unavailable');const data=await res.json();
    if(data?.schema!==1||!versionParts(data.version))throw Error('invalid release probe');
    latest=data.version;renderStatus();return true;
   }catch{return false;}finally{clearTimeout(timer);probe=null;}})();return probe;
 }
 async function waitForDownload(reg){
  // A newly found worker remains installing until its entire offline cache is staged.
  const end=Date.now()+240000;let emptySince=0;
  while(Date.now()<end){if(reg.waiting)return reg.waiting;if(!reg.installing){if(!emptySince)emptySince=Date.now();if(Date.now()-emptySince>4000)return null;}else emptySince=0;await new Promise(r=>setTimeout(r,350));}
  return null;
 }
 async function startUpdate(){
  if(!navigator.onLine&&!registration?.waiting){message='Connect to the internet to download the update.';renderStatus();return;}
  operation='Downloading update…';message='';renderStatus();
  try{
   const reg=await register();if(!reg)throw Error('registration unavailable');
   // If the browser already downloaded the next worker, reuse it.
   let worker=reg.waiting;
   if(worker&&newer(latest,APP_RELEASE)){const status=await workerRequest(worker,{type:'arcana-offline-status'});if(status?.version&&newer(latest,status.version))worker=null;}
   if(!worker){if(!reg.installing){try{await reg.update();}catch{if(!reg.installing&&!reg.waiting)throw Error('update check failed');}}worker=await waitForDownload(reg);}
   if(!worker){message='Update not downloaded. Check your connection and try again.';return;}
   operation='Verifying update…';renderStatus();
   const info=await workerRequest(worker,{type:'arcana-offline-status'});
   if(!info?.ready){message='Update could not be prepared. Try again while online.';return;}
   if(info.version&&newer(latest,info.version)){message='A newer release is available. Check again shortly.';return;}
   if(!window.confirm(window.MIDIR_I18N?.t?.('The update is ready. Restart Companion now? Saved progress is preserved, but an active practice session will end.')||'The update is ready. Restart Companion now? Saved progress is preserved, but an active practice session will end.')){message='Update ready. Click Updates Available when you are ready to restart.';return;}
   operation='Applying update…';renderStatus();manualRestart=true;
   const reply=await workerRequest(worker,{type:'arcana-apply-update',version:info.version||null});
   if(!reply?.ok){manualRestart=false;message=reply?.reason==='other-windows'?'Close other Companion tabs and app windows, then click Updates Available again.':'Update could not be applied. Close all Companion tabs and reopen, or retry.';return;}
   // controllerchange normally fires immediately. Do not leave the button stuck if it does not.
   setTimeout(()=>{if(manualRestart){manualRestart=false;operation='';message='Restart Companion to finish applying the update.';renderStatus();}},12000);
  }catch{manualRestart=false;message='Update download failed. Your current offline version is still usable. Try again.';}
  finally{if(!manualRestart){operation='';renderStatus();}}
 }
 badge.onclick=async()=>{
  if(operation)return;
  // Persistence remains an opt-in request from the existing offline control.
  try{void navigator.storage?.persist?.().catch(()=>{});}catch{}
  if(available()){await startUpdate();return;}
  operation='Checking for updates…';message='';renderStatus();
  try{await register();const checked=await checkLatest(true);await verify(!offlineReady&&navigator.onLine);
   if(!available())message=!navigator.onLine?'Offline. Connect to check for updates.':checked?'You are up to date.':'Could not check for updates. Try again later.';
  }finally{operation='';renderStatus();}
 };
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  const next=navigator.serviceWorker.controller,hadController=!!previousController;previousController=next;
  if(next&&(manualRestart||hadController)){manualRestart=false;location.reload();return;}
  void verify();renderStatus();
 });
 const backgroundCheck=()=>{if(!operation&&document.visibilityState!=='hidden')void checkLatest();};
 window.addEventListener('online',()=>{if(!offlineReady)void register();if(!operation)void checkLatest(true);});
 window.addEventListener('focus',backgroundCheck);document.addEventListener('visibilitychange',backgroundCheck);setInterval(backgroundCheck,UPDATE_INTERVAL);
 const launch=async()=>{await register();await checkLatest(true);};
 if(document.readyState==='complete')void launch();else window.addEventListener('load',launch,{once:true});
 renderStatus();
}
})();
