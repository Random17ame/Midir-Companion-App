/* Disposable local parser worker; portable launch retains canonical synchronous fallback. */
window.MIDIR_IMPORT_WORKER=(()=>{'use strict';
 const src=document.currentScript?.src,release='0.4.1a';
 function available(){return typeof Worker==='function'&&!!src&&/^https?:/.test(src)&&/^https?:/.test(location.protocol);}
 function parse(source,filename,timeout=120000){return new Promise((resolve,reject)=>{let worker,timer,done=false;const finish=(err,result)=>{if(done)return;done=true;clearTimeout(timer);worker?.terminate();err?reject(err):resolve(result);};try{
 if(!available())throw Error('Import worker unavailable');worker=new Worker(new URL('import-worker.js',src));
 worker.onmessage=({data:m})=>{if(m?.protocol!==1||m.release!==release)return finish(Error('Import worker protocol mismatch'));if(m.invalid){const e=Error(m.error||'Invalid recording');e.recordingInvalid=true;return finish(e);}if(!m.record)return finish(Error(m.error||'Invalid import worker response'));finish(null,m.record);};
 worker.onerror=()=>finish(Error('Import worker failed'));worker.onmessageerror=()=>finish(Error('Import worker response could not be cloned'));timer=setTimeout(()=>finish(Error('Import worker timed out')),timeout);worker.postMessage({protocol:1,release,source,filename});
 }catch(e){finish(e);}});}
 return {available,parse};
})();
