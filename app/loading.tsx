import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Carregando"
      className="mx-auto flex max-w-3xl flex-col gap-4 px-5 py-10"
    >
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="mt-4 h-40 w-full" />
      <Skeleton className="h-12 w-40" />
    </div>
  );
}
