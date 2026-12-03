import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BookingActionBarProps {
  summary: React.ReactNode;
  actionLabel: string;
  onAction: () => void;
}

export function BookingActionBar({
  summary,
  actionLabel,
  onAction,
}: BookingActionBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t bg-card/95 shadow-lg backdrop-blur animate-in slide-in-from-bottom-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6">
        <div className="text-center text-base font-semibold text-foreground sm:text-left">
          {summary}
        </div>
        <Button
          type="button"
          size="lg"
          onClick={onAction}
          className="h-14 w-full rounded-xl text-base font-bold sm:w-auto sm:px-8"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="size-5" />
        </Button>
      </div>
    </div>
  );
}
