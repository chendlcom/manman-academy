"""Idempotently download hanzi-writer + stroke JSONs and generate all MP3 audio assets."""
from __future__ import annotations

import concurrent.futures
import json
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
STATIC_DIR = REPO_ROOT / "frontend" / "assets"
VENDOR_DIR = STATIC_DIR / "vendor"
HANZI_DATA_DIR = VENDOR_DIR / "hanzi-data"
AUDIO_DIR = STATIC_DIR / "audio"
MANIFEST_PATH = AUDIO_DIR / "manifest.json"
BACKEND_MANIFEST_PATH = REPO_ROOT / "backend" / "src" / "data" / "audio-manifest.json"

CURRICULUM_JSON = REPO_ROOT / "backend" / "src" / "data" / "curriculum.json"
GRADE1_HANZI_JSON = REPO_ROOT / "backend" / "src" / "data" / "grade1-hanzi.json"


def _load_audio_specs() -> list[dict[str, str]]:
    data = json.loads(CURRICULUM_JSON.read_text(encoding="utf-8"))
    specs = list(data.get("ALL_AUDIO_SPECS") or [])
    seen_keys = {str(s.get("key") or "") for s in specs}
    if GRADE1_HANZI_JSON.is_file():
        for item in json.loads(GRADE1_HANZI_JSON.read_text(encoding="utf-8")):
            key = str(item.get("read_audio_key") or "").strip()
            text = str(item.get("read_tts_text") or "").strip()
            if key and text and key not in seen_keys:
                specs.append({"key": key, "lang": "zh", "text": text})
                seen_keys.add(key)
    return specs


def _load_hanzi_chars() -> list[str]:
    chars: list[str] = []
    seen: set[str] = set()
    data = json.loads(CURRICULUM_JSON.read_text(encoding="utf-8"))
    for h in data.get("HANZI_ITEMS") or []:
        ch = str(h.get("char") or "").strip()
        if ch and ch not in seen:
            chars.append(ch)
            seen.add(ch)
    if GRADE1_HANZI_JSON.is_file():
        for h in json.loads(GRADE1_HANZI_JSON.read_text(encoding="utf-8")):
            ch = str(h.get("char") or "").strip()
            if ch and ch not in seen:
                chars.append(ch)
                seen.add(ch)
    return chars

HANZI_WRITER_URL = "https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js"
HANZI_DATA_URL = "https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/{encoded}.json"
MIN_MP3_BYTES = 1500
EDGE_VOICES = {"zh": "zh-CN-XiaoxiaoNeural", "en": "en-GB-LibbyNeural"}
SAY_VOICES = {"zh": "Tingting", "en": "Samantha"}


