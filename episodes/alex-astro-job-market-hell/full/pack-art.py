"""Pack the centered maps and keyed motion cels from the original OpenAI Images API files."""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

here = Path(__file__).resolve().parent
root = here.parents[2]
name = here.parent.name
source = root / "output/imagegen" / name / "full"
target = root / "public/episodes" / name / "full/art"
target.mkdir(exist_ok=True, parents=True)
width, height = 270, 480
palettes = {"gate-centered":107,"castle":125,"tavern":149,"dungeon":96,"ghost-town":123,"tower":147,"forge":125}
for key, level in palettes.items():
    image = Image.open(source / (key + ".png")).convert("RGB").resize((width,height),Image.Resampling.BOX)
    rgb = np.asarray(image).astype(float)
    luma = rgb @ [.2126,.7152,.0722]
    curve = 255 * (rgb/255) ** .82
    current = 255 * (np.percentile(luma,91)/255) ** .82
    grade = np.clip(.95 * level / current, .87, 1.68)
    image = Image.fromarray(np.clip(curve * grade,0,255).astype("uint8"))
    image.quantize(colors=64, dither=Image.Dither.NONE).save(target / (key + ".png"))

sheets = {
    "props-village":(3,2,[("bridge",92),("banner",65),("roller",24),("posting",67),("signpost",70),("cover",35)]),
    "props-forge":(3,2,[("anvil",74),("copper",36),("azure",36),("hammer",47),("sword",128),("sparks",70)]),
    "acting":(3,2,[("alex-tug",100),("alex-disbelief",100),("alex-release",100),("alex-sword",123),("opus-point",100),("opus-letter",100)]),
    "doors":(2,2,[("door-blue",86),("door-wood",86),("door-iron",86),("door-skull",86)]),
    "pigeon":(3,1,[("wing-up",38),("wing-level",38),("wing-down",38)]),
}
for sheet, (cols,rows,cells) in sheets.items():
    im = Image.open(source / (sheet + ".png")).convert("RGB")
    atlas = np.asarray(im).astype("int16")
    ar,ag,ab = atlas.transpose(2,0,1)
    green = (ag>84) & (ag>ar*1.25) & (ag>ab*1.18)
    labeled,count = ndimage.label(~green,structure=np.ones((3,3)))
    for n,(key,high) in enumerate(cells):
        x,y = n % cols, n // cols
        x0,x1 = round(x*im.width/cols),round((x+1)*im.width/cols)
        y0,y1 = round(y*im.height/rows),round((y+1)*im.height/rows)
        candidates = labeled[y0:y1,x0:x1]
        areas = np.bincount(candidates.ravel(),minlength=count+1)
        areas[0] = 0
        if key == "sparks":
            alpha = (areas > 40)[labeled]
        else:
            alpha = labeled == areas.argmax()
        sy,sx = np.nonzero(alpha)
        box = np.s_[sy.min():sy.max()+1,sx.min():sx.max()+1]
        rgb,alpha = atlas[box].copy(),alpha[box]
        r,g,b = rgb.transpose(2,0,1)
        spill = (g>r+10) & (g>b+9)
        rgb[:,:,1]=np.where(spill,np.minimum(g,np.maximum(r,b)),g)
        rgba = Image.fromarray(rgb.astype("uint8")).convert("RGBA")
        rgba.putalpha(Image.fromarray(alpha.astype("uint8")*255))
        rgba = rgba.crop(rgba.getbbox())
        if sheet == "pigeon":
            # Equal bird-body scale across wing angles. Each source atlas cell has the same scale.
            size = (round(rgba.width * .15),round(rgba.height * .15))
        else:
            size = (round(rgba.width * high / rgba.height), high)
        sprite = rgba.resize(size,Image.Resampling.BOX)
        mask = sprite.getchannel("A").point(lambda v: 255 if v>=130 else 0)
        sprite = sprite.convert("RGB").quantize(colors=52,dither=Image.Dither.NONE).convert("RGBA")
        sprite.putalpha(mask)
        sprite.save(target / (key + ".png"))
inventory = {"provider":"OpenAI Images API","model":"gpt-image-2","size":[width,height],
             "maps":list(palettes),"masters":[{"file":str(p.relative_to(root)),"sha256":hashlib.sha256(p.read_bytes()).hexdigest(),
             "prompt":"art-direction/"+p.stem+".txt"} for p in sorted(source.glob("*.png"))],
             "layers":{p.stem:list(Image.open(p).size) for p in sorted(target.glob("*.png"))}}
(here / "art.json").write_text(json.dumps(inventory,indent=2)+"\n")

