#!/usr/bin/env python3
"""Pack reviewed Verdant Reliquary source boards to the standard zone atlas.
Use --bloom for the revised flowering actor boards.
Pass source boards in order: melee/ranged, guard/support, Colossus, Regent, rooms.
ImageMagick performs crop, alpha cleanup, resampling and assembly.
"""
from pathlib import Path
import json,sys,tempfile,subprocess
from PIL import Image
import numpy as np
from build_bastion_atlas import TARGET, coordinates, crop_rect, magick
ROOT=Path(__file__).resolve().parents[1]
ACTORS=['rootbound-thrall','sporecaster','bramble-bulwark','vinethread-hexer','thornward-colossus','hollow-regent']
CUTS=[
 [[0,256,512,768,1024,1280,1536],[0,256,550,757,1017,1317,1536],[0,256,506,765,1012,1279,1536]],
 [[0,256,512,768,1024,1280,1536],[0,256,553,772,1010,1311,1536],[0,244,512,776,1000,1260,1536]],
 [[0,324,648,971,1295,1619],[0,324,648,995,1305,1619],[0,341,643,927,1263,1619]],
 [[0,324,648,971,1291,1619],[0,324,648,971,1293,1619],[0,324,648,955,1295,1619]]]
BLOOM_RECTS=[[[(30, 13, 189, 278), (302, 14, 181, 278), (566, 12, 183, 277), (813, 9, 178, 282), (1068, 13, 194, 278), (1321, 15, 205, 274)], [(34, 343, 202, 294), (257, 402, 293, 235), (562, 391, 159, 246), (753, 336, 236, 300), (1016, 426, 306, 210), (1316, 393, 202, 244)], [(28, 726, 217, 256), (268, 807, 210, 190), (506, 879, 262, 110), (761, 701, 223, 279), (1011, 808, 259, 173), (1282, 884, 248, 102)]], [[(34, 24, 225, 269), (295, 45, 211, 255), (545, 32, 221, 268), (800, 11, 184, 286), (1035, 18, 185, 280), (1285, 18, 230, 275)], [(16, 365, 240, 257), (266, 373, 290, 249), (562, 383, 214, 242), (794, 352, 203, 273), (1008, 365, 305, 256), (1316, 363, 189, 263)], [(11, 707, 237, 237), (243, 751, 264, 199), (513, 834, 268, 121), (775, 696, 219, 256), (997, 786, 241, 165), (1253, 861, 275, 97)]], [[(13, 22, 311, 295), (337, 24, 312, 293), (664, 27, 302, 290), (1010, 3, 284, 317), (1332, 57, 283, 264)], [(29, 348, 289, 278), (330, 349, 272, 277), (668, 349, 329, 278), (999, 358, 311, 269), (1312, 354, 298, 272)], [(7, 670, 333, 268), (352, 665, 288, 271), (643, 679, 288, 251), (926, 715, 341, 223), (1265, 787, 350, 151)]], [[(14, 9, 244, 288), (329, 12, 264, 282), (666, 11, 244, 285), (999, 8, 249, 288), (1285, 39, 328, 257)], [(9, 332, 272, 284), (327, 343, 270, 273), (637, 337, 281, 279), (975, 345, 274, 272), (1283, 331, 331, 286)], [(9, 656, 314, 275), (351, 661, 261, 272), (652, 667, 256, 263), (941, 731, 325, 206), (1290, 821, 324, 115)]]]
def assemble(paths,bloom=False):
 z={'rooms':TARGET,'actors':{},'file':'assets/bastion/verdant-atlas.webp'}
 with tempfile.TemporaryDirectory() as t:
  tmp=Path(t);place=[]
  def crop(src,rect,dst,size):magick(src,'-crop',crop_rect(rect),'+repage','-resize',f'{size[0]}x{size[1]}!','-strip',dst)
  cols=[0,418,837,1254]; rows=[0,393,785,1254]
  tiles=[(cols[i%3]+3,rows[i//3]+3,cols[i%3+1]-cols[i%3]-6,rows[i//3+1]-rows[i//3]-6) for i in range(9)]
  tiles[-1]=(840,895,411,205)
  for i,(kind,target) in enumerate((k,r) for k,rs in TARGET.items() for r in rs):
   dst=tmp/f'room{i}.png';crop(paths[4],tiles[i],dst,target[2:]);place.append((dst,target[:2]))
  boards=[]
  for i,src in enumerate(paths[:4]):
   out=tmp/f'clean{i}.png'
   if i==0 and not bloom:magick(src,'-alpha','off','-fuzz','14%','-transparent','white','-strip',out)
   else:magick(src,'-channel','A','-fx','u<0.59?0:u','+channel','-strip',out)
   boards.append(out)
  index=0
  for n,slug in enumerate(ACTORS):
   board=n//2 if n<4 else n-2;off=3*(n%2) if n<4 else 0;cols_count=3 if n<4 else 5
   src=boards[board];alpha=np.array(Image.open(src).getchannel('A'));height,width=alpha.shape
   rects=[];bounds=[]
   for row in range(3):
    y0,y1=round(height*row/3),round(height*(row+1)/3)
    for col in range(off,off+cols_count):
     if bloom:
      x,y,w,h=BLOOM_RECTS[board][row][col];x0=max(0,x-2);y0=max(0,y-2);x1=min(width,x+w+2);y1=min(height,y+h+2)
      iso=tmp/f'actor{n}-{row}-{col}.png'
      # Isolate one frame, discarding small detached slivers from adjacent poses.
      magick(src,'-crop',crop_rect((x0,y0,x1-x0,y1-y0)),'+repage','(','+clone','-alpha','extract','-threshold','0','-define','connected-components:area-threshold=600','-define','connected-components:mean-color=true','-connected-components','4','-threshold','50%',')','-compose','CopyOpacity','-composite','-strip',iso)
      a=np.array(Image.open(iso).convert('RGBA').getchannel('A'));rect=(0,0,a.shape[1],a.shape[0]);rects.append((iso,rect));bounds.append(coordinates(rect[2],rect[3],a))
     else:
      x0,x1=CUTS[board][row][col:col+2];rect=(x0,y0,x1-x0,y1-y0)
      rects.append((src,rect));bounds.append(coordinates(rect[2],rect[3],alpha[y0:y1,x0:x1]))
   extent=max(max(ax-l,r-ax) for l,t,r,b,ax in bounds);h=max(b-t for l,t,r,b,ax in bounds);scale=min(57/extent,109/h)
   idle=bounds[0];z['actors'][slug]={'first':index,'frames':len(bounds),'idleHeight':round((idle[3]-idle[1])*scale,3)}
   for (frame_src,(x,y,_,_)),(l,t,r,b,ax) in zip(rects,bounds):
    w,h=r-l,b-t;dw,dh=max(1,round(w*scale)),max(1,round(h*scale));px,py=round(64-(ax-l)*dw/w),116-dh
    assert px>=3 and py>=3 and px+dw<=125 and py+dh<=125,(slug,index,px,py,dw,dh)
    dst=tmp/f'frame{index}.png';crop(frame_src,(x+l,y+t,w,h),dst,(dw,dh));place.append((dst,(4+index%11*128+px,1280+index//11*128+py)));index+=1
  assert index==66
  out=ROOT/'Companion Files'/z['file'];cmd=['magick','-size','2048x2048','xc:none']
  for file,(x,y) in place:cmd.extend(['(',str(file),'-set','page',f'+{x}+{y}',')'])
  cmd+=['-background','none','-layers','merge','+repage','-strip','-define','webp:alpha-quality=100','-quality','92',str(out)]
  subprocess.run(cmd,check=True)
  assert Image.open(out).size==(2048,2048)
  code=ROOT/'Companion Files/content-bastion.js';s=code.read_text();start=s.index('const BASTION_ATLAS=')+len('const BASTION_ATLAS=');end=s.index(';\n',start);m=json.loads(s[start:end]);m['zones']['verdant']=z;code.write_text(s[:start]+json.dumps(m,separators=(',',':'))+s[end:])
  print(out,z['actors'],out.stat().st_size)
if __name__=='__main__':assemble([Path(s) for s in sys.argv[1:] if s!='--bloom'], '--bloom' in sys.argv[1:])
