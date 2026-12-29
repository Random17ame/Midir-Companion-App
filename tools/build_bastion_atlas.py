#!/usr/bin/env python3
"""Pack approved Bastion source art into fixed 2048px zone atlases.
Usage: python3 tools/build_bastion_atlas.py ENEMY_ZIP ROOM_ZIP (requires ImageMagick, Pillow and numpy).
Pillow/numpy inspect alpha bounds; ImageMagick performs deterministic cropping, resampling and assembly.
"""
from pathlib import Path
import argparse, io, json, math, subprocess, tempfile, zipfile
from PIL import Image
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'Companion Files/assets/bastion'
SIZE=2048
# Crop bounds are reviewed against the generated concept boards (x,y,w,h).
ROOMS={
 'iron':{
  'small':[(40,32,548,550),(667,32,548,550),(40,660,548,550),(667,660,548,550)],
  'double':[(32,52,894,711),(997,52,892,711)],
  'boss':[(39,45,812,783),(924,45,814,783)],
  'hall':[(22,49,1024,251)]},
 'archive':{
  'small':[(49,35,568,510),(678,35,566,510),(49,614,568,548),(678,614,566,548)],
  'double':[(35,49,884,713),(999,49,878,713)],
  'boss':[(21,63,785,805),(846,63,785,805)],
  'hall':[(22,420,1024,253)]}}
ROLES={'iron':['ironbound-infantry','bastion-arbalest','bulwark-guard','chainkeeper','bastion-sentinel','iron-castellan'],
       'archive':['inkbound-scribe','astral-archivist','shard-guardian','ink-wraith','index-warden','glass-archivist']}
TARGET={'small':[(4+i*388,4,380,320) for i in range(4)],
        'double':[(4+i*520,336,512,416) for i in range(2)],
        'boss':[(4+i*584,768,576,504) for i in range(2)],
        'hall':[(1560,8,480,118)]}

def magick(*args):
 subprocess.run(['magick',*map(str,args)],check=True,stdout=subprocess.DEVNULL)

def source(archive, name, temp):
 p=temp/Path(name).name
 p.write_bytes(archive.read(name))
 return p

def crop_rect(rect):
 x,y,w,h=rect
 return f'{w}x{h}+{x}+{y}'

def crop_tile(src,rect,dest,target):
 x,y,w,h=target
 magick(src,'-crop',crop_rect(rect),'+repage','-resize',f'{w}x{h}!','-strip',dest)

def coordinates(w,h,alpha):
 ys,xs=np.where(alpha>=16)
 if not len(xs): raise ValueError('Empty frame')
 l,t,r,b=max(0,int(xs.min())-1),max(0,int(ys.min())-1),min(w,int(xs.max())+2),min(h,int(ys.max())+2)
 # Use the main lower body to anchor foot placement, limiting the influence of long weapons.
 a=alpha[t:b,l:r]; low=a[int(a.shape[0]*.64):int(a.shape[0]*.94)]
 _,lx=np.where(low>=128)
 center=(r-l)*.5
 ax=float(np.median(lx)) if len(lx) else center
 ax=l+min(center+(r-l)*.14,max(center-(r-l)*.14,ax))
 return l,t,r,b,ax

def main():
 p=argparse.ArgumentParser();p.add_argument('enemy_zip',type=Path);p.add_argument('room_zip',type=Path);args=p.parse_args()
 OUT.mkdir(parents=True,exist_ok=True)
 manifest={'schema':1,'size':SIZE,'cell':128,'anchor':[64,116],'zones':{}}
 with tempfile.TemporaryDirectory() as scratch,zipfile.ZipFile(args.enemy_zip) as ez,zipfile.ZipFile(args.room_zip) as rz:
  tmp=Path(scratch)
  em=json.loads(ez.read('atlas-manifest.json')); rm=json.loads(rz.read('room-design-manifest.json'))
  es={Path(e['file']).stem:e for e in em['sheets']};rs={Path(r['file']).stem:r for r in rm['sheets']}
  for zone,roles in ROLES.items():
   placements=[]; z={'rooms':TARGET,'actors':{}}
   for kind,crops in ROOMS[zone].items():
    key='hallway-tiles' if kind=='hall' else f'{zone}-{kind}'
    src=source(rz,rs[key]['file'],tmp)
    for i,(rect,target) in enumerate(zip(crops,TARGET[kind])):
     dst=tmp/f'{zone}-{kind}-{i}.png'; crop_tile(src,rect,dst,target); placements.append((dst,target[:2]))
   index=0
   for slug in roles:
    spec=es[slug];src=source(ez,spec['file'],tmp)
    alpha=np.array(Image.open(src).getchannel('A'))
    bounds=[]
    for f in spec['frames']:
     x,y,w,h=f['source_rect_xywh'];bounds.append(coordinates(w,h,alpha[y:y+h,x:x+w]))
    # All frames of one enemy share an identical world scale and a consistent ground anchor.
    extent=max(max(ax-l,r-ax) for l,t,r,b,ax in bounds)
    height=max(b-t for l,t,r,b,ax in bounds)
    scale=min(57/extent,109/height)
    idle=bounds[0];z['actors'][slug]={'first':index,'frames':len(bounds),'idleHeight':round((idle[3]-idle[1])*scale,3)}
    for f,(l,t,r,b,ax) in zip(spec['frames'],bounds):
     x,y,_,_=f['source_rect_xywh'];w,h=r-l,b-t
     dw,dh=max(1,round(w*scale)),max(1,round(h*scale))
     px,py=round(64-(ax-l)*dw/w),116-dh
     assert px>=3 and py>=3 and px+dw<=125 and py+dh<=125,(slug,f['index'],px,py,dw,dh)
     dst=tmp/f'{zone}-frame-{index}.png'
     # Discard only very faint alpha speckle; keep the real soft sprite edges.
     magick(src,'-crop',crop_rect((x+l,y+t,w,h)),'+repage','-channel','A','-fx','u<0.06?0:u','+channel','-resize',f'{dw}x{dh}!','-strip',dst)
     placements.append((dst,(4+(index%11)*128+px,1280+(index//11)*128+py)))
     index+=1
   assert index==66
   z['file']=f'assets/bastion/{zone}-citadel-atlas.webp' if zone=='iron' else 'assets/bastion/archive-atlas.webp'
   target=ROOT/'Companion Files'/z['file']
   cmd=['magick','-size',f'{SIZE}x{SIZE}','xc:none']
   for file,(x,y) in placements:cmd.extend(['(',str(file),'-set','page',f'+{x}+{y}',')'])
   cmd+=['-background','none','-layers','merge','+repage','-strip','-define','webp:alpha-quality=100','-quality','92',str(target)]
   subprocess.run(cmd,check=True)
   assert Image.open(target).size==(SIZE,SIZE)
   manifest['zones'][zone]=z
   print(zone,target.stat().st_size,flush=True)
 # Embed manifest in the lazy-loaded dungeon module to work in local-file/offline mode.
 code=ROOT/'Companion Files/content-bastion.js'
 start='/* BASTION_ATLAS_BEGIN */';end='/* BASTION_ATLAS_END */'
 content=code.read_text()
 block=start+'\nconst BASTION_ATLAS='+json.dumps(manifest,separators=(',',':'))+';\n'+end
 if start in content:content=content[:content.index(start)]+block+content[content.index(end)+len(end):]
 else:content=content.replace('const roomCount=',block+'\nconst roomCount=',1)
 code.write_text(content)
if __name__=='__main__':main()
