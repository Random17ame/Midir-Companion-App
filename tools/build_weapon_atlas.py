#!/usr/bin/env python3
"""Pack original weapon boards (A-early, B-early, A-late, B-late, final fragment).
Requires Pillow, NumPy, SciPy for offline atlas assembly; no runtime dependency.
Each reviewed board has a strict 6x4 icon layout. Alpha components are grouped
by their centroids instead of clipping weapons near source grid boundaries.
"""
from pathlib import Path
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi

ROOT=Path(__file__).resolve().parents[1]
EQUIP=['bow','staff','two-handed-sword','healing-wand','shield','lance','dual-guns','cylinder','control-bars','knuckles']
CELL=96
def cells(path):
    im=Image.open(path).convert('RGBA')
    arr=np.array(im); alpha=arr[:,:,3]; h,w=alpha.shape
    labels,n=ndi.label(alpha>32)
    sizes=np.bincount(labels.ravel())
    groups={(y,x):[] for y in range(4) for x in range(6)}
    for i,sl in enumerate(ndi.find_objects(labels),1):
        if sl is None or sizes[i]<20: continue
        yy,xx=ndi.center_of_mass(labels[sl]==i)
        y=min(3,int((yy+sl[0].start)*4/h));x=min(5,int((xx+sl[1].start)*6/w))
        groups[y,x].append(i)
    out={}
    for (y,x),ids in groups.items():
        assert ids,(str(path),y,x)
        mask=np.isin(labels,ids)
        # Maintain original alpha along the sprite edge, not source-board haze.
        mask=ndi.binary_dilation(mask,iterations=2)
        yy,xx=np.where(mask);crop=arr[yy.min():yy.max()+1,xx.min():xx.max()+1].copy()
        crop[:,:,3]*=mask[yy.min():yy.max()+1,xx.min():xx.max()+1]
        out[y,x]=Image.fromarray(crop,'RGBA')
    return out
def place(atlas,im,row,col):
    im=im.copy()
    im.thumbnail((CELL-10,CELL-10),Image.Resampling.LANCZOS)
    atlas.alpha_composite(im,(col*CELL+(CELL-im.width)//2,row*CELL+(CELL-im.height)//2))
def assemble(paths):
    a=Image.new('RGBA',(11*CELL,9*CELL))
    for i,p in enumerate(paths[:4]):
        icons=cells(p);row_start=4*(i//2);col_start=5*(i%2)
        for y in range(4):
            for x in range(5):place(a,icons[y,x],row_start+y,col_start+x)
            if i%2==0:place(a,icons[y,5],row_start+y,10)
    for i,slug in enumerate(EQUIP):
        im=Image.open(ROOT/'Companion Files/assets/equipment'/f'{slug}.png').convert('RGBA')
        place(a,im,8,i)
    im=Image.open(paths[4]).convert('RGBA');im=im.crop(im.getchannel('A').getbbox());place(a,im,8,10)
    out=ROOT/'Companion Files/assets/bastion/weapon-atlas.webp';a.save(out,'WEBP',lossless=True,method=6)
    print(out,out.stat().st_size)
    a.save('/tmp/weapon-atlas-preview.png')
if __name__=='__main__':assert len(sys.argv)==6;assemble(sys.argv[1:])
