"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const router = useRouter();

  function handleRetry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">Algo deu errado</h1>
      <p className="text-muted-foreground">
        Não conseguimos carregar esta página. Tente de novo em instantes.
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-muted-foreground">Código: {error.digest}</p>
      )}
      <Button size="lg" className="rounded-xl" onClick={handleRetry}>
        Tentar de novo
      </Button>
    </div>
  );
}
