const PLANS = [
  ["Free", "PKR 0", ["Language detection", "Translation", "Word Quest game"]],
  ["Pro", "PKR 499 / month", ["Everything in Free", "Longer documents", "Downloadable reports"]],
  ["Business", "PKR 2,999 / month", ["Everything in Pro", "API access", "Team accounts"]],
];

export function Pricing() {
  return (
    <>
      <h2 className="ptitle">Pricing</h2>
      <p className="psub">Proposed plans. Payments are not active yet.</p>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        {PLANS.map(([name, price, items]) => (
          <div className="card" key={name}>
            <h3>{name}</h3>
            <h2>{price}</h2>
            <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
    </>
  );
}
