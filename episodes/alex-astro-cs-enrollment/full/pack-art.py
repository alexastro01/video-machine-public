"""Build the pixel sets, playing pieces and voiced portraits from the OpenAI masters."""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import find_objects, label

full = Path(__file__).resolve().parent
ep = full.parent
sys.path.insert(0, str(ep))
from pixel_cels import mouth_layers

root = ep.parents[1]
masters = root / "output/imagegen" / ep.name / "full"
public = root / "public/episodes" / ep.name
art = public / "full/art"
art.mkdir(parents=True, exist_ok=True)
heads, sprites = {}, {}
for name in ["dinner-room", "career-board", "study-room", "portal-court"]:
    source = Image.open(masters / (name + ".png")).convert("RGB")
    plate = source.resize((270, 480), Image.Resampling.BOX)
    plate.quantize(colors=92, dither=Image.Dither.NONE).save(art / (name + ".png"), optimize=True)

sheets = [
    ("dinner-family", 2, 3, ["aunt-down","aunt-turn","uncle-down","uncle-turn","cousin-down","cousin-turn"]),
    ("study-friends", 2, 3, ["friend-a","friend-a-wave","friend-b","friend-b-wave","nurse","nurse-wave"]),
    ("recruiters", 3, 2, ["hire-a","hire-b","hire-c","offer-a","offer-b","offer-c"]),
    ("alex-acting", 2, 2, ["reach","deflate","rare","win"]),
    ("printer", 1, 1, ["printer"]),
    ("opus-aside", 1, 1, ["opus-aside"]),
    ("trophy-alex", 1, 1, ["trophy-alex"]),
    ("quest-props", 2, 3, ["scroll","claw","trophy","paper","door","pincer"]),
]
for sheet, columns, rows, names in sheets:
    im = Image.open(masters / (sheet + ".png")).convert("RGB")
    cw, ch = im.width//columns, im.height//rows
    # The two model sheets have printed gutters. Crop the gutter before pulling the matte.
    border_x, border_y = (round(cw*.056),round(ch*.055)) if sheet in ("study-friends","alex-acting") else (1,1)
    for i,name in enumerate(names):
        x, y = i%columns*cw, i//columns*ch
        cell = im.crop((x+border_x,y+border_y,x+cw-border_x,y+ch-border_y))
        rgb = np.array(cell).astype("int16")
        r,g,b = rgb.transpose(2,0,1)
        key = (g>88) & (g>r*1.25) & (g>b*1.24)
        components, _ = label(~key)
        idx = np.bincount(components.ravel())[1:].argmax()+1
        row,col = find_objects(components)[idx-1]
        rgb[:,:,1] = np.minimum(g, np.maximum(r,b)+12)
        rgba = Image.fromarray(rgb.astype("uint8")).convert("RGBA")
        rgba.putalpha(Image.fromarray(np.where(components==idx,255,0).astype("uint8")))
        crop = rgba.crop((col.start,row.start,col.stop,row.stop))
        # Limit prop width as well as height to keep the long mechanical arm on the same grid.
        pixels = {"opus-aside":192, "trophy-alex":128}.get(name,96)
        scale = min(pixels/crop.height,192/crop.width)
        tile = crop.resize((max(1, round(crop.width*scale)),max(1,round(crop.height*scale))),Image.Resampling.BOX)
        alpha = tile.getchannel("A").point(lambda p: 255 if p>120 else 0)
        cel = tile.convert("RGB").quantize(colors=42,dither=Image.Dither.NONE).convert("RGBA")
        cel.putalpha(alpha)
        cel.save(art / (name+".png"),optimize=True)
        sprites[name] = {"w":tile.width,"h":tile.height}
for sheet, specs in [
    ("aunt-chat",[("aunt-chat",435,310,31,14,-.29)]),
    ("opus-chat",[("opus-secret",329,344,19,14,-.22),("opus-dry",1187,337,16,8,-.12)]),
]:
    rgb = np.array(Image.open(masters / (sheet+".png")).convert("RGB")).astype("float64")
    r,g,b = rgb.transpose(2,0,1)
    key = (np.minimum(r,b)-g>53) & (np.minimum(r,b)>80) & (abs(r-b)<120)
    mask, _ = label(~key)
    boxes = find_objects(mask)
    ids = sorted(np.argsort(np.bincount(mask.ravel())[1:])[-len(specs):]+1, key=lambda n: boxes[n-1][1].start)
    for component, spec in zip(ids,specs):
        row,col = boxes[component-1]
        heads[spec[0]] = mouth_layers(rgb,mask,row,col,component,spec,public/"portraits")
def save(filename,data):
    (full/filename).write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
save("portraits.json",heads)
save("art.json",{"provider":"OpenAI Images API","model":"gpt-image-2","nativeWorld":[270,480],"sprites":sprites,
    "references":json.loads((full/"art-direction/references.json").read_text()),
    "sources":[{"file":str(p.relative_to(root)),"prompt":"art-direction/"+p.stem+".txt","quality":"high",
    "sha256":hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted(masters.glob("*.png"))]})
