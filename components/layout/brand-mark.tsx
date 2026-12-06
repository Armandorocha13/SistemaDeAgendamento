import { cn } from "@/lib/utils";

// Relógio cujos ponteiros formam o sinal de "certo".
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <rect width="48" height="48" rx="12" className="fill-brand-tile" />
      <circle
        cx="24"
        cy="24"
        r="15"
        fill="none"
        strokeWidth="3"
        className="stroke-primary-foreground"
      />
      <circle cx="24" cy="9" r="2.4" className="fill-sun" />
      <polyline
        points="19.5,19.5 24,24 32,16"
        fill="none"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-brand-highlight"
      />
    </svg>
  );
}
