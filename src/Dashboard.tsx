import { useEffect, useState, type ReactNode } from "react";
import { type Mode, modes } from "./engine";

const paths = {
  brain: "M12 18V5m0 1a3 3 0 0 0-6-1 4 4 0 0 0-2 7 4 4 0 0 0 4 6c2 0 4-1 4-3m0-9a3 3 0 0 1 6-1 4 4 0 0 1 2 7 4 4 0 0 1-4 6c-2 0-4-1-4-3m-6-4c2 0 3-1 3-3m9 3c-2 0-3-1-3-3m1 10 2 3",
  home: "m3 11 9-8 9 8M6 10v10h4v-6h4v6h4V10",
  trophy: "M8 3h8v6a4 4 0 0 1-8 0V3Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v7m-4 0h8",
  chart: "M5 20v-6m5 6V9m5 11V5m5 15V3",
  medal: "m7 3 5 7 5-7m-5 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  settings: "m9 3 1-1h4l1 3 3 1 3 1 1 4-2 2-1 3v3l-4 2-3-2-3 1-3-1-1-4-2-2 1-4 3-1 2-2V3Zm6 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  calc: "M5 3h14v18H5zM8 7h8M8 12h2m4 0h2m-8 5h2m4 0h2",
  layers: "m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  reverse: "m7 3-4 4 4 4M3 7h12a4 4 0 0 1 4 4m-2 10 4-4-4-4m4 4H9a4 4 0 0 1-4-4",
  book: "M12 6C9 3 5 3 2 5v14c3-2 7-2 10 1 3-3 7-3 10-1V5c-3-2-7-2-10 1Zm0 0v14",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  bolt: "m13 2-9 12h7l-1 8 10-12h-7l1-8Z",
  timer: "M9 2h6m-3 0v3m6 2 2-2m-8 4v5l3-2m5 1a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  sequence: "M5 17l5-8m4 0 5 8M9 6a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM2 19a3 3 0 1 0 6 0 3 3 0 0 0-6 0Zm14 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
  cards: "m10 5-8 3 4 12 7-2m1-15 8 3-4 14-8-3 4-14Zm2 8h.1",
  target: "M20 11a8 8 0 1 1-7-7m3 8a4 4 0 1 1-4-4m0 4 7-7m0-3v3h3",
  flame: "M12 2c2 5-2 6-1 10 2 0 4-2 4-4 4 3 5 6 4 9-1 3-4 5-7 5-5 0-8-3-8-7 0-3 2-6 4-8 0 2 1 3 2 3-1-4 1-6 2-8Z",
  lock: "M7 10V7a5 5 0 1 1 10 0v3m-12 0h14v11H5zM12 14v3",
  bell: "M5 17h14l-2-4V9A5 5 0 0 0 7 9v4l-2 4Zm5 3h4",
  user: "M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM3 21c0-8 18-8 18 0Z",
} as const;
type IconName = keyof typeof paths;
export function Icon({ name }: { name: IconName }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export type Training = Mode | "speed" | "reaction" | "sequence" | "matching";
export type Result = { mode: Mode; level: string; correct: boolean; seconds: number; date: string; completedSession?: boolean };
type Screen = "Train" | "Challenges" | "Analytics" | "Achievements" | "History" | "Settings";
const screens: [Screen, IconName][] = [["Train", "home"], ["Challenges", "trophy"], ["Analytics", "chart"], ["Achievements", "medal"], ["History", "clock"], ["Settings", "settings"]];
const filters = ["All", "Memory", "Math", "Speed", "Focus"] as const;
type Filter = typeof filters[number];
const training: { id: Training; name: string; icon: IconName; color: string; category: Filter; detail: string }[] = [
  { id: "math", name: "Mental Arithmetic", icon: "calc", color: "blue", category: "Math", detail: "Calculate quickly and accurately" },
  { id: "number", name: "Number Memory", icon: "layers", color: "cyan", category: "Memory", detail: "Memorize and recall numbers" },
  { id: "reverse", name: "Reverse Numbers", icon: "reverse", color: "violet", category: "Memory", detail: "Recall numbers in reverse order" },
  { id: "word", name: "Word Recall", icon: "book", color: "pink", category: "Memory", detail: "Remember a list of words" },
  { id: "visual", name: "Visual Memory", icon: "grid", color: "blue", category: "Memory", detail: "Memorize highlighted patterns" },
  { id: "speed", name: "Speed Math", icon: "bolt", color: "orange", category: "Speed", detail: "Solve as many as you can in time" },
  { id: "reaction", name: "Reaction", icon: "timer", color: "blue", category: "Speed", detail: "Test and improve your response time" },
  { id: "sequence", name: "Sequence", icon: "sequence", color: "violet", category: "Focus", detail: "Remember and reproduce the order" },
  { id: "matching", name: "Matching", icon: "cards", color: "violet", category: "Focus", detail: "Find all matching pairs" },
];
export function Badge({ icon, color }: { icon: IconName; color: string }) {
  return <span className={`icon-badge ${color}`}><Icon name={icon} /></span>;
}
export function TrainingTitle({ mode }: { mode: Mode }) {
  const item = training.find(({ id }) => id === mode)!;
  return <div className="training-title"><Badge {...item} /><div><h2>{item.name}</h2><p>{modes[mode].description}</p></div></div>;
}
export const day = (date: Date) => date.toLocaleDateString("en-CA");
function previousDay(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() - offset);
  return date;
}
type ExtraResult = { kind: Training; score: number; attempts?: number; date: string };
function readExtras(): ExtraResult[] {
  function read(key: string): ExtraResult[] {
    try {
      const records = JSON.parse(localStorage.getItem(key) ?? "[]");
      return Array.isArray(records) ? records : [];
    } catch { return []; }
  }
  return [
    ...read("ms-speed-records"),
    ...(["sequence", "matching"] as const).flatMap((kind) => read(`ms-advanced-${kind}`).map((record) => ({ ...record, kind }))),
  ];
}

