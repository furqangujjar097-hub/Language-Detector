import { useMemo, useState } from "react";
import {
  Languages, Sparkles, ArrowLeftRight, GraduationCap, Globe, BarChart3,
  Moon, Sun, X, Loader2,
} from "lucide-react";
import { api } from "./api";
import { WORDS } from "./data";

export function FloatingBg() {
  const items = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        word: WORDS[i % WORDS.length],
        left: (i * 37) % 92,
        top: (i * 53) % 90,
        size: 16 + ((i * 7) % 28),
        dur: 14 + ((i * 3) % 14),
        dx: (i % 2 ? 1 : -1) * (30 + ((i * 11) % 60)),
        r: ((i * 13) % 20) - 10,
        delay: -((i * 5) % 14),
      })),
    []
  );
  return (
    <div className="float-layer">
      <div className="orb a" />
      <div className="orb b" />
      {items.map((it, i) => (
        <span
          key={i}
          className="fw"
          style={{
            left: it.left + "%",
            top: it.top + "%",
            fontSize: it.size,
            animationDuration: it.dur + "s",
            animationDelay: it.delay + "s",
            "--dx": it.dx + "px",
            "--r": it.r + "deg",
          }}
        >
          {it.word}
        </span>
      ))}
    </div>
  );
}

function AuthModal({ mode, setMode, onClose, onAuth }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const isReg = mode === "register";

  async function submit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const body = isReg ? { name, email, password } : { email, password };
      const d = await api(isReg ? "/auth/register" : "/auth/login", { method: "POST", body });
      onAuth(d.user, d.token);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="card modal fade" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn close" onClick={onClose}><X size={16} /></button>
        <h3>{isReg ? "Create your account" : "Welcome back"}</h3>
        <p className="meta" style={{ marginBottom: 18 }}>
          {isReg ? "Start detecting, translating and teaching languages." : "Log in to open your dashboard."}
        </p>
        <form onSubmit={submit}>
          {isReg && (
            <div className="field">
              <label>Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
          </div>
          {err && <div className="alert err" style={{ marginTop: 0, marginBottom: 14 }}>{err}</div>}
          <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={busy}>
            {busy && <Loader2 size={17} className="spin" />}
            {isReg ? "Sign up" : "Log in"}
          </button>
        </form>
        <div className="switch">
          {isReg ? "Already have an account?" : "New to Lexova?"}{" "}
          <button onClick={() => setMode(isReg ? "login" : "register")}>
            {isReg ? "Log in" : "Create account"}
          </button>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Sparkles, title: "Detect", text: "Identify the language of any text with probabilities for the top five guesses." },
  { icon: ArrowLeftRight, title: "Translate", text: "Translate between 20 languages, with automatic source detection." },
  { icon: GraduationCap, title: "Teach", text: "Show it a language it does not know and the model learns it instantly." },
  { icon: Globe, title: "Explore", text: "Browse every language the model knows, with scripts and families." },
  { icon: BarChart3, title: "Analytics", text: "See which languages you detect most and review your full history." },
];

export default function Landing({ onAuth, dark, setDark }) {
  const [modal, setModal] = useState(null);
  return (
    <>
      <nav className="lnav">
        <div className="brand">
          <div className="logo"><img src="/favicon.svg" width="42" height="42" alt="Lexova" /></div>
          <div><h1>Lexova</h1><small>Language Intelligence</small></div>
        </div>
        <div className="actions">
          <button className="icon-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="btn btn-ghost" onClick={() => setModal("login")}>Log in</button>
          <button className="btn btn-primary" onClick={() => setModal("register")}>Get started</button>
        </div>
      </nav>

      <header className="lhero fade">
        <span className="pill" style={{ marginBottom: 22 }}>
          <span className="dot on" /> Custom NLP model · learns new languages
        </span>
        <h1>The language detector that <em>keeps learning</em>.</h1>
        <p>
          Detect, translate and explore languages. When Lexova meets a language it has never
          seen, you teach it once and it remembers.
        </p>
        <div className="cta">
          <button className="btn btn-primary btn-lg" onClick={() => setModal("register")}>
            <Sparkles size={18} /> Start for free
          </button>
          <button className="btn btn-ghost btn-lg" onClick={async () => {
            const body = { name: "Demo User", email: "demo@lexova.app", password: "demo12345" };
            try {
              let d;
              try { d = await api("/auth/login", { method: "POST", body }); }
              catch { d = await api("/auth/register", { method: "POST", body }); }
              onAuth(d.user, d.token);
            } catch (e) { alert(e.message); }
          }}>Try demo</button>
          <button className="btn btn-ghost btn-lg" onClick={() => setModal("login")}>Log in</button>
        </div>
      </header>

      <section className="section">
        <h2>Everything language, in one place</h2>
        <p className="sub">Five tools that share one model.</p>
        <div className="grid3">
          {FEATURES.map((f) => (
            <div className="card feat" key={f.title}>
              <div className="ico"><f.icon size={20} /></div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <p className="sub">Simple idea, solid statistics.</p>
        <div className="grid3">
          {[
            ["Read characters", "Text is split into overlapping character groups (n-grams of size 1 to 4)."],
            ["Score languages", "A Naive Bayes model scores every language it knows and picks the best match."],
            ["Learn more", "If nothing fits, Lexova says Unknown and you can teach it the new language."],
          ].map(([t, p], i) => (
            <div className="card feat" key={t}>
              <div className="num">{i + 1}</div>
              <h3>{t}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="foot" style={{ marginBottom: 30 }}>Lexova · NLP project by Muhammad Furqan Ahmed · Naive Bayes on character n-grams</footer>

      {modal && (
        <AuthModal mode={modal} setMode={setModal} onClose={() => setModal(null)} onAuth={onAuth} />
      )}
    </>
  );
}
