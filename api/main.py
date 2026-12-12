"""
Ashirwad Enterprises — RFQ / contact API.

POST /api/rfq          multipart form from the website (fields + up to 5 drawing files)
GET  /api/health       liveness check
GET  /api/admin/rfqs   list enquiries          (header: Authorization: Bearer $ADMIN_TOKEN)
GET  /api/admin/files/{ref}/{name}  download an uploaded drawing (same auth)

Storage: SQLite file + uploads folder under DATA_DIR (a Docker volume in production).
Optional e-mail notification via SMTP_* environment variables.
"""
import json
import os
import re
import secrets
import smtplib
import sqlite3
import time
from collections import defaultdict, deque
from contextlib import closing
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path

from fastapi import BackgroundTasks, FastAPI, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

DATA_DIR = Path(os.getenv("DATA_DIR", "./data")).resolve()
UPLOADS = DATA_DIR / "uploads"
DB_PATH = DATA_DIR / "rfq.db"
ADMIN_TOKEN = os.getenv("ADMIN_TOKEN", "")
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
MAX_FILES = 5
MAX_FILE_BYTES = 10 * 1024 * 1024
ALLOWED_EXT = {".pdf", ".dxf", ".dwg", ".step", ".stp", ".igs", ".iges", ".jpg", ".jpeg", ".png", ".xlsx", ".xls", ".csv", ".zip"}
RATE_LIMIT = int(os.getenv("RATE_LIMIT_PER_HOUR", "10"))

UPLOADS.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Ashirwad RFQ API", docs_url=None, redoc_url=None)
if ALLOWED_ORIGINS:
    app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["POST", "GET"], allow_headers=["*"])


def db():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con


with closing(db()) as con:
    con.execute(
        """CREATE TABLE IF NOT EXISTS enquiries (
            ref TEXT PRIMARY KEY, created_at TEXT NOT NULL, kind TEXT NOT NULL,
            name TEXT, company TEXT, email TEXT, phone TEXT, city TEXT, gstin TEXT,
            message TEXT, items TEXT, files TEXT, page TEXT, ip TEXT,
            status TEXT NOT NULL DEFAULT 'new')"""
    )
    con.commit()

_hits: dict[str, deque] = defaultdict(deque)


def rate_limited(ip: str) -> bool:
    now = time.time()
    q = _hits[ip]
    while q and now - q[0] > 3600:
        q.popleft()
    if len(q) >= RATE_LIMIT:
        return True
    q.append(now)
    return False


def clean(s: str, n: int) -> str:
    return (s or "").strip()[:n]


def safe_name(name: str) -> str:
    base = Path(name or "file").name
    base = re.sub(r"[^\w.\-]+", "_", base).strip("._") or "file"
    return base[:120]


def client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    return fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "")


def notify(row: dict):
    host = os.getenv("SMTP_HOST")
    to = os.getenv("NOTIFY_EMAIL")
    if not host or not to:
        return
    msg = EmailMessage()
    msg["Subject"] = f"[{row['kind'].upper()}] {row['ref']} — {row['company'] or row['name']}"
    msg["From"] = os.getenv("SMTP_FROM", os.getenv("SMTP_USER", to))
    msg["To"] = to
    if row["email"]:
        msg["Reply-To"] = row["email"]
    items = json.loads(row["items"] or "[]")
    lines = [
        f"Reference: {row['ref']}",
        f"Name: {row['name']}", f"Company: {row['company']}", f"Phone: {row['phone']}",
        f"Email: {row['email']}", f"City: {row['city']}", f"GSTIN: {row['gstin']}", "",
    ]
    if items:
        lines.append("Items:")
        lines += [f"  {i + 1}. {it.get('name')} [{it.get('sku')}] x {it.get('qty')}  {it.get('note') or ''}" for i, it in enumerate(items)]
        lines.append("")
    lines += ["Message:", row["message"] or "-", "", f"Files: {', '.join(json.loads(row['files'])) or '-'}", f"From page: {row['page']}"]
    msg.set_content("\n".join(lines))
    for fname in json.loads(row["files"]):
        p = UPLOADS / row["ref"] / fname
        if p.exists() and p.stat().st_size < 8 * 1024 * 1024:
            msg.add_attachment(p.read_bytes(), maintype="application", subtype="octet-stream", filename=fname)
    try:
        port = int(os.getenv("SMTP_PORT", "587"))
        with smtplib.SMTP(host, port, timeout=30) as s:
            if port != 25:
                s.starttls()
            if os.getenv("SMTP_USER"):
                s.login(os.getenv("SMTP_USER"), os.getenv("SMTP_PASSWORD", ""))
            s.send_message(msg)
    except Exception as e:  # the enquiry is already saved; log and move on
        print(f"[notify] e-mail for {row['ref']} failed: {e}", flush=True)


