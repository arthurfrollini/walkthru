import type { Highlight } from "@/features/video";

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