def _download_file(url: str, dest: Path, min_bytes: int = 100, retries: int = 3) -> bool:
    if dest.is_file() and dest.stat().st_size >= min_bytes:
        return True
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "family-edu-asset-builder/1.0"})
    for attempt in range(1, retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = resp.read()
            if len(data) < min_bytes:
                continue
            tmp = dest.with_suffix(dest.suffix + ".tmp")
            tmp.write_bytes(data)
            tmp.replace(dest)
            return True
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            print(f"[build_assets] download failed (try {attempt}/{retries}) {url}: {exc}", file=sys.stderr)
    return False


def _validate_hanzi_json(path: Path) -> bool:
    try:
        parsed = json.loads(path.read_text(encoding="utf-8"))
        return (
            isinstance(parsed, dict)
            and isinstance(parsed.get("strokes"), list)
            and len(parsed["strokes"]) > 0
            and isinstance(parsed.get("medians"), list)
            and len(parsed["medians"]) > 0
        )
    except (json.JSONDecodeError, OSError):
        return False


def download_hanzi_assets() -> tuple[bool, int, list[str]]:
    VENDOR_DIR.mkdir(parents=True, exist_ok=True)
    HANZI_DATA_DIR.mkdir(parents=True, exist_ok=True)

    writer_ok = _download_file(HANZI_WRITER_URL, VENDOR_DIR / "hanzi-writer.min.js", min_bytes=10_000)
    chars = _load_hanzi_chars()
    ok_count = 0
    failed: list[str] = []
    to_fetch: list[str] = []

    for ch in chars:
        dest = HANZI_DATA_DIR / f"{ch}.json"
        if dest.is_file() and dest.stat().st_size >= 50 and _validate_hanzi_json(dest):
            ok_count += 1
        else:
            to_fetch.append(ch)

    def _fetch_one(ch: str) -> tuple[str, bool]:
        encoded = urllib.parse.quote(ch, safe="")
        url = HANZI_DATA_URL.format(encoded=encoded)
        dest = HANZI_DATA_DIR / f"{ch}.json"
        if _download_file(url, dest, min_bytes=50):
            if _validate_hanzi_json(dest):
                return ch, True
            dest.unlink(missing_ok=True)
        return ch, False

    if to_fetch:
        print(f"[build_assets] Downloading {len(to_fetch)}/{len(chars)} hanzi-data JSON files...")
        with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
            for ch, ok in ex.map(_fetch_one, to_fetch):
                if ok:
                    ok_count += 1
                else:
                    failed.append(ch)
    return writer_ok, ok_count, failed


def _probe_edge_tts() -> bool:
    if not shutil.which("uvx"):
        return False
    with tempfile.TemporaryDirectory() as td:
        out = Path(td) / "probe.mp3"
        try:
            proc = subprocess.run(
                [
                    "uvx", "--from", "edge-tts", "edge-tts",
                    "--voice", EDGE_VOICES["zh"],
                    "--text", "你好",
                    "--write-media", str(out),
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
                timeout=35,
            )
            return proc.returncode == 0 and out.is_file() and out.stat().st_size > MIN_MP3_BYTES
        except (OSError, subprocess.SubprocessError):
            return False


def _synth_edge_tts(text: str, lang: str, dest: Path) -> bool:
    voice = EDGE_VOICES.get(lang, EDGE_VOICES["zh"])
    rate = "-8%" if lang == "zh" else "-12%"
    tmp = dest.with_suffix(".mp3.tmp")
    try:
        proc = subprocess.run(
            [
                "uvx", "--from", "edge-tts", "edge-tts",
                "--voice", voice,
                f"--rate={rate}",
                "--text", text,
                "--write-media", str(tmp),
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            timeout=30,
        )
        if proc.returncode == 0 and tmp.is_file() and tmp.stat().st_size > MIN_MP3_BYTES:
            tmp.replace(dest)
            return True
    except (OSError, subprocess.SubprocessError):
        pass
    tmp.unlink(missing_ok=True)
    return False


def _synth_say_ffmpeg(text: str, lang: str, dest: Path) -> bool:
    if not shutil.which("say") or not shutil.which("ffmpeg"):
        return False
    voice = SAY_VOICES.get(lang, SAY_VOICES["zh"])
    rate = "160" if lang == "zh" else "145"
    with tempfile.TemporaryDirectory() as td:
        aiff = Path(td) / "speech.aiff"
        tmp = dest.with_suffix(".mp3.tmp")
        try:
            r1 = subprocess.run(
                ["/usr/bin/say", "-v", voice, "-r", rate, "-o", str(aiff), text],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
                timeout=20,
            )
            if r1.returncode != 0 or not aiff.is_file():
                return False
            r2 = subprocess.run(
                [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-i", str(aiff),
                    "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "64k",
                    str(tmp),
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
                timeout=20,
            )
            if r2.returncode == 0 and tmp.is_file() and tmp.stat().st_size > MIN_MP3_BYTES:
                tmp.replace(dest)
                return True
        except (OSError, subprocess.SubprocessError):
            pass
        finally:
            tmp.unlink(missing_ok=True)
    return False


def build_audio_assets(force_en: bool = False, force_prompts: bool = False) -> tuple[str, dict[str, str], list[str], int]:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    curriculum_data = json.loads(CURRICULUM_JSON.read_text(encoding="utf-8"))
    specs = _load_audio_specs()
    prompt_keys = {p["key"] for p in curriculum_data.get("UI_PROMPTS") or []}

    # Check if all files already exist and are valid
    existing_manifest = {}
    if MANIFEST_PATH.is_file():
        try:
            existing_manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            existing_manifest = {}

    def _is_forced(spec: dict) -> bool:
        return (force_en and spec.get("lang") == "en") or (force_prompts and spec.get("key") in prompt_keys)

    need_gen = [
        s for s in specs
        if _is_forced(s)
        or not (AUDIO_DIR / f"{s['key']}.mp3").is_file()
        or (AUDIO_DIR / f"{s['key']}.mp3").stat().st_size <= MIN_MP3_BYTES
    ]

    use_edge = False
    if need_gen:
        print(f"[build_assets] Need {len(need_gen)}/{len(specs)} audio files; probing edge-tts...")
        use_edge = _probe_edge_tts()
        print(f"[build_assets] edge-tts available: {use_edge}")

    used_engines: set[str] = set()
    if not need_gen and existing_manifest.get("engine"):
        used_engines.add(existing_manifest["engine"])

    files_map: dict[str, str] = {}
    failed: list[str] = []
    generated = 0
    to_generate: list[dict[str, str]] = []

    for spec in specs:
        key = spec["key"]
        dest = AUDIO_DIR / f"{key}.mp3"
        if not _is_forced(spec) and dest.is_file() and dest.stat().st_size > MIN_MP3_BYTES:
            files_map[key] = f"/audio/{key}.mp3"
        else:
            to_generate.append(spec)

    def _run_one(spec: dict[str, str]) -> tuple[str, bool, str]:
        key = spec["key"]
        lang = spec["lang"]
        text = spec["text"]
        dest = AUDIO_DIR / f"{key}.mp3"
        if use_edge:
            for _ in range(2):
                if _synth_edge_tts(text, lang, dest):
                    return key, True, "edge-tts"
        if _synth_say_ffmpeg(text, lang, dest):
            return key, True, "macOS-say+ffmpeg"
        return key, False, ""

    if to_generate:
        workers = 6 if use_edge else 4
        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
            for key, ok, eng in ex.map(_run_one, to_generate):
                dest = AUDIO_DIR / f"{key}.mp3"
                if ok and dest.is_file() and dest.stat().st_size > MIN_MP3_BYTES:
                    files_map[key] = f"/audio/{key}.mp3"
                    used_engines.add(eng)
                    generated += 1
                else:
                    failed.append(key)

    ordered_files = {k: files_map[k] for k in sorted(files_map)}
    engine_label = "+".join(sorted(used_engines)) if used_engines else ("edge-tts" if use_edge else "macOS-say+ffmpeg")
    manifest = {
        "engine": engine_label,
        "voices": EDGE_VOICES if "edge-tts" in engine_label else SAY_VOICES,
        "total": len(specs),
        "ready": len(ordered_files),
        "failed": sorted(failed),
        "files": ordered_files,
    }
    manifest_text = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    MANIFEST_PATH.write_text(manifest_text, encoding="utf-8")
    BACKEND_MANIFEST_PATH.write_text(manifest_text, encoding="utf-8")
    return engine_label, ordered_files, sorted(failed), generated


def main() -> int:
    force_en = "--force-en" in sys.argv[1:]
    force_prompts = "--force-prompts" in sys.argv[1:]
    writer_ok, hanzi_ok, hanzi_failed = download_hanzi_assets()
    print(f"[build_assets] hanzi-writer.min.js: {'OK' if writer_ok else 'FAILED'}")
    hanzi_total = len(_load_hanzi_chars())
    print(f"[build_assets] hanzi-data JSON: {hanzi_ok}/{hanzi_total} OK")
    if hanzi_failed:
        print(f"[build_assets] failed hanzi chars: {hanzi_failed}", file=sys.stderr)

    engine, files_map, audio_failed, generated = build_audio_assets(force_en=force_en, force_prompts=force_prompts)
    print(f"[build_assets] audio engine: {engine} | ready: {len(files_map)} | newly generated: {generated}")
    if audio_failed:
        print(f"[build_assets] failed audio keys: {audio_failed}", file=sys.stderr)

    # Final byte-size verification on every MP3
    too_small = []
    for key in files_map:
        p = AUDIO_DIR / f"{key}.mp3"
        if not p.is_file() or p.stat().st_size <= MIN_MP3_BYTES:
            too_small.append(key)
    if too_small:
        print(f"[build_assets] MP3 <= {MIN_MP3_BYTES} bytes: {too_small}", file=sys.stderr)

    ok = writer_ok and not hanzi_failed and not audio_failed and not too_small
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
