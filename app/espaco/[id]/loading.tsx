import { Skeleton } from "@/components/ui/skeleton";

export default function EspacoLoading() {
  return (
    <div
      role="status"
      aria-label="Carregando página de agendamento"
      className="mx-auto max-w-3xl space-y-6"
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-36 rounded-xl" />
        <Skeleton className="h-9 w-28 rounded-xl" />
      </div>

      <div className="flex items-center gap-4 rounded-2xl border bg-card p-5">
        <Skeleton className="size-18 shrink-0 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <Skeleton className="h-16 rounded-xl" />
        <Skeleton className="h-16 rounded-xl" />
        <Skeleton className="h-16 rounded-xl" />
        <Skeleton className="h-16 rounded-xl" />
      </div>

      <div className="space-y-3 rounded-2xl border bg-card p-5">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
      </div>
    </div>
  );
}
