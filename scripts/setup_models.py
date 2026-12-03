r"""CLI provisioner for iSpeak offline AI models into D:\Projects\iSpeak\models."""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

import httpx  # noqa: E402
from app.ai.model_manager import MODEL_CATALOG  # noqa: E402
from app.config import MODELS_DIR  # noqa: E402


def download_entry(entry: dict) -> None:
    target = MODELS_DIR / entry["filename"]
    if target.exists() and target.stat().st_size > 1024:
        print(f"[SKIP] {entry['name']} already present at {target}")
        return
    print(f"[GET]  {entry['name']} (~{entry['size_mb']} MB) -> {target}")
    tmp = target.with_suffix(target.suffix + ".part")
    with httpx.stream("GET", entry["url"], follow_redirects=True, timeout=60.0) as resp:
        resp.raise_for_status()
        total = int(resp.headers.get("content-length") or (entry["size_mb"] * 1024 * 1024))
        done = 0
        with open(tmp, "wb") as f:
            for chunk in resp.iter_bytes(chunk_size=1024 * 256):
                if not chunk:
                    continue
                f.write(chunk)
                done += len(chunk)
                pct = min(100.0, done / max(total, 1) * 100.0)
                print(f"\r       {pct:5.1f}% ({done / (1024*1024):.1f} MB)", end="", flush=True)
    tmp.replace(target)
    print(f"\n[DONE] {entry['name']}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Provision offline models for iSpeak.")
    parser.add_argument(
        "--only",
        nargs="*",
        choices=[m["id"] for m in MODEL_CATALOG],
        help="Optional subset of model IDs to download.",
    )
    args = parser.parse_args()
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    selected = [m for m in MODEL_CATALOG if not args.only or m["id"] in args.only]
    for entry in selected:
        download_entry(entry)


if __name__ == "__main__":
    main()
