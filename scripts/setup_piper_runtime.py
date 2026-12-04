"""Install the checksum-pinned Piper Windows CPU runtime into the local models directory."""
from __future__ import annotations

import hashlib
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

import httpx  # noqa: E402
from app.config import MODELS_DIR  # noqa: E402

ARCHIVE_URL = (
    "https://github.com/rhasspy/piper/releases/download/"
    "2023.11.14-2/piper_windows_amd64.zip"
)
ARCHIVE_SHA256 = "f3c58906402b24f3a96d92145f58acba6d86c9b5db896d207f78dc80811efcea"
INSTALL_DIR = MODELS_DIR / "piper"
REQUIRED_FILES = (
    "piper.exe",
    "onnxruntime.dll",
    "onnxruntime_providers_shared.dll",
    "piper_phonemize.dll",
    "espeak-ng.dll",
    "espeak-ng-data/phondata",
)


def install() -> None:
    if all((INSTALL_DIR / path).is_file() for path in REQUIRED_FILES):
        print(f"[SKIP] Piper runtime is already installed in {INSTALL_DIR}")
        return

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="ispeak-piper-", dir=MODELS_DIR) as temp:
        temp_dir = Path(temp)
        archive = temp_dir / "piper_windows_amd64.zip"
        digest = hashlib.sha256()
        with httpx.stream("GET", ARCHIVE_URL, follow_redirects=True, timeout=120.0) as response:
            response.raise_for_status()
            with archive.open("wb") as output:
                for chunk in response.iter_bytes(chunk_size=256 * 1024):
                    if chunk:
                        digest.update(chunk)
                        output.write(chunk)
        if digest.hexdigest() != ARCHIVE_SHA256:
            raise RuntimeError("Piper runtime archive checksum did not match the pinned release.")

        extracted = temp_dir / "runtime"
        extracted.mkdir()
        with zipfile.ZipFile(archive) as bundle:
            total_size = 0
            for member in bundle.infolist():
                member_path = PurePosixPath(member.filename.replace("\\", "/"))
                if (
                    member_path.is_absolute()
                    or ".." in member_path.parts
                    or (member_path.parts and ":" in member_path.parts[0])
                    or (member.external_attr >> 16) & 0o170000 == 0o120000
                ):
                    raise RuntimeError("Piper runtime archive contains an unsafe path.")
                total_size += member.file_size
                if total_size > 100 * 1024 * 1024:
                    raise RuntimeError("Piper runtime archive exceeds the expected size limit.")
            bundle.extractall(extracted)

        runtime = extracted / "piper"
        if not all((runtime / path).is_file() for path in REQUIRED_FILES):
            raise RuntimeError("Piper runtime archive is missing required Windows files.")
        shutil.copytree(runtime, INSTALL_DIR, dirs_exist_ok=True)
        print(f"[DONE] Verified Piper CPU runtime installed in {INSTALL_DIR}")


if __name__ == "__main__":
    install()
