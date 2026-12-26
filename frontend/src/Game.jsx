import { useState } from "react";

const MEANINGS = ["Hello", "Thank you", "Water", "Friend", "Book", "Yes", "House"];
const BANK = {
  Spanish: ["es", "Hola|Gracias|Agua|Amigo|Libro|Sí|Casa"],
  French: ["fr", "Bonjour|Merci|Eau|Ami|Livre|Oui|Maison"],
  German: ["de", "Hallo|Danke|Wasser|Freund|Buch|Ja|Haus"],
  Italian: ["it", "Ciao|Grazie|Acqua|Amico|Libro|Sì|Casa"],
  Portuguese: ["pt", "Olá|Obrigado|Água|Amigo|Livro|Sim|Casa"],
  Dutch: ["nl", "Hallo|Dank je|Water|Vriend|Boek|Ja|Huis"],
  Turkish: ["tr", "Merhaba|Teşekkürler|Su|Arkadaş|Kitap|Evet|Ev"],
  Indonesian: ["id", "Halo|Terima kasih|Air|Teman|Buku|Ya|Rumah"],
  Russian: ["ru", "Привет|Спасибо|Вода|Друг|Книга|Да|Дом"],
  Urdu: ["ur", "سلام|شکریہ|پانی|دوست|کتاب|ہاں|گھر"],
  Arabic: ["ar", "مرحبا|شكرا|ماء|صديق|كتاب|نعم|بيت"],
  Hindi: ["hi", "नमस्ते|धन्यवाद|पानी|दोस्त|किताब|हाँ|घर"],
  Chinese: ["zh", "你好|谢谢|水|朋友|书|是|家"],
  Japanese: ["ja", "こんにちは|ありがとう|水|友達|本|はい|家"],
  Korean: ["ko", "안녕하세요|감사합니다|물|친구|책|네|집"],
};

const mix = (a) => [...a].sort(() => Math.random() - 0.5);

function makeRound() {
  return mix(MEANINGS.map((_, i) => i)).map((i) => ({
    i,
    options: mix([i, ...mix(MEANINGS.map((_, j) => j).filter((j) => j !== i)).slice(0, 3)]),
  }));
}

export function WordQuest() {
  const [lang, setLang] = useState("Spanish");
  const [round, setRound] = useState(makeRound);
  const [n, setN] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);

  const [code, list] = BANK[lang];
  const q = round[n];
  const word = q && list.split("|")[q.i];

  function restart(next = lang) {
    setLang(next); setRound(makeRound()); setN(0); setPick(null); setScore(0);
  }

  function choose(o) {
    if (pick !== null) return;
    setPick(o);
    if (o === q.i) setScore(score + 1);
  }

  function listen() {
    const u = new SpeechSynthesisUtterance(word);
    u.lang = code;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  return (
    <>
      <h2 className="ptitle">Word Quest</h2>
      <p className="psub">Learn everyday words. Pick the right meaning.</p>
      <div className="card">
        <select className="select" value={lang} onChange={(e) => restart(e.target.value)}>
          {Object.keys(BANK).map((l) => <option key={l}>{l}</option>)}
        </select>
        {q ? (
          <>
            <p className="meta">Question {n + 1} of {round.length}, score {score}</p>
            <h1 dir="auto" style={{ textAlign: "center", fontSize: 44 }}>{word}</h1>
            <div className="row"><button className="btn btn-ghost" onClick={listen}>Listen</button></div>
            {q.options.map((o) => (
              <button
                key={o}
                className="btn btn-ghost"
                style={{
                  width: "100%", marginTop: 10, justifyContent: "center",
                  borderColor: pick === null ? undefined : o === q.i ? "#22c55e" : o === pick ? "#ef4444" : undefined,
                }}
                onClick={() => choose(o)}
              >
                {MEANINGS[o]}
              </button>
            ))}
            {pick !== null && (
              <>
                <p>{pick === q.i ? "Correct!" : "It means: " + MEANINGS[q.i]}</p>
                <button className="btn btn-primary" onClick={() => { setN(n + 1); setPick(null); }}>Next</button>
              </>
            )}
          </>
        ) : (
          <>
            <h2 style={{ textAlign: "center" }}>You scored {score} out of {round.length}</h2>
            <button className="btn btn-primary" onClick={() => restart()}>Play again</button>
          </>
        )}
      </div>
    </>
  );
}
