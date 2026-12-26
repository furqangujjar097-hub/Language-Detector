import { useState } from "react";
import { Upload, Sparkles, Download, Volume2, Mic, Square, Loader2 } from "lucide-react";
import { api } from "./api";
import { LANGS } from "./data";

export function Analyzer() {
  const [text, setText] = useState("");
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function readFile(e) {
    const f = e.target.files[0];
    if (f) setText((await f.text()).slice(0, 5000));
  }

  async function run() {
    const parts = text.split(/(?<=[.!?\u06D4\u061F\u0964\u3002])\s*|\n+/)
      .map((s) => s.trim()).filter(Boolean).slice(0, 40);
    setBusy(true); setErr(""); setRows([]);
    try {
      const out = [];
      for (const s of parts) {
        const d = await api("/detect", { method: "POST", body: { text: s } });
        out.push({
          s,
          lang: d.is_unknown ? "Unknown" : d.top[0].name,
          p: d.is_unknown ? 0 : Math.round(d.top[0].probability * 100),
        });
      }
      setRows(out);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const csv = "\uFEFFSentence,Language,Confidence\n" +
      rows.map((r) => [q(r.s), q(r.lang), r.p + "%"].join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "lexova-report.csv";
    a.click();
  }

  const mix = {};
  rows.forEach((r) => { mix[r.lang] = (mix[r.lang] || 0) + 1; });

  return (
    <>
      <h2 className="ptitle">Document analyzer</h2>
      <p className="psub">Find every language in a mixed text or a .txt file, sentence by sentence.</p>
      <div className="card">
        <textarea dir="auto" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste mixed-language text..." />
        <div className="row">
          <label className="btn btn-ghost"><Upload size={16} /> Upload .txt
            <input type="file" accept=".txt" hidden onChange={readFile} />
          </label>
          <button className="btn btn-primary" disabled={busy || !text.trim()} onClick={run}>
            {busy ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />} Analyze
          </button>
        </div>
        {err && <div className="alert err">{err}</div>}
      </div>
      {rows.length > 0 && (
        <div className="card fade">
          <div className="chips" style={{ marginTop: 0 }}>
            {Object.entries(mix).map(([k, n]) => (
              <span key={k} className="badge">{k}: {Math.round((n / rows.length) * 100)}%</span>
            ))}
          </div>
          <table className="tbl">
            <thead><tr><th>Sentence</th><th>Language</th><th>Confidence</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}><td dir="auto">{r.s}</td><td>{r.lang}</td><td>{r.p}%</td></tr>
              ))}
            </tbody>
          </table>
          <div className="row">
            <span className="meta">{rows.length} sentences</span>
            <button className="btn btn-ghost" onClick={download}><Download size={16} /> Download report</button>
          </div>
        </div>
      )}
    </>
  );
}

export function VoiceStudio() {
  const [code, setCode] = useState("en");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [msg, setMsg] = useState("");

  function speak() {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = code;
    const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith(code));
    setMsg(v ? "" : "Your computer may not have a voice for this language.");
    if (v) u.voice = v;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  function dictate() {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return setMsg("Voice typing works in Chrome or Edge.");
    const r = new R();
    r.lang = code;
    r.onresult = (e) => setText((t) => (t + " " + e.results[0][0].transcript).trim());
    r.onerror = () => setMsg("Could not hear you. Allow the microphone and try again.");
    r.onend = () => setListening(false);
    setMsg(""); setListening(true); r.start();
  }

  return (
    <>
      <h2 className="ptitle">Voice studio</h2>
      <p className="psub">Speak to type, or listen to any text. Choose the language first.</p>
      <div className="card">
        <select className="select" value={code} onChange={(e) => setCode(e.target.value)}>
          {LANGS.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
        </select>
        <textarea dir="auto" style={{ marginTop: 14 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type, paste or speak..." />
        <div className="row">
          <button className="btn btn-ghost" onClick={dictate} disabled={listening}>
            {listening ? <Square size={16} /> : <Mic size={16} />} {listening ? "Listening..." : "Speak"}
          </button>
          <button className="btn btn-primary" onClick={speak} disabled={!text.trim()}><Volume2 size={16} /> Listen</button>
        </div>
        {msg && <div className="alert err">{msg}</div>}
      </div>
    </>
  );
}
