import { Sparkles } from 'lucide-react';

export function BrandLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#183123] text-[#E3C173] shadow-sm">
        <Sparkles className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <span className="font-display text-2xl font-bold tracking-wide text-[#183123] sm:text-3xl">
          Royal<span className="text-[#9A7A3A]">Riwaaz</span>
        </span>
        <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#9A7A3A]">
          Wedding Websites
        </span>
      </div>
    </div>
  );
}
