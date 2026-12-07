import { RecordingWorkspace } from "@/features/recording";
import { HeroArt } from "./hero-art";

export default function Home() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <span className="text-lg font-semibold tracking-tight">
            Walkthru<span className="text-brand">.</span>
          </span>
          <a
            href="https://github.com/arthurfrollini/walkthru"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-ink-soft hover:text-ink"
          >
            Source on GitHub
          </a>
        </div>
      </header>
      <main className="overflow-x-clip">
        <RecordingWorkspace art={<HeroArt />} />
      </main>
    </>
  );
}
