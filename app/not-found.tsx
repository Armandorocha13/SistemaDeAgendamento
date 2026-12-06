import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
      <p className="text-sm font-bold tracking-widest text-primary">ERRO 404</p>
      <h1 className="text-3xl font-extrabold tracking-tight">Página não encontrada</h1>
      <p className="text-muted-foreground">
        O endereço não existe ou o link mudou. Confira se ele foi digitado certo.
      </p>
      <Button asChild size="lg" className="rounded-xl">
        <Link href="/">Voltar ao início</Link>
      </Button>
    </div>
  );
}
