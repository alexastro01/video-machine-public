"""Prepare the native landscape cuts from the recorded timeline and audio stems."""
from pathlib import Path
from itertools import groupby
import json
import wave

BASE = Path(__file__).resolve().parent
SLUG = BASE.name
MEDIA = BASE.parents[1] / "public" / "episodes" / SLUG


def save(name, value):
    (BASE / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


def main():
    full = (BASE / "timing-full.json").exists()
    suffix = "-full-v2" if (BASE / "timing-full-v2.json").exists() else ("-full" if full else "")
    timing = json.loads((BASE / f"timing{suffix}.json").read_text())
    fps, length, words = timing["fps"], timing["durationFrames"], timing["words"]
    duration = length / fps
    if not all(0 <= w["start"] < w["end"] <= duration for w in words):
        raise ValueError("Spoken words exceed the cut")
    cues = [(0, "applications", "Applications"), (timing["invite"], "invitation", "Interview invitation"),
            (timing["ai"], "interview", "AI interview"), (timing["swear"], "reaction", "Applicant reaction")]
    if full:
        b = timing["beats"]
        cues.extend([
            (b["nextSteps"], "next-steps", "Next steps"),
            (b["round2"], "second-interview", "Second AI interview"),
            (b["stage3"], "third-invitation", "Third interview invitation"),
            (b["humanCall"], "human-interview", "Human interviewer"),
            (b["stage4"], "coding-interview", "Coding interview"),
            *([(b["silence"], "silence", "Awkward silence")] if b["silence"] < b["decision"] else []),
            (b["decision"], "decision", "Hiring decision"),
            (b["rejection"], "rejection", "Hiring email"),
            (b["finalCaption"], "closing-caption", "Based on a real story"),
        ])
    scenes = []
    for (frame, name, label), end in zip(cues, [row[0] for row in cues[1:]] + [length]):
        if end <= frame:
            raise ValueError(f"Invalid frame range for {name}")
        anchor = next((w["text"] for w in words if frame <= round(w["start"]*fps) < end), label)
        scenes.append({"id":name,"label":label,"start":frame/fps,"duration":(end-frame)/fps,
                       "anchor":anchor,"set":"developer-ui","action":"reveal"})
    captions=[]
    for _, group in groupby(words, key=lambda w:(w["speaker"], w["group"])):
        chunk=list(group)
        start=round(chunk[0]["start"]*1000)
        end=min(round(duration*1000), round((chunk[-1]["end"]+.12)*1000))
        if captions:
            captions[-1]["endMs"]=min(captions[-1]["endMs"], start)
        captions.append({"text":" ".join(w["text"] for w in chunk),"startMs":start,
                         "endMs":end,"timestampMs":start,"confidence":None})
    with wave.open(str(MEDIA / f"music{suffix}.wav"),"wb") as mute:
        mute.setparams((1,2,48000,0,"NONE","not compressed"))
        mute.writeframes(bytes(2*round(duration*48000)))
    save("episode.json", {"version":1,"id":SLUG,"project":"alex-astro","title":"Four Interviews and a Cousin",
         "fourInterviewsCut":"full" if full else "opening",
         "fourInterviewsMix":f"mix{suffix}.wav",
         "premise":"An axolotl finally gets a callback after sending a thousand applications.",
         "renderer":"remotion","world":"four-interviews","fiction":True,"closingFade":False,
         "fps":fps,"duration":duration,"aspectRatio":"16:9","cast":["axolotl","interviewer"],
         "audio":{**{stem:f"episodes/{SLUG}/{stem}{suffix}.wav" for stem in ("narration","effects","music")},
                  "narrationOffset":0,"narrationTail":round(duration-words[-1]["end"],6)},
         "scenes":scenes})
    save("captions.json",captions)
    save("transcript-source.json", {"source":f"public/episodes/{SLUG}/narration{suffix}.wav","words":words})


if __name__ == "__main__":
    main()
