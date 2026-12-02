"""Pack the five OpenAI image masters into the native pixel set, acting cels and talking portraits."""
import hashlib
import json
from pathlib import Path

from pixel_cels import mouth_layers

import numpy as np
from PIL import Image
from scipy.ndimage import find_objects, label

ep = Path(__file__).resolve().parent
root = ep.parents[1]
masters = root / "output/imagegen" / ep.name
public = root / "public/episodes" / ep.name
art, portraits = public / "art", public / "portraits"
portraits.mkdir(parents=True, exist_ok=True)
art.mkdir(parents=True, exist_ok=True)
layers = {}
for name in ["empty-hall", "packed-hall"]:
    plate = Image.open(masters / (name + ".png")).convert("RGB").resize((270, 480), Image.Resampling.BOX)
    plate.quantize(colors=80, dither=Image.Dither.NONE).save(art / (name + ".png"), optimize=True)


def sprite(cell, name):
    rgb = np.array(cell.convert("RGB")).astype("int16")
    red, green, blue = rgb.transpose(2, 0, 1)
    key = (green > 90) & (green > red * 1.27) & (green > blue * 1.23)
    mask, _ = label(~key)
    count = np.bincount(mask.ravel())
    selected = int(np.argmax(count[1:])) + 1
    rows, cols = find_objects(mask)[selected-1]
    rgb[:,:,1] = np.minimum(green, np.maximum(red,blue)+10)
    rgba = Image.fromarray(rgb.astype("uint8")).convert("RGBA")
    rgba.putalpha(Image.fromarray(np.where(mask == selected,255,0).astype("uint8")))
    close = rgba.crop((cols.start, rows.start, cols.stop, rows.stop))
    size = (round(close.width * 80/close.height), 80)
    close = close.resize(size, Image.Resampling.BOX)
    alpha = close.getchannel("A").point(lambda a: 255 if a > 130 else 0)
    result = close.convert("RGB").quantize(colors=36, dither=Image.Dither.NONE).convert("RGBA")
    result.putalpha(alpha)
    result.save(art / (name+".png"), optimize=True)
    feet = np.where(np.array(alpha)[-14:] > 0)[1]
    layers[name] = {"w":size[0],"h":size[1],"anchorX":round((int(feet.min())+int(feet.max()))/2,2)}


for sheet, names in [("seated-alex", ["seated","listen","call","hope"]), ("parents", ["dad-clap","dad-up","mum-clap","mum-up"])]:
    im = Image.open(masters / (sheet+".png"))
    cw,ch = im.width//2, im.height//2
    for i,name in enumerate(names):
        x,y = (i%2)*cw,(i//2)*ch
        sprite(im.crop((x,y,x+cw,y+ch)), name)

# The three expressive portraits share one master; a raised hand crosses its nominal column.
rgb = np.array(Image.open(masters / "chat-heads.png").convert("RGB")).astype("float64")
red, green, blue = rgb.transpose(2,0,1)
key = (np.minimum(red,blue)-green>54) & (np.minimum(red,blue)>83) & (abs(red-blue)<120)
mask, _ = label(~key)
boxes = find_objects(mask)
ids = sorted(np.argsort(np.bincount(mask.ravel())[1:])[-3:]+1, key=lambda n: boxes[n-1][1].start)
heads = {}
spec = [("quiet",301.5,304.0,21.5,7.0,-.20),
        ("ceiling",804.0,254.0,21.5,17.8,-.33),
        ("flashback",1279.0,277.0,24.5,10.0,-.34)]
for component, pose in zip(ids, spec):
    rows, cols = boxes[component-1]
    heads[pose[0]] = mouth_layers(rgb, mask, rows, cols, component, pose, portraits)

def write(name,obj):
    (ep/name).write_text(json.dumps(obj,indent=2,ensure_ascii=False)+"\n")

write("portraits.json", heads)
files = sorted(masters.glob("*.png"))
write("art.json", {"provider":"OpenAI Images API","model":"gpt-image-2","nativeWorld":[270,480],"sprites":layers,
    "sources":[{"file":str(p.relative_to(root)),"prompt":"art-direction/"+p.stem+".txt",
                "sha256":hashlib.sha256(p.read_bytes()).hexdigest(),"quality":"high"} for p in files],
    "references":{"packed-hall":"empty-hall.png","seated-alex":"public/episodes/alex-astro-job-market-hell/art/alex-listen.png",
                  "chat-heads":"output/imagegen/alex-astro-job-market-hell/portrait-question.png"}})
