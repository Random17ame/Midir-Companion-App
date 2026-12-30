"""Pack a transparent 4-frame merchant sprite sheet; uniform scale, aligned feet."""
import sys
from pathlib import Path
from PIL import Image
import numpy as np

source = Image.open(sys.argv[1]).convert("RGBA")
frames = []
for i in range(4):
    cell = source.crop((round(i*source.width/4),0,round((i+1)*source.width/4),source.height))
    bounds = cell.getchannel("A").getbbox()
    assert bounds, f"Empty frame {i}"
    frame = cell.crop(bounds)
    alpha = np.asarray(frame.getchannel("A"))
    ys,xs = np.where(alpha[int(frame.height*.86):] > 64)
    anchor = float(np.median(xs))
    frames.append((frame,anchor))
scale = min(112/max(f.height for f,a in frames),
            58/max(max(a,f.width-a) for f,a in frames))
atlas = Image.new("RGBA",(512,128))
for i,(f,a) in enumerate(frames):
    f = f.resize((round(f.width*scale),round(f.height*scale)),Image.Resampling.LANCZOS)
    cell = Image.new("RGBA",(128,128))
    cell.alpha_composite(f,(round(64-a*scale),120-f.height))
    x0,y0,x1,y1 = cell.getchannel("A").getbbox()
    assert x0>=4 and y0>=4 and x1<=124 and y1<=124
    atlas.alpha_composite(cell,(i*128,0))
atlas.save(sys.argv[2],lossless=True,method=6)
