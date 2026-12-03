import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StepHeaderProps {
  title: string;
  description?: string;
  onBack?: () => void;
  backHref?: string;
}

export function StepHeader({
  title,
  description,
  onBack,
  backHref,
}: StepHeaderProps) {
  const backContent = (
    <>
      <ArrowLeft className="size-5" />
      <span>Voltar</span>
    </>
  );

  return (
    <div className="space-y-3">
      {backHref ? (
        <Button asChild variant="outline" className="h-11 rounded-xl px-4 text-base font-semibold">
          <Link href={backHref}>{backContent}</Link>
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-11 rounded-xl px-4 text-base font-semibold"
        >
          {backContent}
        </Button>
      )}
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
          {title}
        </h2>
        {description && (
          <p className="text-base text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  );
}
