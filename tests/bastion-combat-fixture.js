// Combat unit tests explicitly place test opponents in the now-safe entrance.
module.exports=function entranceTargets(C,s,count=2){
 const r=s.f.rooms[0];s.enc[1].remaining=count;s.enc[1].spawned=0;
 for(let i=0;i<count;i++)C.spawn(s,r,i,null);
 return s.enemies.filter(e=>e.room===1);
};
