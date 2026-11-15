"""Authentication and database helpers (SQLite + JWT)."""

import hashlib
import os
import secrets
import sqlite3
import time
from typing import Optional

import jwt
from fastapi import Header, HTTPException

DB_PATH = "data/app.db"
SECRET = os.environ.get("APP_SECRET", "dev-secret-change-me-in-production-0123456789")
TOKEN_DAYS = 7


def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    os.makedirs("data", exist_ok=True)
    conn = db()
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            salt TEXT NOT NULL,
            pw_hash TEXT NOT NULL,
            created INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            text TEXT NOT NULL,
            lang_code TEXT NOT NULL,
            lang_name TEXT NOT NULL,
            confidence REAL NOT NULL,
            created INTEGER NOT NULL
        );
        """
    )
    conn.commit()
    conn.close()


def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), bytes.fromhex(salt), 200_000
    ).hex()
    return salt, digest


def create_token(user_id):
    payload = {"sub": str(user_id), "exp": int(time.time()) + TOKEN_DAYS * 86400}
    return jwt.encode(payload, SECRET, algorithm="HS256")


def _user_from_header(authorization):
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1]
    try:
        data = jwt.decode(token, SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        return None
    conn = db()
    row = conn.execute(
        "SELECT id, name, email FROM users WHERE id = ?", (int(data["sub"]),)
    ).fetchone()
    conn.close()
    return dict(row) if row else None


def user_optional(authorization: Optional[str] = Header(None)):
    return _user_from_header(authorization)


def user_required(authorization: Optional[str] = Header(None)):
    user = _user_from_header(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Please log in first.")
    return user
