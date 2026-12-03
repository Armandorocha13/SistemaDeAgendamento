import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <rect width="48" height="48" rx="12" className="fill-brand-tile" />
      <rect
        x="10.5"
        y="13"
        width="27"
        height="24.5"
        rx="5"
        fill="none"
        strokeWidth="3"
        className="stroke-primary-foreground"
      />
      <line
        x1="10.5"
        y1="20.5"
        x2="37.5"
        y2="20.5"
        strokeWidth="3"
        className="stroke-primary-foreground"
      />
      <line
        x1="17.5"
        y1="9.5"
        x2="17.5"
        y2="15.5"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-primary-foreground"
      />
      <line
        x1="30.5"
        y1="9.5"
        x2="30.5"
        y2="15.5"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-primary-foreground"
      />
      <polyline
        points="18.5,29 22.5,32.8 29.8,25.6"
        fill="none"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-brand-highlight"
      />
    </svg>
  );
}
