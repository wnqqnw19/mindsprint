import { useEffect, useRef, useState } from "react";
import { generate, check, type Level, type Operation } from "./engine";
type RecordItem = {
  kind: "speed" | "reaction";
  score: number;
  attempts: number;
  duration: number;
  date: string;
};
function read(): RecordItem[] {
  try {
    return JSON.parse(localStorage.getItem("ms-speed-records") || "[]");
  } catch {
    return [];
  }
}
export function SpeedTraining({ kind }: { kind: "speed" | "reaction" }) {
  const [records, setRecords] = useState(read),
    [duration, setDuration] = useState(60),
    [level, setLevel] = useState<Level>("Easy"),
    [op, setOp] = useState<Operation>("Mixed");
  const [phase, setPhase] = useState<
      "idle" | "running" | "waiting" | "ready" | "early" | "done"
    >("idle"),
    [remaining, setRemaining] = useState(60),
    [q, setQ] = useState(() => generate("math", "Easy", "Mixed")),
    [value, setValue] = useState(""),
    [score, setScore] = useState(0),
    [attempts, setAttempts] = useState(0),
    [feedback, setFeedback] = useState("");
  const deadline = useRef(0),
    signal = useRef(0),
    counts = useRef({ score: 0, attempts: 0 }),
    finished = useRef(false);
  function record(item: RecordItem) {
    setRecords((old) => [...old, item]);
  }
  useEffect(() => {
    try {
      localStorage.setItem("ms-speed-records", JSON.stringify(records));
      window.dispatchEvent(new Event("mindsprint:records"));
    } catch {}
  }, [records]);
  function finish() {
    if (finished.current) return;
    finished.current = true;
    setPhase("done");
    record({
      kind: "speed",
      ...counts.current,
      duration,
      date: new Date().toISOString(),
    });
  }
  useEffect(() => {
    if (phase !== "running") return;
    const tick = () => {
      const left = Math.max(
        0,
        Math.ceil((deadline.current - performance.now()) / 1000),
      );
      setRemaining(left);
      if (!left) finish();
    };
    const id = window.setInterval(tick, 100);
    return () => clearInterval(id);
  }, [phase, duration]);
  useEffect(() => {
    if (phase !== "waiting") return;
    const id = window.setTimeout(
      () => {
        signal.current = performance.now();
        setPhase("ready");
      },
      1500 + Math.random() * 3500,
    );
    return () => clearTimeout(id);
  }, [phase]);
  function start() {
    counts.current = { score: 0, attempts: 0 };
    finished.current = false;
    setScore(0);
    setAttempts(0);
    setFeedback("");
    setValue("");
    if (kind === "reaction") {
      setPhase("waiting");
      return;
    }
    setQ(generate("math", level, op));
    deadline.current = performance.now() + duration * 1000;
    setRemaining(duration);
    setPhase("running");
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (phase !== "running" || !value.trim()) return;
    if (performance.now() >= deadline.current) {
      finish();
      return;
    }
    const ok = check("math", q, value, []);
    counts.current.attempts++;
    counts.current.score += Number(ok);
    setScore(counts.current.score);
    setAttempts(counts.current.attempts);
    setFeedback(ok ? "Correct!" : `Answer: ${q.answer}`);
    setQ(generate("math", level, op));
    setValue("");
  }
  function react() {
    if (phase === "waiting") {
      setPhase("early");
      return;
    }
    if (phase !== "ready" || finished.current) return;
    finished.current = true;
    const ms = Math.round(performance.now() - signal.current);
    setScore(ms);
    record({
      kind: "reaction",
      score: ms,
      attempts: 1,
      duration: 0,
      date: new Date().toISOString(),
    });
    setPhase("done");
  }
  const matching = records.filter((r) => r.kind === kind),
    best =
      kind === "speed"
        ? Math.max(
            0,
            ...matching
              .filter((r) => r.duration === duration)
              .map((r) => r.score),
          )
        : matching.length
          ? Math.min(...matching.map((r) => r.score))
          : 0;
  return (
    <div className="speed-training">
      <h2>{kind === "speed" ? "Speed arithmetic" : "Reaction training"}</h2>
      <p>
        {kind === "speed"
          ? "Solve as many problems as possible before time expires."
          : "Wait for the signal, then click as quickly as possible."}
      </p>
      <div className="speed-record">
        Personal best:{" "}
        {best ? `${best} ${kind === "speed" ? "correct" : "ms"}` : "—"}
      </div>
      {phase === "idle" && (
        <>
          {kind === "speed" && (
            <div className="speed-settings">
              <label>
                Duration
                <select
                  value={duration}
                  onChange={(e) => setDuration(+e.target.value)}
                >
                  {[30, 60, 120].map((n) => (
                    <option key={n} value={n}>
                      {n} seconds
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Difficulty
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as Level)}
                >
                  {["Easy", "Medium", "Hard"].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Operation
                <select
                  value={op}
                  onChange={(e) => setOp(e.target.value as Operation)}
                >
                  {[
                    "Mixed",
                    "Addition",
                    "Subtraction",
                    "Multiplication",
                    "Division",
                  ].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <button className="primary" onClick={start}>
            Start training
          </button>
        </>
      )}
      {phase === "running" && (
        <>
          <div className="speed-metrics">
            <strong>{remaining}s remaining</strong>
            <strong>
              {score} correct / {attempts}
            </strong>
          </div>
          <progress max={duration} value={remaining} />
          <div className="question">{q.prompt} = ?</div>
          <form onSubmit={submit}>
            <input
              autoFocus
              aria-label="Answer"
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <button className="primary">Submit</button>
          </form>
          <p aria-live="polite">{feedback}</p>
        </>
      )}
      {(phase === "waiting" || phase === "ready") && (
        <button className={`reaction-pad ${phase}`} onClick={react}>
          {phase === "waiting" ? "Wait for green…" : "CLICK NOW!"}
        </button>
      )}
      {phase === "early" && (
        <>
          <h3>Too early!</h3>
          <p>Wait until the signal turns green.</p>
          <button className="primary" onClick={start}>
            Try again
          </button>
        </>
      )}
      {phase === "done" && (
        <>
          <h3>Session complete</h3>
          <div className="question">
            {score}
            {kind === "reaction" ? " ms" : ""}
          </div>
          {kind === "speed" && (
            <p>
              {attempts ? Math.round((score / attempts) * 100) : 0}% accuracy ·{" "}
              {attempts} attempts
            </p>
          )}
          <button className="primary" onClick={() => setPhase("idle")}>
            Train again
          </button>
        </>
      )}
      <details className="speed-history">
        <summary>Recent results ({matching.length})</summary>
        {matching
          .slice(-10)
          .reverse()
          .map((r, i) => (
            <p key={i}>
              {new Date(r.date).toLocaleDateString()} · {r.score}
              {kind === "reaction"
                ? " ms"
                : ` correct / ${r.attempts} in ${r.duration}s`}
            </p>
          ))}
      </details>
    </div>
  );
}
