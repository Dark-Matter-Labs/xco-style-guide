import { WIP } from "@/components/WIP";
import { PhotoGenerator } from "./PhotoGenerator";

export default function PhotoPage() {
  return (
    <div className="space-y-10">
      <header className="flex items-baseline justify-between pb-6">
        <div>
          <h1 className="font-display text-[60px] leading-[60px]">Photo</h1>
          <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink mt-2">
            Upload up to four photos · halftone for our own, tritone for outside images · see Images for when to use which
          </p>
        </div>
        <WIP variant="version" />
      </header>
      <PhotoGenerator />
    </div>
  );
}
