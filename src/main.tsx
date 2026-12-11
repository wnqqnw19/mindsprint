import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  generate,
  check,
  modes,
  type Mode,
  type Level,
  type Operation,
  type Question,
} from "./engine";
import "./style.css";
import { AdvancedMemory } from "./AdvancedMemory";
import { SpeedTraining } from "./SpeedTraining";
type Result = {
  mode: Mode;
  level: Level;
  correct: boolean;
  seconds: number;
  date: string;
};
type Phase = "idle" | "show" | "answer" | "feedback" | "done";
function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}
const day = (date: Date) => date.toLocaleDateString("en-CA");
function App() {
  const [mode, setMode] = useState<Mode>("math"),
    [page, setPage] = useState<
      "train" | "progress" | "speed" | "reaction" | "sequence" | "matching"
    >("train"),
    [level, setLevel] = useState<Level>("Easy"),
    [op, setOp] = useState<Operation>("Mixed");
  const [adaptive, setAdaptive] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle"),
    [q, setQ] = useState<Question | null>(null),
    [round, setRound] = useState(0),
    [session, setSession] = useState(0),
    [value, setValue] = useState(""),
    [tiles, setTiles] = useState<number[]>([]),
    [remaining, setRemaining] = useState(5),
    [ok, setOk] = useState(false),
    [started, setStarted] = useState(0);
  const [results, setResults] = useState<Result[]>(() =>
      load("ms-results", []),
    ),
    [theme, setTheme] = useState<"light" | "dark">(() =>
      load("ms-theme", "light"),
    );
  useEffect(() => save("ms-results", results), [results]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save("ms-theme", theme);
  }, [theme]);
  useEffect(() => {
    if (phase !== "show") return;
    const timer = window.setTimeout(() => {
      if (remaining <= 1) {
        setPhase("answer");
        setStarted(Date.now());
      } else setRemaining(remaining - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [phase, remaining]);
  const total = results.length,
    correct = results.filter((r) => r.correct).length,
    today = results.filter((r) => r.date === day(new Date())).length;
  let best = 0,
    streak = 0;
  for (const r of results) {
    streak = r.correct ? streak + 1 : 0;
    best = Math.max(best, streak);
  }
  function next(n: number) {
    let target = level;
    if (adaptive && n > 1) {
      const recent = results.filter((r) => r.mode === mode).slice(-3);
      if (recent.length === 3) {
        const levels: Level[] = ["Easy", "Medium", "Hard"];
        const delta = recent.every((r) => r.correct)
          ? 1
          : recent.filter((r) => !r.correct).length >= 2
            ? -1
            : 0;
        target =
          levels[Math.max(0, Math.min(2, levels.indexOf(level) + delta))];
        setLevel(target);
      }
    }
    setRound(n);
    setQ(generate(mode, target, op));
    setValue("");
    setTiles([]);
    setRemaining(mode === "word" ? 7 : 5);
    setStarted(Date.now());
    setPhase(mode === "math" ? "answer" : "show");
  }
  function navigate(m: Mode) {
    setMode(m);
    setPage("train");
    setPhase("idle");
    setRound(0);
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q || phase !== "answer" || (mode !== "visual" && !value.trim()))
      return;
    const result = check(mode, q, value, tiles);
    setOk(result);
    setSession((s) => s + Number(result));
    setResults((r) => [
      ...r,
      {
        mode,
        level,
        correct: result,
        seconds: (Date.now() - started) / 1000,
        date: day(new Date()),
      },
    ]);
    setPhase("feedback");
  }
  function grid(reveal: boolean) {
    return (
      <div className="tiles">
        {Array.from({ length: 16 }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Tile ${i + 1}`}
            aria-pressed={!reveal && tiles.includes(i)}
            disabled={reveal}
            className={
              (reveal ? q?.tiles.includes(i) : tiles.includes(i)) ? "lit" : ""
            }
            onClick={() =>
              setTiles((t) =>
                t.includes(i) ? t.filter((x) => x !== i) : [...t, i],
              )
            }
          />
        ))}
      </div>
    );
  }
  return (
    <main>
      <header>
        <div className="brand">
          <span className="logo">✦</span>
          <div>
            <h1>MindSprint</h1>
            <p>Train your brain, one day at a time.</p>
          </div>
        </div>
        <button
          onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        >
          {theme === "light" ? "☾ Dark" : "☀ Light"}
        </button>
      </header>
      <section className="stats">
        {[
          ["Total score", correct * 10],
          ["Accuracy", total ? `${Math.round((correct / total) * 100)}%` : "—"],
          ["Best streak", best],
        ].map(([label, v]) => (
          <article key={label}>
            <small>{label}</small>
            <strong>{v}</strong>
          </article>
        ))}
      </section>
      <nav>
        {(Object.keys(modes) as Mode[]).map((m) => (
          <button
            key={m}
            className={page === "train" && mode === m ? "active" : ""}
            onClick={() => navigate(m)}
          >
            {modes[m].name}
          </button>
        ))}
        <button
          className={page === "speed" ? "active" : ""}
          onClick={() => {
            setPage("speed");
            setPhase("idle");
          }}
        >
          Speed math
        </button>
        <button
          className={page === "reaction" ? "active" : ""}
          onClick={() => {
            setPage("reaction");
            setPhase("idle");
          }}
        >
          Reaction
        </button>
        <button
          className={page === "sequence" ? "active" : ""}
          onClick={() => {
            setPage("sequence");
            setPhase("idle");
          }}
        >
          Sequence
        </button>
        <button
          className={page === "matching" ? "active" : ""}
          onClick={() => {
            setPage("matching");
            setPhase("idle");
          }}
        >
          Matching
        </button>
        <button
          className={page === "progress" ? "active" : ""}
          onClick={() => {
            setPage("progress");
            setPhase("idle");
          }}
        >
          Progress
        </button>
      </nav>
      <section className="panel">
        {page === "sequence" || page === "matching" ? (
          <AdvancedMemory key={page} kind={page} />
        ) : page === "speed" || page === "reaction" ? (
          <SpeedTraining key={page} kind={page} />
        ) : page === "progress" ? (
          <>
            <h2>Your progress</h2>
            <p>
              {total} exercises completed · {correct} correct
            </p>
            <div className="reports">
              {(Object.keys(modes) as Mode[]).map((m) => {
                const rows = results.filter((r) => r.mode === m),
                  c = rows.filter((r) => r.correct).length;
                return (
                  <article key={m}>
                    <h3>{modes[m].name}</h3>
                    <p>
                      {rows.length} attempts ·{" "}
                      {rows.length ? Math.round((c / rows.length) * 100) : 0}%
                      accuracy
                    </p>
                    <progress max={Math.max(rows.length, 1)} value={c} />
                    <p>
                      Average response:{" "}
                      {rows.length
                        ? (
                            rows.reduce((s, r) => s + r.seconds, 0) /
                            rows.length
                          ).toFixed(1)
                        : "—"}{" "}
                      s
                    </p>
                  </article>
                );
              })}
            </div>
            <button
              onClick={() => {
                if (window.confirm("Delete all training history?"))
                  setResults([]);
              }}
            >
              Reset progress
            </button>
          </>
        ) : (
          <>
            <div className="controls">
              <span>
                {phase === "idle" ? "Practice mode" : `Round ${round} / 10`}
              </span>
              <select
                aria-label="Difficulty"
                value={level}
                disabled={phase !== "idle"}
                onChange={(e) => setLevel(e.target.value as Level)}
              >
                {["Easy", "Medium", "Hard"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            {phase === "idle" && (
              <>
                <div className="symbol">{modes[mode].icon}</div>
                <h2>{modes[mode].name}</h2>
                <p>{modes[mode].description}</p>
                {mode === "math" && (
                  <select
                    aria-label="Operation"
                    value={op}
                    onChange={(e) => setOp(e.target.value as Operation)}
                  >
                    {[
                      "Mixed",
                      "Addition",
                      "Subtraction",
                      "Multiplication",
                      "Division",
                    ].map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                )}
                <label className="adaptive">
                  <input
                    type="checkbox"
                    checked={adaptive}
                    onChange={(e) => setAdaptive(e.target.checked)}
                  />{" "}
                  Adaptive difficulty
                </label>
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => {
                      setSession(0);
                      next(1);
                    }}
                  >
                    Start training →
                  </button>
                </div>
                <p>10 rounds per session</p>
              </>
            )}
            {phase === "show" && (
              <>
                <p>
                  Memorize the{" "}
                  {mode === "visual" ? "highlighted tiles" : "sequence"}
                </p>
                {mode === "visual" ? (
                  grid(true)
                ) : (
                  <div className="question">{q?.prompt}</div>
                )}
                <p>{remaining} seconds remaining</p>
                <progress max={mode === "word" ? 7 : 5} value={remaining} />
                <div className="actions">
                  <button
                    onClick={() => {
                      setPhase("answer");
                      setStarted(Date.now());
                    }}
                  >
                    I'm ready
                  </button>
                </div>
              </>
            )}
            {phase === "answer" && (
              <>
                <p>
                  {mode === "math"
                    ? "Calculate the answer"
                    : "Recall from memory"}
                </p>
                {mode === "visual" ? (
                  grid(false)
                ) : (
                  <div className="question">
                    {mode === "math" ? `${q?.prompt} = ?` : "? ? ?"}
                  </div>
                )}
                <form onSubmit={submit}>
                  {mode !== "visual" && (
                    <input
                      autoFocus
                      key={round}
                      aria-label="Your answer"
                      autoComplete="off"
                      inputMode={mode === "word" ? "text" : "numeric"}
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder={
                        mode === "word"
                          ? "Words separated by spaces"
                          : "Your answer"
                      }
                    />
                  )}
                  <button className="primary" type="submit">
                    Submit
                  </button>
                </form>
                <p>Current streak: {streak}</p>
              </>
            )}
            {phase === "feedback" && (
              <>
                <h2 className={ok ? "good" : "bad"}>
                  {ok ? "✓ Correct!" : "Not quite"}
                </h2>
                <p>
                  {ok
                    ? "+10 points"
                    : mode === "visual"
                      ? "Correct pattern:"
                      : `Correct answer: ${q?.answer}`}
                </p>
                {mode === "visual" && grid(true)}
                <button
                  className="primary"
                  onClick={() =>
                    round === 10 ? setPhase("done") : next(round + 1)
                  }
                >
                  {round === 10 ? "See results" : "Next round →"}
                </button>
              </>
            )}
            {phase === "done" && (
              <>
                <h2>Session complete!</h2>
                <div className="question">{session}/10</div>
                <p>{session * 10}% accuracy</p>
                <button
                  className="primary"
                  onClick={() => {
                    setPhase("idle");
                    setRound(0);
                  }}
                >
                  Train again
                </button>
              </>
            )}
          </>
        )}
      </section>
      <footer>
        <span>Daily goal · {Math.min(today, 20)}/20 exercises</span>
        <progress max={20} value={Math.min(today, 20)} />
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
