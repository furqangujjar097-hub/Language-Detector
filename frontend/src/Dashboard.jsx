import { useEffect, useState } from "react";
import {
  Sparkles, ArrowLeftRight, GraduationCap, Globe, History as HistoryIcon,
  BarChart3, Info, LogOut, Moon, Sun, Languages, Loader2, CheckCircle2,
  AlertTriangle, Trash2,
} from "lucide-react";
import { api } from "./api";
import { LANGS, SAMPLES } from "./data";
import { Performance } from "./Performance";
import { Gauge as PerfIcon } from "lucide-react";
import { Pricing } from "./Pricing";
import { Wallet as PriceIcon } from "lucide-react";
import { WordQuest } from "./Game";
import { Gamepad2 as GameIcon } from "lucide-react";
import { LiveDetect, TextInsights, CompareTexts } from "./Advanced";
import { Zap as LiveIcon, BarChart3 as InsightIcon, GitCompare as CompareIcon } from "lucide-react";
import { Analyzer, VoiceStudio } from "./Pro";
import { FileText, Volume2 } from "lucide-react";

const NAV = [
  { id: "detect", label: "Detect", icon: Sparkles },
  { id: "translate", label: "Translate", icon: ArrowLeftRight },
  { id: "teach", label: "Teach", icon: GraduationCap },
  { id: "explore", label: "Explore", icon: Globe },
  { id: "history", label: "History", icon: HistoryIcon },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "analyzer", label: "Analyzer", icon: FileText },
  { id: "live", label: "Live detect", icon: LiveIcon },
  { id: "voice", label: "Voice studio", icon: Volume2 },
  { id: "compare", label: "Compare", icon: CompareIcon },
  { id: "insights", label: "Text insights", icon: InsightIcon },
  { id: "game", label: "Word Quest", icon: GameIcon },
  { id: "pricing", label: "Pricing", icon: PriceIcon },
  { id: "performance", label: "Model performance", icon: PerfIcon },
  { id: "about", label: "About model", icon: Info },
];

