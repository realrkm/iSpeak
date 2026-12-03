"""Generate local offline SAN TLS certificates for iSpeak HTTPS (localhost + LAN Wi-Fi IP)."""
from __future__ import annotations

import argparse
import shutil
import socket
import subprocess
import tempfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
CERTS_DIR = ROOT_DIR / "certs"


def detect_lan_ips() -> list[str]:
    ips: set[str] = {"127.0.0.1"}
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ips.add(s.getsockname()[0])
        s.close()
    except Exception:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if not ip.startswith("169.254."):
                ips.add(ip)
    except Exception:
        pass
    return sorted(ips)


def find_openssl() -> str:
    candidates = [
        r"C:\Program Files\Git\usr\bin\openssl.exe",
        shutil.which("openssl") or "",
    ]
    for c in candidates:
        if c and Path(c).exists():
            return c
    raise FileNotFoundError("OpenSSL binary not found. Install Git for Windows or OpenSSL.")


def generate_certs(extra_ips: list[str] | None = None, force: bool = False) -> tuple[Path, Path]:
    CERTS_DIR.mkdir(parents=True, exist_ok=True)
    cert_path = CERTS_DIR / "ispeak-cert.pem"
    key_path = CERTS_DIR / "ispeak-key.pem"

    if cert_path.exists() and key_path.exists() and not force:
        print(f"[SKIP] TLS certs already exist at {CERTS_DIR}")
        return cert_path, key_path

    ips = sorted(set(detect_lan_ips() + (extra_ips or [])))
    san_entries = ["DNS:localhost"] + [f"IP:{ip}" for ip in ips]
    san_line = ",".join(san_entries)

    cfg = f"""[req]
default_bits = 2048
prompt = no
default_md = sha256
x509_extensions = v3_req
distinguished_name = dn

[dn]
CN = iSpeak Local Offline Studio

[v3_req]
subjectAltName = {san_line}
basicConstraints = CA:FALSE
keyUsage = digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
"""
    openssl = find_openssl()
    with tempfile.NamedTemporaryFile("w", suffix=".cnf", delete=False) as tf:
        tf.write(cfg)
        cfg_path = Path(tf.name)

    try:
        subprocess.run(
            [
                openssl,
                "req",
                "-x509",
                "-nodes",
                "-days",
                "365",
                "-newkey",
                "rsa:2048",
                "-keyout",
                str(key_path),
                "-out",
                str(cert_path),
                "-config",
                str(cfg_path),
            ],
            check=True,
        )
    finally:
        cfg_path.unlink(missing_ok=True)

    print(f"[OK] Generated local HTTPS certificate with SANs: {san_line}")
    print(f"     Cert: {cert_path}")
    print(f"     Key : {key_path}")
    return cert_path, key_path


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate local SAN HTTPS certificates for iSpeak.")
    parser.add_argument("--ip", action="append", default=[], help="Additional LAN IPv4 address(es).")
    parser.add_argument("--force", action="store_true", help="Overwrite existing certificates.")
    args = parser.parse_args()
    generate_certs(extra_ips=args.ip, force=args.force)


if __name__ == "__main__":
    main()
