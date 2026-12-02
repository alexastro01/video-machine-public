import json
import sys

import numpy as np

import search_sfx


def test_tag_ranks_only_matching_recordings_before_limiting(tmp_path, monkeypatch, capsys):
    names = ["tap.wav", "pop.wav", "identical-pop.wav", "other-pop.wav"]
    manifest = tmp_path / "manifest.json"
    manifest.write_text(json.dumps({"files": [{"path": name, "name": name} for name in names]}))
    index = tmp_path / "vectors.npz"
    np.savez(index, embeddings=np.array([[1.0], [0.8], [0.8], [0.5]]))

    monkeypatch.setattr(search_sfx.config, "MANIFEST_PATH", manifest)
    monkeypatch.setattr(search_sfx.config, "INDEX_PATH", index)
    monkeypatch.setattr(search_sfx.clap_utils, "embed_text", lambda text: np.ones(1))
    monkeypatch.setattr(search_sfx, "catalog_hashes_for_tag", lambda tag: {
        "pop.wav": "one", "identical-pop.wav": "one", "other-pop.wav": "two"
    })
    monkeypatch.setattr(sys, "argv", ["search_sfx.py", "--text", "pop", "--tag", "POP", "--top", "2"])

    search_sfx.main()
    response = json.loads(capsys.readouterr().out)
    assert response["query"]["tag"] == "pop"
    assert [hit["name"] for hit in response["results"]] == ["pop.wav", "other-pop.wav"]
