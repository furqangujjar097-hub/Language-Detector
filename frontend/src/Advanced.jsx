import { useEffect, useState } from "react";
import { api } from "./api";

const detect = (text) => api("/detect", { method: "POST", body: { text } });
const pct = (p) => Math.round(p * 100);

export function LiveDetect() {
  const [text, setText] = useState("");
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    setRes(null); setErr("");
    if (text.trim().length < 4) return;
    let live = true;
    const t = setTimeout(() => {
      detect(text)
        .then((d) => live && setRes(d))
        .catch((e) => live && setErr(e.message));
    }, 700);
    return () => { live = false; clearTimeout(t); };
  }, [text]);

  return (
    <>
      <h2 className="ptitle">Live detection</h2>
      <p className="psub">The language appears while you type.</p>
      <div className="card">
        <textarea dir="auto" value={text} onChange={(e) => setText(e.target.value)} placeholder="Start typing..." />
        {err && <div className="alert err">{err}</div>}
        {res && res.is_unknown && <p className="meta">Not sure yet. Type a little more.</p>}
        {res && !res.is_unknown && res.top.map((x) => (
          <div key={x.name} style={{ marginTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>{x.name}</span><span>{pct(x.probability)}%</span>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: "rgba(127,127,127,.2)" }}>
              <div style={{ height: 8, borderRadius: 4, width: pct(x.probability) + "%", background: "linear-gradient(90deg,#4aa3ea,#7c5cff)", transition: "width .4s" }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

const SCRIPTS = [
  ["Latin", /\p{Script=Latin}/gu],
  ["Arabic / Urdu", /\p{Script=Arabic}/gu],
  ["Devanagari", /\p{Script=Devanagari}/gu],
  ["Cyrillic", /\p{Script=Cyrillic}/gu],
  ["Chinese characters", /\p{Script=Han}/gu],
];

export function TextInsights() {
  const [text, setText] = useState("");
  const words = text.toLowerCase().match(/[\p{L}\p{M}']+/gu) || [];
  const sentences = text.split(/[.!?\u06D4\u061F\u0964\u3002]+/).filter((s) => s.trim()).length;
  const count = {};
  words.filter((w) => w.length > 2).forEach((w) => { count[w] = (count[w] || 0) + 1; });
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const scripts = SCRIPTS.map(([n, r]) => [n, (text.match(r) || []).length]).filter((x) => x[1]);
  const stats = [
    ["Words", words.length],
    ["Characters", [...text].length],
    ["Sentences", sentences],
    ["Reading time", words.length ? Math.ceil(words.length / 200) + " min" : "0 min"],
  ];

  return (
    <>
      <h2 className="ptitle">Text insights</h2>
      <p className="psub">Counts, writing systems and most used words.</p>
      <div className="card">
        <textarea dir="auto" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your text..." />
      </div>
      <div className="card">
        <table className="tbl"><tbody>
          {stats.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}
          {scripts.map(([k, v]) => <tr key={k}><td>{k} letters</td><td>{v}</td></tr>)}
          {top.map(([k, v]) => <tr key={k}><td dir="auto">"{k}"</td><td>used {v} times</td></tr>)}
        </tbody></table>
      </div>
    </>
  );
}

export function CompareTexts() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true); setOut("");
    try {
      const [x, y] = await Promise.all([detect(a), detect(b)]);
      if (x.is_unknown || y.is_unknown) setOut("One text is too unclear. Add more words.");
      else {
        const n = x.top[0].name, m = y.top[0].name;
        setOut(n === m ? "Same language: " + n : "Different languages: " + n + " and " + m);
      }
    } catch (e) {
      setOut(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="ptitle">Compare texts</h2>
      <p className="psub">Check whether two texts are in the same language.</p>
      <div className="card">
        <textarea dir="auto" value={a} onChange={(e) => { setA(e.target.value); setOut(""); }} placeholder="First text" />
        <textarea dir="auto" style={{ marginTop: 14 }} value={b} onChange={(e) => { setB(e.target.value); setOut(""); }} placeholder="Second text" />
        <div className="row">
          <button className="btn btn-primary" disabled={busy || !a.trim() || !b.trim()} onClick={run}>
            {busy ? "Comparing..." : "Compare"}
          </button>
        </div>
        {out && <p>{out}</p>}
      </div>
    </>
  );
}
