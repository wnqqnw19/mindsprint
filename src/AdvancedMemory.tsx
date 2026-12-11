import { useEffect, useState } from "react";
type Kind = "sequence" | "matching";
type RecordScore = { level: number; score: number; date: string };
const symbols = ["●", "▲", "■", "◆", "★", "☀", "☾", "♥"];
function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
export function AdvancedMemory({ kind }: { kind: Kind }) {
  const key = `ms-advanced-${kind}`;
  const [records, setRecords] = useState<RecordScore[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  });
  const [level, setLevel] = useState(0),
    [phase, setPhase] = useState<"idle" | "show" | "play" | "done">("idle"),
    [sequence, setSequence] = useState<number[]>([]),
    [step, setStep] = useState(0),
    [entered, setEntered] = useState<number[]>([]),
    [deck, setDeck] = useState<string[]>([]),
    [open, setOpen] = useState<number[]>([]),
    [matched, setMatched] = useState<number[]>([]),
    [moves, setMoves] = useState(0),
    [score, setScore] = useState(0);
  function finish(value: number) {
    setScore(value);
    setPhase("done");
    setRecords((r) => [
      ...r,
      { level, score: value, date: new Date().toISOString() },
    ]);
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(records));
      window.dispatchEvent(new Event("mindsprint:records"));
    } catch {}
  }, [key, records]);
  useEffect(() => {
    if (phase !== "show") return;
    const t = window.setTimeout(
      () => {
        if (step >= sequence.length * 2 - 1) setPhase("play");
        else setStep((s) => s + 1);
      },
      step % 2 === 0 ? 600 : 250,
    );
    return () => clearTimeout(t);
  }, [phase, step, sequence]);
  useEffect(() => {
    if (kind !== "matching" || phase !== "play" || open.length !== 2) return;
    const t = window.setTimeout(() => {
      if (deck[open[0]] === deck[open[1]]) {
        const next = [...matched, ...open];
        setMatched(next);
        if (next.length === deck.length) finish(moves);
      }
      setOpen([]);
    }, 650);
    return () => clearTimeout(t);
  }, [kind, phase, open, deck, matched, moves]);
  function start() {
    setEntered([]);
    setOpen([]);
    setMatched([]);
    setMoves(0);
    setStep(0);
    if (kind === "sequence") {
      setSequence(
        Array.from({ length: [4, 6, 9][level] }, () =>
          Math.floor(Math.random() * 16),
        ),
      );
      setPhase("show");
    } else {
      const a = symbols.slice(0, [4, 6, 8][level]);
      setDeck(shuffle([...a, ...a]));
      setPhase("play");
    }
  }
  function tap(i: number) {
    if (phase !== "play") return;
    if (kind === "sequence") {
      const n = entered.length;
      if (sequence[n] !== i) {
        finish(n);
        return;
      }
      setEntered([...entered, i]);
      if (n + 1 === sequence.length) finish(n + 1);
    } else {
      if (open.length === 2 || open.includes(i) || matched.includes(i)) return;
      if (open.length === 1) setMoves((m) => m + 1);
      setOpen((o) => [...o, i]);
    }
  }
  const scores = records.filter((r) => r.level === level).map((r) => r.score);
  const best = scores.length
    ? kind === "sequence"
      ? Math.max(...scores)
      : Math.min(...scores)
    : null;
  return (
    <div className="advanced-memory">
      <h2>{kind === "sequence" ? "Sequence memory" : "Memory matching"}</h2>
      <p>
        {kind === "sequence"
          ? "Watch the tiles light up, then repeat their exact order."
          : "Reveal two cards at a time and find every matching pair."}
      </p>
      <div className="controls">
        <select
          aria-label="Difficulty"
          disabled={phase === "show" || phase === "play"}
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
        >
          {["Easy", "Medium", "Hard"].map((l, i) => (
            <option key={l} value={i}>
              {l}
            </option>
          ))}
        </select>
        <span>
          Personal best:{" "}
          {best === null
            ? "—"
            : `${best} ${kind === "sequence" ? "tiles" : "moves"}`}
        </span>
      </div>
      {phase === "idle" ? (
        <div className="actions">
          <button className="primary" onClick={start}>
            Start training
          </button>
        </div>
      ) : phase === "done" ? (
        <>
          <h3>Session complete</h3>
          <div className="question">
            {score}
            {kind === "sequence" ? ` / ${sequence.length}` : " moves"}
          </div>
          <button className="primary" onClick={start}>
            Train again
          </button>
        </>
      ) : (
        <>
          <p>
            {kind === "sequence"
              ? phase === "show"
                ? "Watch carefully…"
                : `Repeat the sequence · ${entered.length}/${sequence.length}`
              : `${matched.length / 2}/${deck.length / 2} pairs · ${moves} moves`}
          </p>
          <div className="tiles advanced-grid">
            {Array.from(
              { length: kind === "sequence" ? 16 : deck.length },
              (_, i) => {
                const visible =
                  kind === "matching" &&
                  (open.includes(i) || matched.includes(i));
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={
                      visible ? `Card ${i + 1}: ${deck[i]}` : `Tile ${i + 1}`
                    }
                    disabled={
                      phase === "show" ||
                      (kind === "matching" &&
                        (matched.includes(i) ||
                          open.length === 2 ||
                          open.includes(i)))
                    }
                    className={
                      kind === "sequence" &&
                      phase === "show" &&
                      step % 2 === 0 &&
                      sequence[Math.floor(step / 2)] === i
                        ? "lit"
                        : visible
                          ? "revealed"
                          : ""
                    }
                    onClick={() => tap(i)}
                  >
                    {kind === "matching" ? (visible ? deck[i] : "?") : ""}
                  </button>
                );
              },
            )}
          </div>
          <button onClick={() => setPhase("idle")}>Cancel session</button>
        </>
      )}
      <p>Completed sessions: {records.length}</p>
    </div>
  );
}
