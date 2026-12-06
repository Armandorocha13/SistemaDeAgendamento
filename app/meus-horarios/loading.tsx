import { Skeleton } from "@/components/ui/skeleton";

export default function MeusHorariosLoading() {
  return (
    <div
      role="status"
      aria-label="Carregando meus horários"
      className="mx-auto max-w-3xl space-y-6"
    >
      <div className="space-y-2 rounded-2xl border bg-card p-5">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-80" />
      </div>

      <div className="space-y-3">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
    </div>
  );
}
