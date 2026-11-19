import { RecordingWorkspace } from "@/features/recording";
import { HeroArt } from "./hero-art";

export default function Home() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
          <span className="text-lg font-semibold tracking-tight">
            Process Recording<span className="text-brand">.</span>
          </span>
        </div>
      </header>
      <main className="overflow-x-clip">
        <RecordingWorkspace art={<HeroArt />} />
      </main>
    </>
  );
}