@app.get("/api/health")
def health():
    return {"ok": True}


@app.post("/api/rfq")
async def create_rfq(
    request: Request,
    background: BackgroundTasks,
    name: str = Form(...),
    phone: str = Form(""),
    email: str = Form(""),
    company: str = Form(""),
    city: str = Form(""),
    gstin: str = Form(""),
    message: str = Form(""),
    items: str = Form("[]"),
    kind: str = Form("rfq"),
    page: str = Form(""),
    website: str = Form(""),  # honeypot
    files: list[UploadFile] | None = None,
):
    ip = client_ip(request)
    if website:  # bot: pretend success, store nothing
        return {"reference": "RFQ-" + secrets.token_hex(3).upper()}
    if rate_limited(ip):
        raise HTTPException(429, "Too many enquiries from this connection. Please try again later or call us.")

    name, email, phone = clean(name, 120), clean(email, 160), clean(phone, 40)
    if not name:
        raise HTTPException(422, "Name is required.")
    if not email and not phone:
        raise HTTPException(422, "Please give a phone number or email.")
    if email and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(422, "Email address looks invalid.")
    gstin = clean(gstin, 15).upper()
    if gstin and not re.fullmatch(r"[0-9A-Z]{15}", gstin):
        raise HTTPException(422, "GSTIN must be 15 letters/digits.")
    try:
        parsed = json.loads(items or "[]")
        assert isinstance(parsed, list)
        parsed = [
            {"sku": clean(str(i.get("sku", "")), 60), "name": clean(str(i.get("name", "")), 200),
             "qty": max(1, min(int(i.get("qty", 1)), 10_000_000)), "note": clean(str(i.get("note", "")), 300)}
            for i in parsed[:200]
        ]
    except Exception:
        raise HTTPException(422, "Invalid product list.")

    files = [f for f in (files or []) if f and f.filename]
    if len(files) > MAX_FILES:
        raise HTTPException(422, f"Up to {MAX_FILES} files.")

    ref = f"{'RFQ' if kind != 'contact' else 'MSG'}-{datetime.now(timezone.utc):%Y%m%d}-{secrets.token_hex(2).upper()}"
    folder = UPLOADS / ref
    saved = []
    for f in files:
        fname = safe_name(f.filename)
        if Path(fname).suffix.lower() not in ALLOWED_EXT:
            raise HTTPException(422, f"File type not allowed: {fname}")
        data = await f.read(MAX_FILE_BYTES + 1)
        if len(data) > MAX_FILE_BYTES:
            raise HTTPException(422, f"{fname} is larger than 10 MB.")
        folder.mkdir(parents=True, exist_ok=True)
        while fname in saved:
            fname = "1_" + fname
        (folder / fname).write_bytes(data)
        saved.append(fname)

    row = {
        "ref": ref, "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "kind": "contact" if kind == "contact" else "rfq", "name": name, "company": clean(company, 160),
        "email": email, "phone": phone, "city": clean(city, 80), "gstin": gstin,
        "message": clean(message, 5000), "items": json.dumps(parsed), "files": json.dumps(saved),
        "page": clean(page, 300), "ip": ip,
    }
    with closing(db()) as con:
        con.execute(f"INSERT INTO enquiries ({','.join(row)}) VALUES ({','.join('?' * len(row))})", list(row.values()))
        con.commit()
    background.add_task(notify, row)
    return {"reference": ref}


def require_admin(request: Request):
    token = request.headers.get("authorization", "").removeprefix("Bearer ").strip()
    if not ADMIN_TOKEN or not secrets.compare_digest(token, ADMIN_TOKEN):
        raise HTTPException(401, "Unauthorized")


@app.get("/api/admin/rfqs")
def list_rfqs(request: Request, limit: int = 100):
    require_admin(request)
    with closing(db()) as con:
        rows = con.execute("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT ?", (min(limit, 1000),)).fetchall()
    return [{**dict(r), "items": json.loads(r["items"]), "files": json.loads(r["files"])} for r in rows]


@app.get("/api/admin/files/{ref}/{name}")
def get_file(ref: str, name: str, request: Request):
    require_admin(request)
    p = (UPLOADS / safe_name(ref) / safe_name(name)).resolve()
    if not p.is_relative_to(UPLOADS) or not p.is_file():
        raise HTTPException(404, "Not found")
    return FileResponse(p, filename=p.name)
