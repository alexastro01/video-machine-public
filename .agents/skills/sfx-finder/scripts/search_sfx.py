"""Search the indexed SFX library by text description or reference audio clip.

Usage:
    python search_sfx.py --text "soft cartoon pop" --top 8
    python search_sfx.py --ref path/to/clip.wav --top 8

Add --tag pop or --tag whoosh to rank clips from that part of the local catalog.
Prints ranked matches as JSON (name, path, cosine similarity).
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np

import config
import clap_utils


def catalog_hashes_for_tag(tag):
    catalog_file = config.SKILL_ROOT.parents[2] / "channel/references/fasteditor-cinematic-sfx.json"
    catalog = json.loads(catalog_file.read_text(encoding="utf-8"))
    root = Path(catalog["libraryRoot"])
    return {
        str(root / sound["file"]): sound["sha256"]
        for sound in catalog["sounds"]
        if tag in sound["searchTags"]
    }


def main():
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--text", help="Text description of the sound")
    group.add_argument("--ref", help="Path to a reference audio clip")
    parser.add_argument("--top", type=int, default=8, help="Number of results")
    parser.add_argument(
        "--tag", type=str.casefold,
        help="Limit candidates to a cinematic pack tag, such as pop or whoosh",
    )
    args = parser.parse_args()
    if args.top < 1:
        parser.error("--top must be at least 1")

    if not config.INDEX_PATH.exists():
        print("No index found. Run: python index_sfx.py", file=sys.stderr)
        sys.exit(1)

    embeddings = np.load(config.INDEX_PATH)["embeddings"]
    manifest = json.loads(config.MANIFEST_PATH.read_text(encoding="utf-8"))["files"]
    candidates = np.arange(len(manifest))
    if args.tag:
        try:
            hashes = catalog_hashes_for_tag(args.tag)
        except OSError as error:
            parser.error(f"Cannot open the cinematic pack map: {error}")
        # Retain one indexed path per recording even when an alias has a different tag.
        unique = {}
        for index, item in enumerate(manifest):
            digest = hashes.get(item["path"])
            if digest is not None:
                unique.setdefault(digest, index)
        if not unique:
            parser.error(f"No indexed files match the catalog tag {args.tag!r}")
        candidates = np.array(list(unique.values()))

    if args.text:
        query = clap_utils.embed_text(args.text)
        query_desc = {"type": "text", "query": args.text}
    else:
        wave = clap_utils.load_audio(args.ref)
        query = clap_utils.embed_audio_batch([wave])[0]
        query_desc = {"type": "audio", "query": args.ref}

    if args.tag:
        query_desc["tag"] = args.tag
    scores = embeddings @ query  # both L2-normalized -> cosine similarity
    order = candidates[np.argsort(-scores[candidates])[: args.top]]

    results = [
        {
            "rank": i + 1,
            "name": manifest[idx]["name"],
            "path": manifest[idx]["path"],
            "score": round(float(scores[idx]), 4),
        }
        for i, idx in enumerate(order)
    ]
    print(json.dumps({"query": query_desc, "results": results}, indent=2))


if __name__ == "__main__":
    main()
