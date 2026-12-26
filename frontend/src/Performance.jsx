import M from "./metrics.json";

const pct = (v) => (v * 100).toFixed(2) + "%";

export function Performance() {
  return (
    <>
      <h2 className="ptitle">Model performance</h2>
      <p className="psub">Measured on {M.test} test texts, after training on {M.train} texts.</p>
      <div className="card">
        <table className="tbl"><tbody>
          <tr><td>Accuracy</td><td>{pct(M.accuracy)}</td></tr>
          <tr><td>Precision (macro)</td><td>{pct(M.precision)}</td></tr>
          <tr><td>Recall (macro)</td><td>{pct(M.recall)}</td></tr>
          <tr><td>F1 score (macro)</td><td>{pct(M.f1)}</td></tr>
        </tbody></table>
      </div>
      <div className="card" style={{ overflowX: "auto" }}>
        <h3>Per language</h3>
        <table className="tbl">
          <thead><tr><th>Language</th><th>Precision</th><th>Recall</th><th>F1</th><th>Texts</th></tr></thead>
          <tbody>
            {M.rows.map((r) => (
              <tr key={r.name}><td>{r.name}</td><td>{pct(r.p)}</td><td>{pct(r.r)}</td><td>{pct(r.f)}</td><td>{r.n}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card" style={{ overflowX: "auto" }}>
        <h3>Confusion matrix</h3>
        <p className="meta">Rows are the true language, columns are the prediction.</p>
        <table className="tbl">
          <thead><tr><th></th>{M.labels.map((l) => <th key={l}>{l}</th>)}</tr></thead>
          <tbody>
            {M.matrix.map((row, i) => (
              <tr key={M.labels[i]}>
                <th>{M.labels[i]}</th>
                {row.map((v, j) => {
                  const share = v / Math.max(1, row.reduce((a, b) => a + b, 0));
                  return <td key={j} style={{ textAlign: "center", background: `rgba(124,92,255,${share})` }}>{v}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
