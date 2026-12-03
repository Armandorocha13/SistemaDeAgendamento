"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Search, X } from "lucide-react";
import { getInitials, normalizeSearchText } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HowItWorks } from "./how-it-works";
import { QuickActions } from "./quick-actions";
import { BrandMark } from "@/components/layout/brand-mark";

interface ShowcaseService {
  id: string;
  name: string;
  priceInCents: number;
  durationMinutes: number;
}

export interface ShowcaseProfessional {
  id: string;
  studioName: string;
  fullName: string;
  category: string;
  bio: string;
  avatarUrl: string | null;
  neighborhood: string;
  city: string;
  autoBlockEnabled: boolean;
  services: ShowcaseService[];
}

function matchesSearch(professional: ShowcaseProfessional, query: string) {
  if (!query) return true;
  return [
    professional.studioName,
    professional.fullName,
    professional.category,
    professional.neighborhood,
    professional.city,
    ...professional.services.map((service) => service.name),
  ].some((field) => normalizeSearchText(field).includes(query));
}

export function VitrineClient({
  professionals,
}: {
  professionals: ShowcaseProfessional[];
}) {
  const [search, setSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const normalizedQuery = normalizeSearchText(search);
  const isSearching = normalizedQuery.length > 0;

  const filteredProfessionals = useMemo(
    () =>
      isSearching
        ? professionals.filter((pro) => matchesSearch(pro, normalizedQuery))
        : [],
    [professionals, normalizedQuery, isSearching],
  );

  function focusSearch() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    searchInputRef.current?.focus();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-brand-tile px-5 py-8 text-primary-foreground shadow-md sm:px-10 sm:py-12">
        <BrandMark className="pointer-events-none absolute -right-10 -bottom-10 size-48 -rotate-12 opacity-10 sm:size-64" />

        <div className="relative space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3.5 py-1.5 text-sm font-semibold">
            <span className="size-2 rounded-full bg-brand-highlight" />
            Sem baixar aplicativo
          </p>

          <div className="space-y-3">
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
              Agende seu horário{" "}
              <span className="text-brand-highlight">sem complicação</span>
            </h1>
            <p className="max-w-xl text-base text-primary-foreground/80 sm:text-lg">
              Encontre o lugar, escolha o serviço e o horário. Leva menos de 1
              minuto.
            </p>
          </div>

          <div className="relative">
            <Label htmlFor="vitrineSearch" className="sr-only">
              Buscar por serviço
            </Label>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              id="vitrineSearch"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por serviço"
              className="h-14 rounded-2xl border-0 bg-card pr-12 pl-12 text-base text-foreground shadow-lg md:text-base [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSearch("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-xl text-muted-foreground"
                aria-label="Limpar busca"
              >
                <X className="size-5" />
              </Button>
            )}
          </div>
        </div>
      </section>

      {isSearching ? (
        <section className="space-y-4" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-foreground">
              {filteredProfessionals.length === 0
                ? "Nenhum resultado"
                : filteredProfessionals.length === 1
                  ? "1 lugar encontrado"
                  : `${filteredProfessionals.length} lugares encontrados`}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearch("")}
              className="font-semibold text-primary"
            >
              Limpar busca
            </Button>
          </div>

          {filteredProfessionals.length === 0 ? (
            <Card className="border-dashed py-10 text-center">
              <CardContent className="space-y-2">
                <p className="text-lg font-bold text-foreground">
                  Não encontramos nada com &quot;{search}&quot;
                </p>
                <p className="text-base text-muted-foreground">
                  Tente escrever de outro jeito. Se você recebeu o link do
                  profissional, é só abrir o link.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredProfessionals.map((pro) => (
                <ProfessionalCard key={pro.id} professional={pro} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <QuickActions onSearchByName={focusSearch} />
          <HowItWorks />
        </>
      )}
    </div>
  );
}

function ProfessionalCard({
  professional,
}: {
  professional: ShowcaseProfessional;
}) {
  const location = [professional.neighborhood, professional.city]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");

  return (
    <Card className="flex flex-col justify-between gap-4 rounded-2xl p-5 shadow-xs">
      <div className="flex items-center gap-3.5">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border bg-secondary">
          {professional.avatarUrl ? (
            <Image
              src={professional.avatarUrl}
              alt={professional.studioName}
              fill
              sizes="3.5rem"
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-sage-surface text-base font-bold text-sage-text">
              {getInitials(professional.studioName)}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="truncate text-lg font-bold text-foreground">
            {professional.studioName}
          </h3>
          {professional.category && (
            <Badge
              variant="outline"
              className="max-w-full truncate border-sage-soft/50 bg-sage-surface font-semibold text-sage-text"
            >
              {professional.category}
            </Badge>
          )}
          {location && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0 text-primary" />
              <span className="truncate">{location}</span>
            </p>
          )}
        </div>
      </div>

      <Button asChild size="lg" className="h-12 w-full rounded-xl text-base font-bold">
        <Link href={`/espaco/${professional.id}`}>Agendar horário</Link>
      </Button>
    </Card>
  );
}
