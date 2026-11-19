export type Highlight = { x: number; y: number; w: number; h: number };

export type Step = {
  id: string;
  time: number;
  action: string;
  description: string;
  expectedResult: string;
  screenshot?: string;
  highlight?: Highlight;
};

export type Script = {
  title: string;
  steps: Step[];
};

export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function newId(): string {
  return crypto.randomUUID();
}

export function emptyStep(time = 0): Step {
  return { id: newId(), time, action: "", description: "", expectedResult: "" };
}
