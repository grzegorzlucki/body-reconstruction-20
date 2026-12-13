export type TimerSettings = {
  prepare: number;
  move1: number;
  hold: number;
  move2: number;
  reps: number;
  sets: number;
  rest: number;
  sound: boolean;
  unilateral?: boolean;
  sidePrepare?: number;
  firstSide?: "L" | "P";
  move1Label?: string;
  holdLabel?: string;
  move2Label?: string;
};
export const timerDefaults: TimerSettings = {
  prepare: 5,
  move1: 3,
  hold: 1,
  move2: 3,
  reps: 8,
  sets: 3,
  rest: 90,
  sound: true,
  unilateral: false,
  sidePrepare: 5,
  firstSide: "L",
};
export const timerFields = [
  ["prepare", "Przygotowanie przed pierwszą serią", 0, 3600],
  ["move1", "Góra", 0, 3600],
  ["hold", "Pauza", 0, 3600],
  ["move2", "Dół", 0, 3600],
  ["reps", "Powtórzenia w serii", 1, 100],
  ["sets", "Liczba serii", 1, 100],
  ["rest", "Przerwa między seriami", 0, 3600],
] as const;
export function validTimer(s: TimerSettings) {
  return (
    timerFields.every(
      ([key, , min, max]) =>
        Number.isInteger(s[key]) && s[key] >= min && s[key] <= max,
    ) &&
    s.move1 + s.hold + s.move2 > 0 &&
    typeof s.sound === "boolean" &&
    [s.move1Label, s.holdLabel, s.move2Label].every(label => label === undefined || (typeof label === "string" && label.length <= 60)) &&
    (s.unilateral === undefined || typeof s.unilateral === "boolean") &&
    (s.sidePrepare === undefined || (Number.isInteger(s.sidePrepare) && s.sidePrepare >= 0 && s.sidePrepare <= 3600)) &&
    (s.firstSide === undefined || s.firstSide === "L" || s.firstSide === "P")
  );
}
export function totalSeconds(s: TimerSettings) {
  return (
    s.prepare +
    ((s.move1 + s.hold + s.move2) * s.reps * (s.unilateral ? 2 : 1) +
      (s.unilateral ? (s.sidePrepare ?? 5) : 0)) * s.sets +
    s.rest * (s.sets - 1)
  );
}
export function timerPosition(s: TimerSettings, elapsed: number) {
  const firstSide = s.unilateral ? (s.firstSide ?? "L") : "both";
  const secondSide = firstSide === "L" ? "P" : "L";
  const total = totalSeconds(s);
  let t = Math.max(0, elapsed);
  if (t >= total)
    return {
      phase: "Koniec",
      kind: "done",
      remaining: 0,
      set: s.sets,
      rep: s.reps,
      side: "both",
    };
  if (t < s.prepare)
    return {
      phase: "Przygotowanie",
      kind: "prepare",
      remaining: Math.ceil(s.prepare - t),
      set: 1,
      rep: 1,
      side: firstSide,
    };
  t -= s.prepare;
  const repTime = s.move1 + s.hold + s.move2;
  const sideTime = repTime * s.reps;
  const sidePrepare = s.unilateral ? (s.sidePrepare ?? 5) : 0;
  const workTime = sideTime * (s.unilateral ? 2 : 1) + sidePrepare;
  const blockTime = workTime + s.rest;
  const set = Math.floor(t / blockTime) + 1;
  t %= blockTime;
  if (t >= workTime) {
    const restRemaining = blockTime - t;
    const preparation = Math.min(5, s.rest);
    if (preparation > 0 && restRemaining <= preparation)
      return {
        phase: "Przygotowanie",
        kind: "prepare",
        remaining: Math.ceil(restRemaining),
        set: set + 1,
        rep: 1,
        side: firstSide,
      };
    return {
      phase: "Przerwa",
      kind: "rest",
      remaining: Math.ceil(restRemaining - preparation),
      set,
      rep: s.reps,
      side: "both",
    };
  }
  if (s.unilateral && t >= sideTime && t < sideTime + sidePrepare)
    return { phase: "Przygotowanie — zmiana strony", kind: "prepare", remaining: Math.ceil(sideTime + sidePrepare - t), set, rep: 1, side: secondSide };
  const side = s.unilateral && t >= sideTime + sidePrepare ? secondSide : firstSide;
  if (s.unilateral && t >= sideTime + sidePrepare) t -= sideTime + sidePrepare;
  const rep = Math.floor(t / repTime) + 1;
  t %= repTime;
  for (const [phase, kind, duration] of [
    [s.move1Label?.trim() || "Góra", "move1", s.move1],
    [s.holdLabel?.trim() || "Pauza", "hold", s.hold],
    [s.move2Label?.trim() || "Dół", "move2", s.move2],
  ] as const) {
    if (t < duration)
      return { phase, kind, remaining: Math.ceil(duration - t), set, rep, side };
    t -= duration;
  }
  throw new Error("Nieprawidłowy czas zegara");
}
export function timerSideLabel(side: string | undefined) {
  return side === "L" ? "Lewa strona" : side === "P" ? "Prawa strona" : "Obie strony wykonane";
}
/** Custom user text must not pass through UI translation. */
export function customPhaseLabel(settings: TimerSettings, kind: string | undefined) {
  return (kind === "move1" ? settings.move1Label : kind === "hold" ? settings.holdLabel : kind === "move2" ? settings.move2Label : undefined)?.trim() || undefined;
}
export function formatTimer(seconds: number) {
  return `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${Math.ceil(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}
