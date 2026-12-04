"""Install a pinned official Whisper.cpp CPU CLI into the local models directory."""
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
    "https://github.com/ggml-org/whisper.cpp/releases/download/"
    "b5907/whisper-bin-x64.zip"
)
ARCHIVE_SHA256 = "ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b"
INSTALL_DIR = MODELS_DIR / "whisper.cpp"


def install() -> None:
    if INSTALL_DIR.exists():
        if any(INSTALL_DIR.rglob("whisper-cli.exe")):
            print(f"[SKIP] Whisper.cpp is already installed in {INSTALL_DIR}")
            return
        raise RuntimeError(
            f"Found an incomplete Whisper.cpp directory at {INSTALL_DIR}; "
            "move it aside before retrying."
        )

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="ispeak-whisper-", dir=MODELS_DIR) as temp:
        temp_dir = Path(temp)
        archive = temp_dir / "whisper-bin-x64.zip"
        digest = hashlib.sha256()
        with httpx.stream("GET", ARCHIVE_URL, follow_redirects=True, timeout=120.0) as response:
            response.raise_for_status()
            with archive.open("wb") as output:
                for chunk in response.iter_bytes(chunk_size=1024 * 256):
                    if chunk:
                        digest.update(chunk)
                        output.write(chunk)
        if digest.hexdigest() != ARCHIVE_SHA256:
            raise RuntimeError("Whisper.cpp archive checksum did not match the pinned release.")

        extracted = temp_dir / "runtime"
        extracted.mkdir()
        with zipfile.ZipFile(archive) as bundle:
            for member in bundle.infolist():
                member_path = PurePosixPath(member.filename.replace("\\", "/"))
                if (
                    member_path.is_absolute()
                    or ".." in member_path.parts
                    or (member_path.parts and ":" in member_path.parts[0])
                ):
                    raise RuntimeError("Whisper.cpp archive contains an unsafe path.")
                if (member.external_attr >> 16) & 0o170000 == 0o120000:
                    raise RuntimeError("Whisper.cpp archive contains an unexpected symbolic link.")
            bundle.extractall(extracted)

        if not any(extracted.rglob("whisper-cli.exe")):
            raise RuntimeError("Whisper.cpp archive did not contain whisper-cli.exe.")
        shutil.move(str(extracted), str(INSTALL_DIR))
        print(f"[DONE] Verified Whisper.cpp CPU runtime installed in {INSTALL_DIR}")


if __name__ == "__main__":
    install()
