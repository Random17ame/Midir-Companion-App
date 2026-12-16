/* Public Weekly Quests gateway. Service binding only; never proxy arbitrary paths. */
const routes=new Map([
  ['/api/events/v1/current',['GET','/v1/current']],
  ['/api/events/v1/status',['GET','/v1/status']],
  ['/api/events/v1/participation',['GET','/v1/participation']],
  ['/api/events/v1/claims',['POST','/v1/claims']]
]);
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...headers,...extra}});
const error=(status,message='Weekly quests unavailable',extra)=>json({error:message},status,extra);
async function bounded(body,limit){
  if(!body)return '';
  const reader=body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,text='';
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw new RangeError('Body too large');}text+=decoder.decode(value,{stream:true});}return text+decoder.decode();}finally{reader.releaseLock();}
}
export async function onRequest({request,env}){
  const url=new URL(request.url),route=routes.get(url.pathname);
  if(!route)return error(404,'Not found');
  const [method,path]=route;
  if(request.method!==method)return error(405,'Method not allowed',{Allow:method});
  // No cross-origin browser access. This is not authentication for honor-system claims.
  const origin=request.headers.get('Origin');
  if((origin!==null&&origin!==url.origin)||(method==='POST'&&origin!==url.origin))return error(403,'Origin not allowed');
  const params=[...url.searchParams];
  if(path==='/v1/participation'){
    if(params.length!==1||params[0][0]!=='username'||!params[0][1]||params[0][1].length>160)return error(400,'Invalid query');
  }else if(params.length||url.search)return error(400,'Invalid query');
  if(!env.EVENTS_API?.fetch)return error(503);
  // Synthetic URL, resolved exclusively by the service binding. No public hostname or network fallback.
  const upstream=new URL(path,'https://events.internal');
  if(params.length)upstream.searchParams.set('username',params[0][1]);
  const outgoing=new Headers({Accept:'application/json'});
  let body;
  if(method==='POST'){
    if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return error(415,'Expected JSON');
    if(Number(request.headers.get('Content-Length'))>2048)return error(413,'Request too large');
    try{body=await bounded(request.body,2048);const data=JSON.parse(body);if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).some(k=>!['eventId','username','firstTry'].includes(k))||typeof data.username!=='string'||typeof data.eventId!=='string'||(data.firstTry!==undefined&&typeof data.firstTry!=='boolean'))return error(400,'Invalid claim');}catch(e){return error(e instanceof RangeError?413:400,'Invalid claim');}
    outgoing.set('Content-Type','application/json');
    outgoing.set('Origin',url.origin);
  }
  // Never forward credentials, cookies, arbitrary client headers or upstream redirect locations.
  try{
    const response=await env.EVENTS_API.fetch(new Request(upstream,{method,headers:outgoing,body,redirect:'manual'}));
    if(!response.ok){const code=response.status;return error([400,403,404,409,413,415,429,503].includes(code)?code:502);}
    if(!response.headers.get('Content-Type')?.toLowerCase().includes('application/json'))return error(502);
    const data=JSON.parse(await bounded(response.body,131072));
    if(!data||typeof data!=='object'||Array.isArray(data))return error(502);
    if(path==='/v1/status'){
      if(data.api_version!==1||!Number.isSafeInteger(data.mission_count)||typeof data.claims_enabled!=='boolean')return error(502);
      return json({api_version:1,mission_count:data.mission_count,claims_enabled:data.claims_enabled,first_try_enabled:data.claims_enabled&&data.first_try_enabled===true});
    }
    return json(data);
  }catch{return error(502);}
}
