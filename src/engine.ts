export type Mode = "math" | "number" | "reverse" | "word" | "visual";
export type Level = "Easy" | "Medium" | "Hard";
export type Operation =
  | "Mixed"
  | "Addition"
  | "Subtraction"
  | "Multiplication"
  | "Division";
export type Question = { prompt: string; answer: string; tiles: number[] };
export const modes: Record<
  Mode,
  { name: string; icon: string; description: string }
> = {
  math: {
    name: "Mental arithmetic",
    icon: "±",
    description: "Calculate accurately without a calculator.",
  },
  number: {
    name: "Number memory",
    icon: "123",
    description: "Recall digits in their original order.",
  },
  reverse: {
    name: "Reverse numbers",
    icon: "321",
    description: "Memorize digits and enter them in reverse order.",
  },
  word: {
    name: "Word recall",
    icon: "Aa",
    description: "Remember a sequence of English words.",
  },
  visual: {
    name: "Visual memory",
    icon: "▦",
    description: "Recall the positions of highlighted tiles.",
  },
};
const words =
  "apple river moon chair ocean green cloud tiger stone bread music forest lemon star garden train pencil glass horse book flower beach coffee mountain clock orange window silver".split(
    " ",
  );
const rand = (a: number, b: number) =>
  a + Math.floor(Math.random() * (b - a + 1));
function sample<T>(items: T[], n: number): T[] {
  const pool = [...items];
  return Array.from(
    { length: n },
    () => pool.splice(rand(0, pool.length - 1), 1)[0],
  );
}
export function generate(
  mode: Mode,
  level: Level,
  operation: Operation,
): Question {
  const d = ["Easy", "Medium", "Hard"].indexOf(level);
  let prompt = "",
    answer = "",
    tiles: number[] = [];
  if (mode === "number")
    prompt = answer =
      String(rand(1, 9)) +
      Array.from({ length: [3, 5, 8][d] }, () => rand(0, 9)).join("");
  if (mode === "reverse") {
    prompt =
      String(rand(1, 9)) +
      Array.from({ length: [3, 5, 8][d] }, () => rand(0, 9)).join("");
    answer = prompt.split("").reverse().join("");
  }
  if (mode === "word") {
    const list = sample(words, [3, 5, 7][d]);
    prompt = list.join(" · ");
    answer = list.join(" ");
  }
  if (mode === "visual")
    tiles = sample(
      Array.from({ length: 16 }, (_, i) => i),
      [3, 5, 7][d],
    );
  if (mode === "math") {
    const op =
      operation === "Mixed"
        ? sample(
            ["Addition", "Subtraction", "Multiplication", "Division"],
            1,
          )[0]
        : operation;
    let a = rand(2, [20, 99, 999][d]),
      b = rand(2, [10, 30, 99][d]);
    if (op === "Addition") {
      prompt = `${a} + ${b}`;
      answer = String(a + b);
    }
    if (op === "Subtraction") {
      prompt = `${Math.max(a, b)} − ${Math.min(a, b)}`;
      answer = String(Math.abs(a - b));
    }
    if (op === "Multiplication") {
      a = rand(2, [9, 19, 49][d]);
      b = rand(2, [9, 12, 29][d]);
      prompt = `${a} × ${b}`;
      answer = String(a * b);
    }
    if (op === "Division") {
      a = rand(2, [10, 20, 50][d]);
      b = rand(2, [9, 12, 25][d]);
      prompt = `${a * b} ÷ ${b}`;
      answer = String(a);
    }
  }
  return { prompt, answer, tiles };
}
export function check(
  mode: Mode,
  q: Question,
  value: string,
  tiles: number[],
): boolean {
  if (mode === "visual")
    return (
      tiles.length === q.tiles.length && tiles.every((t) => q.tiles.includes(t))
    );
  if (!value.trim()) return false;
  if (mode === "math")
    return /^\d+$/.test(value.trim()) && Number(value) === Number(q.answer);
  if (mode === "number" || mode === "reverse")
    return value.replace(/\s/g, "") === q.answer;
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[,;\s]+/g, " ") === q.answer
  );
}
