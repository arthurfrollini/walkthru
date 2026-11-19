import type { Stage } from "../types";

const LABELS: Record<Stage, string> = {
  uploading: "Uploading the video...",
  processing: "Gemini is preparing the video...",
  analyzing: "AI is watching the recording and writing the steps...",
};

type Props = { stage: Stage | null };

export function ExtractionStatus({ stage }: Props) {
  return <p>{stage ? LABELS[stage] : "Sending the video..."}</p>;
}