function Detect({ token, goTeach }) {
  const [text, setText] = useState("");
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function run(v = text) {
    const t = v.trim();
    if (!t) return;
    setLoading(true);
    setErr("");
    try {
      setRes(await api("/detect", { method: "POST", body: { text: t }, token }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  const best = res && res.top[0];
  const pct = best ? Math.round(best.probability * 100) : 0;

  return (
    <>
      <h2 className="ptitle">Detect language</h2>
      <p className="psub">Paste any text and Lexova tells you which language it is.</p>
      <div className="card">
        <textarea value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.ctrlKey && e.key === "Enter") run(); }}
          placeholder="Type or paste text here..." />
        <div className="row">
          <span className="meta">{text.length} characters · Ctrl + Enter</span>
          <button className="btn btn-primary" disabled={loading || !text.trim()} onClick={() => run()}>
            {loading ? <Loader2 size={17} className="spin" /> : <Sparkles size={17} />} Detect language
          </button>
        </div>
        <div className="chips">
          <span className="label">Try a sample:</span>
          {SAMPLES.map((s) => (
            <button key={s.label} className="chip" onClick={() => { setText(s.text); run(s.text); }}>{s.label}</button>
          ))}
        </div>
        {err && <div className="alert err">{err}</div>}
      </div>

      {res && (
        <div className="card fade">
          <div className="result-head">
            <div>
              <div className="eyebrow">Detected language</div>
              <div className="lang">{res.is_unknown ? "Unknown language" : best.name}</div>
            </div>
            {res.is_unknown
              ? <span className="badge warn"><AlertTriangle size={15} /> Not recognised</span>
              : <span className="badge ok"><CheckCircle2 size={15} /> Recognised</span>}
          </div>
          {!res.is_unknown && (
            <div className="conf">
              <div className="conf-top"><span>Model confidence</span><b>{pct}%</b></div>
              <div className="track"><div className="fill" style={{ width: pct + "%" }} /></div>
            </div>
          )}
          <div className="list">
            {res.top.map((t) => (
              <div className="item" key={t.code}>
                <span>{t.name}</span>
                <div className="track"><div className="fill" style={{ width: Math.round(t.probability * 100) + "%" }} /></div>
                <span className="pct">{(t.probability * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
          <div className="stats">
            <span>Letters known: <b>{Math.round(res.char_coverage * 100)}%</b></span>
            <span>Avg. n-gram score: <b>{res.avg_loglik.toFixed(2)}</b></span>
          </div>
          <div className="row">
            <span className="meta">{res.is_unknown ? "I do not know this language yet." : "Wrong result?"}</span>
            <button className="btn btn-ghost" onClick={() => goTeach(text)}>
              <GraduationCap size={17} /> Teach the model
            </button>
          </div>
        </div>
      )}
    </>
  );
}

const mm = (c) => (c === "zh" ? "zh-CN" : c);

function Translate({ token }) {
  const [from, setFrom] = useState("auto");
  const [to, setTo] = useState("ur");
  const [text, setText] = useState("");
  const [out, setOut] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    const t = text.trim();
    if (!t) return;
    setLoading(true); setErr(""); setOut(""); setNote("");
    try {
      let src = from;
      if (from === "auto") {
        const d = await api("/detect", { method: "POST", body: { text: t }, token });
        if (d.is_unknown) throw new Error("Could not detect the source language. Please choose it manually.");
        src = d.top[0].code;
        setNote("Detected: " + d.top[0].name);
      }
      if (!LANGS.find((l) => l.code === src)) throw new Error("Translation is not available for this language.");
      if (src === to) throw new Error("Source and target languages are the same.");
      const url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(t.slice(0, 450)) +
        "&langpair=" + encodeURIComponent(mm(src) + "|" + mm(to));
      const r = await fetch(url);
      const j = await r.json();
      if (!j.responseData || !j.responseData.translatedText) throw new Error("Translation failed.");
      setOut(j.responseData.translatedText);
    } catch (e) {
      setErr(e.message || "Translation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2 className="ptitle">Translate</h2>
      <p className="psub">Translate text between 20 languages. Translation uses the free MyMemory service.</p>
      <div className="card">
        <div className="two">
          <div className="field" style={{ marginBottom: 0 }}>
            <label>From</label>
            <select className="select" value={from} onChange={(e) => setFrom(e.target.value)}>
              <option value="auto">Auto-detect</option>
              {LANGS.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>
          <button className="icon-btn" title="Swap" onClick={() => { if (from !== "auto") { setFrom(to); setTo(from); } }}>
            <ArrowLeftRight size={17} />
          </button>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>To</label>
            <select className="select" value={to} onChange={(e) => setTo(e.target.value)}>
              {LANGS.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>
        </div>
        <textarea style={{ marginTop: 16 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Text to translate (up to 450 characters)..." />
        <div className="row">
          <span className="meta">{note || " "}</span>
          <button className="btn btn-primary" disabled={loading || !text.trim()} onClick={run}>
            {loading ? <Loader2 size={17} className="spin" /> : <ArrowLeftRight size={17} />} Translate
          </button>
        </div>
        {err && <div className="alert err">{err}</div>}
      </div>
      {out && (
        <div className="card fade">
          <div className="eyebrow">Translation</div>
          <div className="out" dir="auto">{out}</div>
        </div>
      )}
    </>
  );
}

function Teach({ token, prefill }) {
  const [name, setName] = useState("");
  const [examples, setExamples] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  async function submit() {
    const lines = examples.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!name.trim() || lines.length < 3) {
      setErr("Enter a language name and at least 3 example sentences, one per line.");
      return;
    }
    setErr(""); setOk(""); setBusy(true);
    const texts = prefill && prefill.trim() ? [prefill.trim(), ...lines] : lines;
    try {
      const d = await api("/learn", { method: "POST", body: { language_name: name.trim(), texts }, token });
      setOk("Learned " + d.learned + " from " + d.examples + " examples. Try it in Detect.");
      setName(""); setExamples("");
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="ptitle">Teach the model</h2>
      <p className="psub">Add a language Lexova does not know. A handful of sentences is enough.</p>
      <div className="card teach">
        {prefill && prefill.trim() && (
          <div className="alert good" style={{ marginTop: 0, marginBottom: 16 }}>
            Your detected text will be included as an example.
          </div>
        )}
        <div className="field">
          <label>Language name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Punjabi" />
        </div>
        <div className="field">
          <label>Example sentences (one per line, at least 3)</label>
          <textarea style={{ minHeight: 160 }} value={examples} onChange={(e) => setExamples(e.target.value)}
            placeholder={"Sentence one\nSentence two\nSentence three"} />
        </div>
        <div className="row" style={{ marginTop: 0 }}>
          <span className="meta">More examples make it more accurate.</span>
          <button className="btn btn-primary" disabled={busy} onClick={submit}>
            {busy ? <Loader2 size={17} className="spin" /> : <GraduationCap size={17} />} Teach
          </button>
        </div>
        {err && <div className="alert err">{err}</div>}
        {ok && <div className="alert good">{ok}</div>}
      </div>
    </>
  );
}

function Explore() {
  const [q, setQ] = useState("");
  const [known, setKnown] = useState([]);
  useEffect(() => { api("/languages").then(setKnown).catch(() => {}); }, []);
  const builtIn = new Set(LANGS.map((l) => l.code));
  const learned = known.filter((k) => !builtIn.has(k.code));
  const match = (s) => s.toLowerCase().includes(q.toLowerCase());

  return (
    <>
      <h2 className="ptitle">Explore languages</h2>
      <p className="psub">{known.length || LANGS.length} languages are known to the model.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search languages..." />
      <div className="explore">
        {LANGS.filter((l) => match(l.name) || match(l.native)).map((l) => (
          <div className="card" key={l.code}>
            <div className="eyebrow">{l.name}</div>
            <div className="hello" dir="auto">{l.hello}</div>
            <div className="meta" dir="auto">{l.native}</div>
            <span className="tag">{l.script}</span><span className="tag">{l.family}</span>
          </div>
        ))}
        {learned.filter((l) => match(l.name)).map((l) => (
          <div className="card" key={l.code}>
            <div className="eyebrow">{l.name}</div>
            <div className="hello">New</div>
            <div className="meta">Learned from your examples</div>
            <span className="tag">Taught by you</span>
          </div>
        ))}
      </div>
    </>
  );
}

function History({ token }) {
  const [rows, setRows] = useState(null);
  const load = () => api("/history", { token }).then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); }, []);
  async function clear() {
    await api("/history", { method: "DELETE", token });
    load();
  }
  return (
    <>
      <h2 className="ptitle">History</h2>
      <p className="psub">Your latest detections.</p>
      <div className="card">
        {rows === null ? <div className="empty">Loading...</div> :
          rows.length === 0 ? <div className="empty">Nothing here yet. Run a detection first.</div> : (
            <>
              <div style={{ overflowX: "auto" }}>
                <table className="tbl">
                  <thead><tr><th>Text</th><th>Language</th><th>Confidence</th><th>When</th></tr></thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id}>
                        <td dir="auto" style={{ maxWidth: 320 }}>{r.text.length > 70 ? r.text.slice(0, 70) + "..." : r.text}</td>
                        <td>{r.lang_name}</td>
                        <td>{Math.round(r.confidence * 100)}%</td>
                        <td>{new Date(r.created * 1000).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="row">
                <span className="meta">{rows.length} items</span>
                <button className="btn btn-ghost" onClick={clear}><Trash2 size={16} /> Clear history</button>
              </div>
            </>
          )}
      </div>
    </>
  );
}

function Analytics({ token }) {
  const [s, setS] = useState(null);
  useEffect(() => { api("/stats", { token }).then(setS).catch(() => setS({ total: 0, by_language: [], languages_known: 0 })); }, []);
  if (!s) return <div className="empty">Loading...</div>;
  const max = Math.max(1, ...s.by_language.map((b) => b.count));
  return (
    <>
      <h2 className="ptitle">Analytics</h2>
      <p className="psub">What you have detected so far.</p>
      <div className="kpis">
        <div className="card"><div className="eyebrow">Detections</div><div className="kpi">{s.total}</div></div>
        <div className="card"><div className="eyebrow">Languages known</div><div className="kpi">{s.languages_known}</div></div>
        <div className="card"><div className="eyebrow">Top language</div><div className="kpi" style={{ fontSize: 24 }}>{s.by_language[0] ? s.by_language[0].name : "-"}</div></div>
      </div>
      <div className="card">
        <div className="eyebrow">Detections by language</div>
        {s.by_language.length === 0 ? <div className="empty">No data yet.</div> : (
          <div className="list" style={{ borderTop: 0, paddingTop: 8 }}>
            {s.by_language.map((b) => (
              <div className="item" key={b.name}>
                <span>{b.name}</span>
                <div className="track"><div className="fill" style={{ width: (b.count / max) * 100 + "%" }} /></div>
                <span className="pct">{b.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function About() {
  const items = [
    ["Features", "Text is lowercased and split into character n-grams of length 1 to 4 (with word boundaries). They are hashed into 262,144 buckets, so any script works."],
    ["Classifier", "A multinomial Naive Bayes model written from scratch. Each language stores n-gram counts; prediction sums log-probabilities with equal priors."],
    ["Unknown detection", "Text is flagged Unknown when too many of its letters were never seen in training, or when its average n-gram log-likelihood is below -9.0."],
    ["Learning new languages", "Naive Bayes only stores counts, so a new language is added by counting its n-grams. Few examples are boosted (weight 20) so they can compete with big languages."],
    ["Training data", "papluca/language-identification: 20 languages, 70,000 training, 10,000 validation and 10,000 test texts."],
    ["Translation", "Translation is not part of the model. It uses the free MyMemory API."],
  ];
  return (
    <>
      <h2 className="ptitle">About the model</h2>
      <p className="psub">How Lexova decides.</p>
      <div className="card" style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18, flexWrap: "wrap" }}>
        <div className="logo" style={{ width: 62, height: 62, borderRadius: 16, fontSize: 22, fontWeight: 600 }}>MF</div>
        <div>
          <div className="eyebrow" style={{ marginBottom: 2 }}>Created by</div>
          <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em" }}>Muhammad Furqan Ahmed</div>
          <div className="meta" style={{ marginTop: 4 }}>Designed and built as an NLP project.</div>
        </div>
      </div>
      <div className="grid3">
        {items.map(([t, p]) => (
          <div className="card feat" key={t}><h3>{t}</h3><p>{p}</p></div>
        ))}
      </div>
    </>
  );
}

export default function Dashboard({ user, token, onLogout, dark, setDark }) {
  const [tab, setTab] = useState("detect");
  const [prefill, setPrefill] = useState("");
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <div className="logo"><img src="/favicon.svg" width="42" height="42" alt="Lexova" /></div>
          <div><h1>Lexova</h1><small>Language Intelligence</small></div>
        </div>
        {NAV.map((n) => (
          <button key={n.id} className={"nav-item" + (tab === n.id ? " on" : "")} onClick={() => setTab(n.id)}>
            <n.icon size={18} /><span>{n.label}</span>
          </button>
        ))}
        <div className="grow" />
        <button className="nav-item" onClick={() => setDark(!dark)}>
          {dark ? <Sun size={18} /> : <Moon size={18} />}<span>{dark ? "Light mode" : "Dark mode"}</span>
        </button>
        <div className="userbox"><b>{user.name}</b>{user.email}</div>
        <button className="nav-item" onClick={onLogout}><LogOut size={18} /><span>Log out</span></button>
      </aside>
      <main className="content fade" key={tab}>
        {tab === "detect" && <Detect token={token} goTeach={(t) => { setPrefill(t); setTab("teach"); }} />}
        {tab === "translate" && <Translate token={token} />}
        {tab === "teach" && <Teach token={token} prefill={prefill} />}
        {tab === "explore" && <Explore />}
        {tab === "history" && <History token={token} />}
        {tab === "analytics" && <Analytics token={token} />}
        {tab === "about" && <About />}
        {tab === "performance" && <Performance />}
        {tab === "pricing" && <Pricing />}
        {tab === "game" && <WordQuest />}
        {tab === "live" && <LiveDetect />}
        {tab === "insights" && <TextInsights />}
        {tab === "compare" && <CompareTexts />}
        {tab === "analyzer" && <Analyzer />}
        {tab === "voice" && <VoiceStudio />}
      </main>
    </div>
  );
}
