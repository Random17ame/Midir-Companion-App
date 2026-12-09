/* Dedicated local ZIP entry worker. No network, profile state, or database access. */
'use strict';
importScripts('session-bundle.js');
self.onmessage=async ({data:m})=>{const {id,op,protocol}=m||{};try{if(protocol!==1)throw Error('Unsupported ZIP worker protocol');let result,transfer;if(op==='pack'){result=await MIDIR_BUNDLE.packTextLocal(m.text);transfer=[result.body.buffer]}else if(op==='read'){result=await MIDIR_BUNDLE.readEntryLocal(m.blob,m.entry);transfer=[result.buffer]}else throw Error('Unsupported ZIP worker operation');self.postMessage({id,protocol:1,result},transfer)}catch(e){self.postMessage({id,protocol:1,error:e.message||String(e)})}};
