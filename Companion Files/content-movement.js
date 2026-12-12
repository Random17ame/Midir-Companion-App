/* Shared content-simulation movement: world coordinates, simulation seconds. */
(function(g){'use strict';
const ANCHOR=Object.freeze({skillId:27009,baseMeters:13,masterMeters:2,masterMultiplier:1.2,maxMeters:15.4,travelSeconds:.6});
function create(){return {loaded:false,flight:null,used:0};}
function active(s,now){return !!s?.flight&&now>=s.flight.start&&now<s.flight.end;}
function toggle(s,now){if(active(s,now))return false;s.loaded=!s.loaded;return s.loaded;}
function landing(from,to,unitsPerMeter,limit){if(!Number.isFinite(unitsPerMeter)||unitsPerMeter<=0||![from?.x,from?.y,to?.x,to?.y].every(Number.isFinite))return null;const max=ANCHOR.maxMeters*unitsPerMeter,dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy),ratio=d>max?max/d:1;return limit({x:from.x+dx*ratio,y:from.y+dy*ratio});}
function begin(s,from,to,now,unitsPerMeter,limit){if(!s.loaded||active(s,now))return false;const dest=landing(from,to,unitsPerMeter,limit);if(!dest||Math.hypot(dest.x-from.x,dest.y-from.y)<.01)return false;s.flight={from:{x:from.x,y:from.y},to:dest,start:now,end:now+ANCHOR.travelSeconds};s.loaded=false;s.used++;return true;}
// Returns true on the landing step too, preventing a second movement on that tick.
function advance(s,p,now){const f=s?.flight;if(!f)return false;const u=Math.max(0,Math.min(1,(now-f.start)/ANCHOR.travelSeconds));p.x=f.from.x+(f.to.x-f.from.x)*u;p.y=f.from.y+(f.to.y-f.from.y)*u;if(now>=f.end){p.x=f.to.x;p.y=f.to.y;s.flight=null;}return true;}
function marchSpeed(base,percent){return base*(1+Math.max(0,Number(percent)||0)/100);}
// Fixed-step catch-up for practice views. Bound exceptional stalls, never scale attack steps.
function frameDelta(ms){return Math.min(.5,Math.max(0,Number(ms)||0)/1000);}
g.MIDIR_CONTENT_MOVEMENT=Object.freeze({frameDelta,ANCHOR,create,active,toggle,landing,begin,advance,marchSpeed});
})(typeof window==='undefined'?globalThis:window);
