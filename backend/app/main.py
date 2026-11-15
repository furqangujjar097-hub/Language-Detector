"""FastAPI server for the language detector."""

import json
import os
import re
import time
from typing import List

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.auth import (
    create_token, db, hash_password, init_db, user_optional, user_required,
)
from app.detector import LANGUAGE_NAMES, LanguageDetector

MODEL_PATH = "models/detector.joblib"
NAMES_PATH = "models/custom_names.json"

app = FastAPI(title="Lingua API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()
detector = LanguageDetector.load(MODEL_PATH)

if os.path.exists(NAMES_PATH):
    with open(NAMES_PATH, encoding="utf-8") as f:
        custom_names = json.load(f)
else:
    custom_names = {}


def display_name(code):
    return custom_names.get(code) or LANGUAGE_NAMES.get(code) or code


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    email: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=6, max_length=100)


class LoginRequest(BaseModel):
    email: str
    password: str


class DetectRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)


class LearnRequest(BaseModel):
    language_name: str = Field(min_length=1, max_length=40)
    texts: List[str] = Field(min_length=1)


@app.get("/")
def root():
    return {"status": "ok", "languages": len(detector.languages)}


@app.post("/auth/register")
def register(req: RegisterRequest):
    email = req.email.strip().lower()
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        raise HTTPException(status_code=400, detail="Enter a valid email address.")
    salt, digest = hash_password(req.password)
    conn = db()
    try:
        cur = conn.execute(
            "INSERT INTO users (name, email, salt, pw_hash, created) VALUES (?,?,?,?,?)",
            (req.name.strip(), email, salt, digest, int(time.time())),
        )
        conn.commit()
        user_id = cur.lastrowid
    except Exception:
        raise HTTPException(status_code=409, detail="This email is already registered.")
    finally:
        conn.close()
    return {
        "token": create_token(user_id),
        "user": {"id": user_id, "name": req.name.strip(), "email": email},
    }


@app.post("/auth/login")
def login(req: LoginRequest):
    email = req.email.strip().lower()
    conn = db()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=401, detail="Wrong email or password.")
    _, digest = hash_password(req.password, row["salt"])
    if digest != row["pw_hash"]:
        raise HTTPException(status_code=401, detail="Wrong email or password.")
    return {
        "token": create_token(row["id"]),
        "user": {"id": row["id"], "name": row["name"], "email": row["email"]},
    }


@app.get("/auth/me")
def me(user=Depends(user_required)):
    return user


@app.get("/languages")
def languages():
    return [{"code": c, "name": display_name(c)} for c in detector.languages]


@app.post("/detect")
def detect(req: DetectRequest, user=Depends(user_optional)):
    result = detector.predict_with_confidence(req.text)
    top = [
        {
            "code": t["language"],
            "name": display_name(t["language"]),
            "probability": t["probability"],
        }
        for t in result["top"]
    ]
    if user:
        best = top[0]
        conn = db()
        conn.execute(
            "INSERT INTO history (user_id, text, lang_code, lang_name, confidence, created) "
            "VALUES (?,?,?,?,?,?)",
            (
                user["id"],
                req.text[:500],
                "unknown" if result["is_unknown"] else best["code"],
                "Unknown" if result["is_unknown"] else best["name"],
                best["probability"],
                int(time.time()),
            ),
        )
        conn.commit()
        conn.close()
    return {
        "is_unknown": result["is_unknown"],
        "top": top,
        "avg_loglik": result["avg_loglik"],
        "char_coverage": result["char_coverage"],
    }


@app.post("/learn")
def learn(req: LearnRequest, user=Depends(user_required)):
    texts = [t.strip() for t in req.texts if t.strip()]
    if not texts:
        raise HTTPException(status_code=400, detail="No valid texts provided.")
    name = req.language_name.strip()
    code = name.lower().replace(" ", "_")
    custom_names[code] = name
    detector.learn(code, texts)
    detector.save(MODEL_PATH)
    with open(NAMES_PATH, "w", encoding="utf-8") as f:
        json.dump(custom_names, f, ensure_ascii=False)
    return {"learned": name, "code": code, "examples": len(texts)}


@app.get("/history")
def history(user=Depends(user_required)):
    conn = db()
    rows = conn.execute(
        "SELECT id, text, lang_code, lang_name, confidence, created FROM history "
        "WHERE user_id = ? ORDER BY id DESC LIMIT 100",
        (user["id"],),
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.delete("/history")
def clear_history(user=Depends(user_required)):
    conn = db()
    conn.execute("DELETE FROM history WHERE user_id = ?", (user["id"],))
    conn.commit()
    conn.close()
    return {"cleared": True}


@app.get("/stats")
def stats(user=Depends(user_required)):
    conn = db()
    total = conn.execute(
        "SELECT COUNT(*) AS n FROM history WHERE user_id = ?", (user["id"],)
    ).fetchone()["n"]
    rows = conn.execute(
        "SELECT lang_name, COUNT(*) AS n FROM history WHERE user_id = ? "
        "GROUP BY lang_name ORDER BY n DESC LIMIT 8",
        (user["id"],),
    ).fetchall()
    conn.close()
    return {
        "total": total,
        "by_language": [{"name": r["lang_name"], "count": r["n"]} for r in rows],
        "languages_known": len(detector.languages),
    }
