export type Phase = "checking" | "uploading" | "processing" | "analyzing" | "capturing";

// Each phase owns a slice of the bar and its usual length. Inside a phase the
// bar eases toward the slice's end and never reaches it, so a slow phase
// slows the bar down instead of overshooting or stalling.
const SLICES: Record<Phase, { from: number; to: number; typicalMs: number }> = {
  checking: { from: 0, to: 0.05, typicalMs: 500 },
  uploading: { from: 0.05, to: 0.25, typicalMs: 3_000 },
  processing: { from: 0.25, to: 0.4, typicalMs: 5_000 },
  analyzing: { from: 0.4, to: 0.92, typicalMs: 20_000 },
  capturing: { from: 0.92, to: 0.99, typicalMs: 1_500 },
};

/** Estimated progress between 0 and 1, from the phase and how long it has run. */
export function estimateProgress(phase: Phase, elapsedMs: number): number {
  const { from, to, typicalMs } = SLICES[phase];
  const eased = 1 - Math.exp(-Math.max(0, elapsedMs) / typicalMs);
  return from + (to - from) * eased;
}
