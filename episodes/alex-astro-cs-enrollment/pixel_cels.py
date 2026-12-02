"""Build tight, transparent portrait layers and two mouth positions from one painted performance."""
import numpy as np
from PIL import Image


def mouth_layers(rgb, mask, rows, cols, component, spec, portraits):
    name, cx, cy, hw, hh, slope = spec
    face = Image.fromarray(rgb[rows,cols].astype("uint8")).convert("RGBA")
    face.putalpha(Image.fromarray(np.where(mask[rows,cols]==component,255,0).astype("uint8")))
    face.save(portraits/(name+".png"),optimize=True)
    x0,x1 = int(cx-hw-8),int(cx+hw+9)
    y0,y1 = int(cy-hh*2.6-9),int(cy+hh*2.6+10)
    yy,xx = np.mgrid[y0:y1,x0:x1]
    local = yy - cy - (xx-cx)*slope
    radius = hh*np.sqrt(np.maximum(.025,1-np.minimum(1,((xx-cx)/(hw+1))**2)))
    reach = radius + 1.35*hh
    feather = np.clip((hw+5-abs(xx-cx))/6,0,1)
    for cel,ratio in [("rest",.045),("mid",.50)]:
        narrow = np.maximum(.4,radius*ratio)
        dist = abs(local)
        inside = np.minimum(dist,narrow)*radius/narrow
        outside = np.maximum(0,dist-narrow)*(reach-radius)/(reach-narrow)
        mapped = np.where(dist<reach,inside+outside,dist)
        sample = yy+(np.sign(local)*mapped-local)*feather
        lo = np.floor(sample).astype(int)
        mix = (sample-lo)[:,:,None]
        patch = rgb[lo,xx]*(1-mix) + rgb[lo+1,xx]*mix
        Image.fromarray(np.round(patch).astype("uint8")).save(portraits/f"{name}-{cel}.png",optimize=True)
    return {"width":face.width,"height":face.height,"mouth":{"x":x0-cols.start,"y":y0-rows.start,"width":x1-x0,"height":y1-y0}}
