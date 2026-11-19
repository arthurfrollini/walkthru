import Image from "next/image";
import { existsSync } from "node:fs";
import { join } from "node:path";

const IMAGE = "hero.png";

/** The landing picture from public/hero.png, or a drawn preview of the product until it exists. */
export function HeroArt() {
  if (existsSync(join(process.cwd(), "public", IMAGE))) {
    // next/image serves it as WebP or AVIF at the size the layout needs.
    return (
      <Image
        src={`/${IMAGE}`}
        alt="A screen recording's timeline turning into three numbered steps, each with a screenshot"
        width={1330}
        height={820}
        priority
        className="w-full rounded-2xl border border-line"
      />
    );
  }
  return <ProductSketch />;
}

const STEPS = [
  ["00:03", 'Click "New purchase order"', 'The "New purchase order" form opens.'],
  ["00:06", 'Type "M6 screws" in "Product"', "The field shows M6 screws."],
  ["00:09", 'Click "Save"', "Purchase order PO-1001 created."],
] as const;

function ProductSketch() {
  return (
    <div aria-hidden className="relative">
      <div className="relative grid gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
        <div className="overflow-hidden rounded-lg border border-line">
          <div className="flex items-center gap-2 bg-[#1f3a5f] px-3 py-2 text-xs text-white/90">Acme ERP</div>
          <div className="grid gap-2 bg-[#eef1f5] p-4">
            <div className="h-2.5 w-32 rounded bg-[#1d2733]/70" />
            <div className="grid grid-cols-[5rem_1fr] items-center gap-2 text-[10px] text-[#1d2733]/70">
              <span>Supplier</span>
              <div className="h-5 rounded border border-[#1d2733]/20 bg-white" />
              <span>Product</span>
              <div className="relative h-5 rounded border border-[#1d2733]/20 bg-white">
                <span className="absolute -inset-1 rounded border-2 border-mark" />
              </div>
            </div>
            <div className="h-5 w-14 rounded bg-[#2463eb]" />
          </div>
        </div>
        <div className="relative h-6">
          <div className="timeline-ticks absolute inset-x-0 top-1/2 h-3 -translate-y-1/2" />
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
          <div className="absolute top-1/2 left-0 h-1 w-[58%] -translate-y-1/2 rounded-full bg-brand" />
          <div className="absolute top-0 bottom-0 left-[58%] w-0.5 bg-brand" />
          {[22, 44, 70].map((left) => (
            <span key={left} className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand" style={{ left: `${left}%` }} />
          ))}
        </div>
        <ol className="grid gap-2">
          {STEPS.map(([time, action, result], i) => (
            <li key={time} className="grid grid-cols-[1.5rem_3.5rem_1fr] items-start gap-2 rounded-lg border border-line bg-canvas p-3 text-sm">
              <span className="font-mono text-ink-soft">{i + 1}</span>
              <span className="font-mono text-brand">{time}</span>
              <span className="grid gap-0.5">
                <span className="font-medium">{action}</span>
                <span className="font-light text-ink-soft">{result}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
