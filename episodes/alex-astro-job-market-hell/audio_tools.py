"""PCM tools for the Junior Town opening and the full episode."""
import json
import re
import subprocess
import wave

import numpy as np

sr = 48000


def save(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


def audio_filter(data, expr):
    raw = subprocess.check_output([
        "ffmpeg", "-hide_banner", "-v", "error", "-f", "f32le", "-ar", str(sr),
        "-ac", "1", "-i", "-", "-af", expr, "-ar", str(sr), "-ac", "1", "-f", "f32le", "-",
    ], input=data.astype("<f4").tobytes())
    return np.frombuffer(raw, "<f4").copy()


def read(path):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-ar", str(sr), "-ac", "1", "-f", "f32le", "-",
    ])
    return np.frombuffer(raw, "<f4").copy()


def wav(path, data):
    with wave.open(str(path), "wb") as out:
        out.setparams((1, 2, sr, 0, "NONE", "not compressed"))
        out.writeframes(np.round(np.clip(data, -.99996, .99996) * 32767).astype("<i2").tobytes())


def rms(x):
    return float(np.sqrt(np.mean(x * x)))


def active_rms(x):
    size = sr // 100
    windows = x[:len(x) // size * size].reshape(-1, size)
    levels = np.sqrt(np.mean(windows ** 2, axis=1))
    return rms(windows[levels > levels.max() * .065])


def meter(x):
    log = subprocess.run([
        "ffmpeg", "-nostats", "-hide_banner", "-f", "f32le", "-ar", str(sr),
        "-ac", "1", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-",
    ], input=x.astype("<f4").tobytes(), capture_output=True, check=True).stderr.decode().rsplit("Summary:", 1)[1]
    return tuple(float(re.search(k, log)[1]) for k in (r"I:\s*([-\d.]+) LUFS", r"Peak:\s*([-\d.]+) dBFS"))
