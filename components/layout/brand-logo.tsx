import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${APP_NAME} — página inicial`}
      className="group flex items-center gap-2.5"
    >
      <BrandMark className="transition-transform group-hover:scale-105" />
      <span
        className={cn(
          "text-xl leading-none font-extrabold tracking-tighter text-foreground",
          compact && "hidden min-[22rem]:inline",
        )}
      >
        hora<span className="text-primary">certa</span>
      </span>
    </Link>
  );
}