export function Dashboard({ selected, onSelect, results, analytics, settings, children }: {
  selected: Training; onSelect: (mode: Training) => void; results: Result[];
  analytics: ReactNode; settings: ReactNode; children: ReactNode;
}) {
  const [screen, setScreen] = useState<Screen>("Train");
  const [filter, setFilter] = useState<Filter>("All");
  const [range, setRange] = useState(7);
  const [extras, setExtras] = useState(readExtras);
  useEffect(() => {
    const refresh = () => setExtras(readExtras());
    window.addEventListener("mindsprint:records", refresh);
    return () => window.removeEventListener("mindsprint:records", refresh);
  }, []);

  const today = day(new Date());
  const datedExtras = extras.map((record) => ({ ...record, localDay: day(new Date(record.date)) }));
  const todayRows = results.filter((record) => record.date === today);
  const todayExtras = datedExtras.filter((record) => record.localDay === today);
  const correct = results.filter((record) => record.correct).length;
  const speedCorrect = extras.reduce((sum, record) => sum + (record.kind === "speed" ? record.score : 0), 0);
  const speedAttempts = extras.reduce((sum, record) => sum + (record.kind === "speed" ? record.attempts ?? 0 : 0), 0);
  const attempts = results.length + speedAttempts;
  const accuracy = attempts ? Math.round((correct + speedCorrect) / attempts * 100) : 0;
  const activeDays = new Set([...results.map((record) => record.date), ...datedExtras.map((record) => record.localDay)]);
  let streak = 0;
  const start = activeDays.has(today) ? 0 : 1;
  while (activeDays.has(day(previousDay(start + streak)))) streak++;
  const completedToday = todayRows.length + todayExtras.length;
  const sessions = results.filter((record) => record.completedSession).length + extras.length;
  const challenges = [
    { label: "Complete 20 exercises", value: completedToday, goal: 20 },
    { label: "Get 15 correct answers", value: todayRows.filter((record) => record.correct).length + todayExtras.reduce((sum, record) => sum + (record.kind === "speed" ? record.score : 0), 0), goal: 15 },
    { label: "Try 3 different modes", value: new Set([...todayRows.map((record) => record.mode), ...todayExtras.map((record) => record.kind)]).size, goal: 3 },
  ];
  const awards: { name: string; icon: IconName; color: string; earned: boolean; condition: string }[] = [
    { name: "7-Day Streak", icon: "flame", color: "orange", earned: [...activeDays].some((startDay) => {
      const date = new Date(`${startDay}T12:00:00`);
      if (Number.isNaN(date.valueOf())) return false;
      return Array.from({ length: 7 }, (_, i) => { const next = new Date(date); next.setDate(next.getDate() - i); return activeDays.has(day(next)); }).every(Boolean);
    }), condition: "Train on seven consecutive days." },
    { name: "Century Club", icon: "trophy", color: "orange", earned: correct + speedCorrect >= 100, condition: "Give 100 correct answers." },
    { name: "High Accuracy", icon: "target", color: "violet", earned: attempts >= 10 && accuracy >= 90, condition: "Reach 90% accuracy over at least 10 answers." },
    { name: "Speed Master", icon: "bolt", color: "violet", earned: extras.some((record) => record.kind === "speed" && record.score >= 20), condition: "Solve 20 problems in one Speed Math session." },
  ];
  const chart = Array.from({ length: range }, (_, i) => {
    const date = previousDay(range - i - 1);
    const key = day(date);
    return { key, label: date.toLocaleDateString(undefined, { weekday: "short" }), count: results.filter((record) => record.date === key).length + datedExtras.filter((record) => record.localDay === key).length };
  });
  const chartMax = Math.max(1, ...chart.map(({ count }) => count));
  const showChallenges = <ul className="challenge-list">{challenges.map(({ label, value, goal }) => <li key={label}>
    <span className={value >= goal ? "check complete" : "check"} aria-hidden="true">{value >= goal ? "✓" : ""}</span>
    <span>{label}</span><span className="challenge-count">{Math.min(value, goal)} / {goal}</span>
  </li>)}</ul>;
  const showAwards = (details: boolean) => <ul className={`award-list ${details ? "award-details" : ""}`}>{awards.map(({ name, icon, color, earned, condition }) => <li key={name}>
    <Badge icon={earned ? icon : "lock"} color={earned ? color : "locked"} /><strong>{name}</strong>
    <span className={details ? "" : "sr-only"}>{earned ? "Earned" : "Locked"}{details && ` · ${condition}`}</span>
  </li>)}</ul>;

  return <div className="dashboard">
    <aside className="sidebar">
      <button className="brand" onClick={() => setScreen("Train")}><Icon name="brain" /><span><strong>MindSprint</strong><small>Brain Training</small></span></button>
      <nav aria-label="Dashboard">{screens.map(([name, icon]) => <button key={name} aria-current={screen === name ? "page" : undefined} onClick={() => setScreen(name)}><Icon name={icon} />{name}{name === "Challenges" && completedToday < 20 && <i />}</button>)}</nav>
      <button className="challenge-link" onClick={() => setScreen("Challenges")}><Icon name="trophy" /><strong>Daily Challenge</strong><span>Complete today's goals and keep your streak!</span><b aria-hidden="true">→</b></button>
    </aside>
    <main className="dashboard-main">
      <section className="hero" aria-labelledby="hero-title"><div className="hero-art" /><div className="hero-copy"><p>TRAIN YOUR BRAIN</p><h1 id="hero-title">Improve <em>Memory,</em><br />Focus &amp; Mental Math</h1><div>Short, fun exercises to keep your mind sharp.</div></div></section>
      <div className="summary-stats">
        <article><Badge icon="bolt" color="blue" /><div><small>Total Score</small><strong>{((correct + speedCorrect) * 10).toLocaleString()}</strong></div></article>
        <article><Badge icon="target" color="violet" /><div><small>Accuracy</small><strong>{attempts ? `${accuracy}%` : "—"}</strong></div></article>
        <article><Badge icon="flame" color="orange" /><div><small>Streak</small><strong>{streak} {streak === 1 ? "day" : "days"}</strong></div></article>
        <article><Badge icon="chart" color="cyan" /><div><small>Sessions</small><strong>{sessions}</strong></div></article>
      </div>
      <section className="training-board" hidden={screen !== "Train"}>
        <div className="section-heading"><h2>Choose a Training Mode</h2><div className="filters" aria-label="Filter training modes">{filters.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div></div>
        <div className="mode-grid">{training.filter(({ category, id }) => filter === "All" || category === filter || (filter === "Math" && id === "speed")).map((item) => <button key={item.id} className="mode-card" aria-pressed={selected === item.id} onClick={() => onSelect(item.id)}>
          <Badge {...item} /><span className="mode-copy"><strong>{item.name}</strong><small>{item.detail}</small></span><span className="play" aria-hidden="true">▶</span>
        </button>)}</div>
        {children}
      </section>
      {screen === "Challenges" && <section className="detail-panel"><h2>Today's Challenges</h2>{showChallenges}</section>}
      {screen === "Analytics" && <section className="detail-panel">{analytics}</section>}
      {screen === "Achievements" && <section className="detail-panel"><h2>Achievements</h2>{showAwards(true)}</section>}
      {screen === "History" && <section className="detail-panel"><h2>Training History</h2>{!results.length && !extras.length ? <p>Your completed exercises will appear here.</p> : <ul className="history-list">{[
        ...results.map((record) => ({ date: record.date, mode: record.mode, detail: record.correct ? "Correct" : "Incorrect" })),
        ...datedExtras.map((record) => ({ date: record.localDay, mode: record.kind, detail: record.kind === "reaction" ? `${record.score} ms` : `${record.score} points` })),
      ].reverse().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30).map((record, i) => <li key={i}><span>{training.find(({ id }) => id === record.mode)?.name}</span><span>{record.detail}</span><small>{record.date}</small></li>)}</ul>}</section>}
      {screen === "Settings" && <section className="detail-panel"><h2>Settings</h2>{settings}</section>}
    </main>
    <aside className="insights" aria-label="Training insights">
      <div className="quick-actions"><button aria-label="Today's challenges" onClick={() => setScreen("Challenges")}><Icon name="bell" /></button><button aria-label="Settings" onClick={() => setScreen("Settings")}><Icon name="user" /></button></div>
      <section className="goal-card"><h2><Badge icon="target" color="violet" />Daily Goal</h2><div className="goal-ring" style={{ "--goal": `${Math.min(completedToday / 20, 1) * 270}deg` } as React.CSSProperties}><span><strong>{Math.min(completedToday, 20)}</strong> / 20</span></div><p>{completedToday >= 20 ? "Daily goal complete!" : "Exercises completed"}</p></section>
      <section className="insight-card"><div className="rail-heading"><h2>Today's Challenges</h2><button aria-label="View today's challenges" onClick={() => setScreen("Challenges")}>›</button></div>{showChallenges}<progress aria-label="Daily exercise goal" max={20} value={completedToday} /></section>
      <section className="insight-card"><div className="rail-heading"><h2>Your Progress</h2><select aria-label="Progress date range" value={range} onChange={(event) => setRange(Number(event.target.value))}><option value={7}>Last 7 Days</option><option value={14}>Last 14 Days</option></select></div><div className="chart" aria-label="Exercises completed per day">{chart.map(({ key, label, count }, i) => <div key={key} className="chart-column" title={`${key}: ${count} exercises`}><div className="chart-track"><span style={{ height: count ? `${count / chartMax * 100}%` : 2 }} /></div><small>{range === 7 || i % 2 === 0 ? label : " "}</small></div>)}</div></section>
      <section className="insight-card"><div className="rail-heading"><h2>Achievements</h2><button onClick={() => setScreen("Achievements")}>View All</button></div>{showAwards(false)}</section>
    </aside>
  </div>;
}
