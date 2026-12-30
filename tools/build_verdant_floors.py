"""Generate the fixed Zone 3 room graph; never rewrite the first 20 floors."""
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]/'Companion Files/content-bastion.js'
titles=['The Rootbound Threshold','The Mosswater Court','The Drowned Conservatory','The Garden of Thorns','The Thornward Crucible','The Verdigris Cloister','The Amberseed Hollows','The Wildroot Labyrinth','The Crownroot Sanctuary','The Hollow Throne']
prefix=['Rootbound','Mosswater','Drowned','Thorn','Thornward','Verdigris','Amberseed','Wildroot','Crownroot','Hollow']
names=['Root gallery','Pollen chamber','Bronze garden','Irrigation channel','Seed vault','Thorn passage','Moss court','Vine shrine','Wildwood station']
styles=['occupied','front','mixed','ambush','reinforce','rear']
secret_names=['Buried seed vault','Bramble reliquary','Hidden irrigation altar','Sealed pollen sanctuary','Rootbound cache']
def floor(n):
    title=titles[n-21]; pre=prefix[n-21]; secrets=(n+1)//2; budget=n*5-secrets
    units=[1]; left=budget-2 # reserved entrance and exit
    while left:
        i=len(units); k=2 if left>=2 and (i+n)%3!=1 else 1
        units.append(k);left-=k
    units.append(1)
    # A key needs an ordinary room. Swap the unit with an ordinary chamber if necessary.
    key=min(range(2,len(units)-2),key=lambda i:(units[i]!=1,abs(i-len(units)//2)))
    assert units[key]==1
    cols=8+(n%3);pos=[]
    # Long winding cloisters: connector rooms only at the ends; reserve
    # interior columns for the concealed wing between rows.
    y=0; direction=1
    while len(pos)<len(units):
        xs=list(range(cols)) if direction==1 else list(range(cols-1,-1,-1))
        for x in xs:
            pos.append((x*215,y))
            if len(pos)==len(units):break
        if len(pos)==len(units):break
        pos.append((xs[-1]*215,y+170)); y+=340; direction=-direction
    # Rotate selected floors without changing footprint or trap behavior.
    sx=-1 if n%2 else 1; sy=-1 if n%3==0 else 1
    rooms=[];edges=[];boss=n in (25,30);last=len(units)
    def puzzle(kind,name,detail,unlocks=None,**extra):return dict(kind=kind,name=name,detail=detail,unlocks=unlocks,**extra)
    for i,(u,(x,y)) in enumerate(zip(units,pos)):
        id=i+1;name=pre+' '+names[(i+n)%len(names)];view='traverse' if i%6==3 else 'arena';style=styles[(i+n)%len(styles)];base=4+(i+n)%3; p=None
        if i==0:name=pre+' entrance';style='occupied';view='arena';base=0;p=puzzle('passage',pre+' root release','Unseal the rootbound gate.','1-2')
        if i==key:name=pre+' seed cabinet';view='arena';p=puzzle('key',pre+' seed key','Recover the key from the living cabinet.',f'{id}-{id+1}')
        if id==last:
            name='Thornward Colossus' if n==25 else 'The Hollow Regent' if n==30 else pre+' descent';view='arena';style='occupied';base=1 if boss else 4;p=puzzle('passage',pre+' descent seal','Align the three seal segments to open the descent.','exit')
        r=dict(id=id,name=name,x=x*sx,y=y*sy,w=164 if u==2 else 120,h=134 if u==2 else 96,branch=False,style=style,view=view,boss=bool(boss and id==last),enemies=base,puzzle=p)
        if u==2:
            r.update(roomUnits=2,baseEnemies=base)
            if view=='traverse':r['trapCount']=2
            else:r['enemies']=base*2
        rooms.append(r)
        if i:
            prev=rooms[-2];kind=prev['puzzle']['kind'] if prev['puzzle'] else 'combat'
            e=dict(a=id-1,b=id,kind=kind,condition='Clear the room to release the gate' if kind=='combat' else 'Solve '+prev['puzzle']['name'])
            if kind!='combat':e['puzzle']=id-1
            edges.append(e)
    candidates=[i for i,(x,y) in enumerate(pos) if i not in (0,key,last-1) and y%340==0 and 0<x<(cols-1)*215]
    assert len(candidates)>=secrets
    for j in range(secrets):
        i=candidates[(j*len(candidates))//secrets];a=rooms[i];id=last+1+j;name=pre+' · '+secret_names[j%len(secret_names)]
        rooms.append(dict(id=id,name=name,x=a['x'],y=a['y']+145*sy,w=120,h=96,branch=True,style=styles[(j+n)%len(styles)],view='arena',boss=False,enemies=3+(j+n)%3,puzzle=puzzle('secret',name,'An Arcana mechanism guards a hidden relic.',relay=j)))
        edges.append(dict(a=a['id'],b=id,kind='combat',condition='Clear the room to reveal the concealed doorway'))
    assert sum(r.get('roomUnits',1) for r in rooms)==5*n
    return dict(floor=n,title=title,zone=3,rooms=rooms,edges=edges,roster='Rootbound Thralls / Sporecasters / Bramble Bulwarks / Vinethread Hexers',ai='Rootbound ambushes, broad spore shots, thorn charges and vine pulls.',exit=last,boss=last if boss else None)
s=P.read_text();start=s.index('const FLOORS=')+len('const FLOORS=');end=s.index(';\n',start)
floors=json.loads(s[start:end])[:20]+[floor(n) for n in range(21,31)]
P.write_text(s[:start]+json.dumps(floors,ensure_ascii=False,separators=(',',':'))+s[end:])
