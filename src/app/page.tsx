import { RecordingWorkspace } from "@/features/recording";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Process Recording</h1>
      <p className="mb-6 text-gray-600">Upload a screen recording and get a test script: one step per action, with a screenshot.</p>
      <RecordingWorkspace />
    </main>
  );
}
