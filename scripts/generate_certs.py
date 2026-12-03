"""Generate a local offline Root CA and CA-signed SAN TLS certificate for iSpeak HTTPS."""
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


def generate_certs(extra_ips: list[str] | None = None, force: bool = False) -> tuple[Path, Path, Path]:
    CERTS_DIR.mkdir(parents=True, exist_ok=True)
    ca_cert = CERTS_DIR / "ispeak-root-ca.crt"
    ca_key = CERTS_DIR / "ispeak-root-ca.key"
    cert_path = CERTS_DIR / "ispeak-cert.pem"
    key_path = CERTS_DIR / "ispeak-key.pem"
    csr_path = CERTS_DIR / "ispeak.csr"

    if ca_cert.exists() and cert_path.exists() and key_path.exists() and not force:
        print(f"[SKIP] Local CA and TLS certs already exist at {CERTS_DIR}")
        return ca_cert, cert_path, key_path

    openssl = find_openssl()
    ips = sorted(set(detect_lan_ips() + (extra_ips or [])))
    san_entries = ["DNS:localhost"] + [f"IP:{ip}" for ip in ips]
    san_line = ",".join(san_entries)

    ca_cfg = """[req]
default_bits = 2048
prompt = no
default_md = sha256
x509_extensions = v3_ca
distinguished_name = dn

[dn]
CN = iSpeak Local Root CA
O = iSpeak Offline Studio

[v3_ca]
subjectKeyIdentifier = hash
authorityKeyIdentifier = keyid:always,issuer
basicConstraints = critical, CA:TRUE
keyUsage = critical, digitalSignature, cRLSign, keyCertSign
"""

    leaf_ext = f"""authorityKeyIdentifier=keyid,issuer
basicConstraints=CA:FALSE
keyUsage = digitalSignature, nonRepudiation, keyEncipherment, dataEncipherment
extendedKeyUsage = serverAuth
subjectAltName = {san_line}
"""

    with tempfile.NamedTemporaryFile("w", suffix=".cnf", delete=False) as tf_ca, \
         tempfile.NamedTemporaryFile("w", suffix=".ext", delete=False) as tf_ext:
        tf_ca.write(ca_cfg)
        tf_ext.write(leaf_ext)
        ca_cfg_path = Path(tf_ca.name)
        ext_path = Path(tf_ext.name)

    try:
        # 1. Create Local Root CA (valid 10 years)
        subprocess.run(
            [
                openssl, "req", "-x509", "-nodes", "-days", "3650",
                "-newkey", "rsa:2048",
                "-keyout", str(ca_key),
                "-out", str(ca_cert),
                "-config", str(ca_cfg_path),
            ],
            check=True,
        )
        # 2. Generate Server Key & CSR
        subprocess.run(
            [
                openssl, "req", "-nodes", "-newkey", "rsa:2048",
                "-keyout", str(key_path),
                "-out", str(csr_path),
                "-subj", "/CN=localhost/O=iSpeak Offline Studio",
            ],
            check=True,
        )
        # 3. Sign Server Cert with Local Root CA (valid 365 days, SAN for localhost + LAN IPs)
        subprocess.run(
            [
                openssl, "x509", "-req", "-in", str(csr_path),
                "-CA", str(ca_cert), "-CAkey", str(ca_key), "-CAcreateserial",
                "-out", str(cert_path), "-days", "365", "-sha256",
                "-extfile", str(ext_path),
            ],
            check=True,
        )
    finally:
        ca_cfg_path.unlink(missing_ok=True)
        ext_path.unlink(missing_ok=True)
        csr_path.unlink(missing_ok=True)
        (CERTS_DIR / "ispeak-root-ca.srl").unlink(missing_ok=True)

    print(f"[OK] Generated Local Root CA & CA-signed HTTPS cert with SANs: {san_line}")
    print(f"     Root CA (install on Windows/Android): {ca_cert}")
    print(f"     Server Cert                         : {cert_path}")
    return ca_cert, cert_path, key_path


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate local Root CA & SAN HTTPS certificates for iSpeak.")
    parser.add_argument("--ip", action="append", default=[], help="Additional LAN IPv4 address(es).")
    parser.add_argument("--force", action="store_true", help="Overwrite existing certificates.")
    args = parser.parse_args()
    generate_certs(extra_ips=args.ip, force=args.force)


if __name__ == "__main__":
    main()
