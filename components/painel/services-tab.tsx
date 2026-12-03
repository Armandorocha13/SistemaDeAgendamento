"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { Clock, Edit3, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteServiceAction,
  toggleServiceFlagAction,
  upsertServiceAction,
} from "@/actions/professional-settings";
import { formatCurrency, formatDuration } from "@/lib/format";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export interface ProfessionalServiceItem {
  id: string;
  name: string;
  description: string | null;
  priceInCents: number;
  durationMinutes: number;
  cleanupMinutes: number;
  isActive: boolean;
  showInShowcase: boolean;
}

export function ServicesTab({
  services,
}: {
  services: ProfessionalServiceItem[];
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceReais, setPriceReais] = useState("60.00");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [cleanupMinutes, setCleanupMinutes] = useState("10");
  const [isActive, setIsActive] = useState(true);
  const [showInShowcase, setShowInShowcase] = useState(true);

  const { execute: saveService, isExecuting: isSaving } = useAction(
    upsertServiceAction,
    {
      onSuccess: () => {
        toast.success("Serviço salvo com sucesso!");
        setModalOpen(false);
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "Erro ao salvar serviço.");
      },
    },
  );

  const { execute: toggleFlag } = useAction(toggleServiceFlagAction, {
    onSuccess: () => {
      toast.success("Serviço atualizado.");
      router.refresh();
    },
  });

  const { execute: removeService } = useAction(deleteServiceAction, {
    onSuccess: () => {
      toast.success("Serviço removido.");
      router.refresh();
    },
  });

  function openNewModal() {
    setEditingId(undefined);
    setName("");
    setDescription("");
    setPriceReais("60.00");
    setDurationMinutes("60");
    setCleanupMinutes("10");
    setIsActive(true);
    setShowInShowcase(true);
    setModalOpen(true);
  }

  function openEditModal(service: ProfessionalServiceItem) {
    setEditingId(service.id);
    setName(service.name);
    setDescription(service.description ?? "");
    setPriceReais((service.priceInCents / 100).toFixed(2));
    setDurationMinutes(String(service.durationMinutes));
    setCleanupMinutes(String(service.cleanupMinutes));
    setIsActive(service.isActive);
    setShowInShowcase(service.showInShowcase);
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(priceReais.replace(",", "."));
    const priceInCents = Math.round((Number.isFinite(numericPrice) ? numericPrice : 0) * 100);

    saveService({
      serviceId: editingId,
      name,
      description,
      priceInCents,
      durationMinutes: Number(durationMinutes) || 30,
      cleanupMinutes: Number(cleanupMinutes) || 0,
      isActive,
      showInShowcase,
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-foreground">
            Meus Serviços ({services.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Defina valor, duração, tempo de higienização e o que aparece na
            vitrine pública.
          </p>
        </div>
        <Button onClick={openNewModal} className="gap-1.5 rounded-xl font-bold">
          <Plus className="size-4" />
          <span>Novo Serviço</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {services.map((service) => (
          <Card
            key={service.id}
            className="rounded-2xl border bg-card p-4 shadow-xs"
          >
            <CardContent className="space-y-3 p-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-sm font-extrabold text-foreground">
                      {service.name}
                    </h3>
                    {!service.isActive && (
                      <Badge
                        variant="outline"
                        className="border-coral/40 bg-coral-surface text-coral-text text-[10px]"
                      >
                        Pausado
                      </Badge>
                    )}
                    {!service.showInShowcase && (
                      <Badge variant="secondary" className="text-[10px]">
                        Oculto na Vitrine
                      </Badge>
                    )}
                  </div>
                  {service.description && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {service.description}
                    </p>
                  )}
                </div>
                <p className="shrink-0 text-base font-extrabold text-primary">
                  {formatCurrency(service.priceInCents)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Clock className="size-3.5 text-primary" />
                  Duração: {formatDuration(service.durationMinutes)}
                </span>
                <span>Higienização: {service.cleanupMinutes} min</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs font-medium">
                    <Switch
                      checked={service.isActive}
                      onCheckedChange={(checked) =>
                        toggleFlag({
                          serviceId: service.id,
                          field: "isActive",
                          value: checked,
                        })
                      }
                    />
                    <span>Ativo</span>
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      toggleFlag({
                        serviceId: service.id,
                        field: "showInShowcase",
                        value: !service.showInShowcase,
                      })
                    }
                    className="h-7 gap-1 text-xs"
                  >
                    {service.showInShowcase ? (
                      <>
                        <Eye className="size-3.5 text-primary" />
                        <span>Na vitrine</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="size-3.5" />
                        <span>Oculto</span>
                      </>
                    )}
                  </Button>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openEditModal(service)}
                    className="h-8 gap-1 text-xs"
                  >
                    <Edit3 className="size-3.5" />
                    <span>Editar</span>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        className="text-coral-text hover:bg-coral-surface"
                        aria-label="Excluir serviço"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Excluir serviço?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir{" "}
                          <strong>{service.name}</strong>?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => removeService({ serviceId: service.id })}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar Serviço" : "Novo Serviço"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="srvName">Nome do Serviço</Label>
              <Input
                id="srvName"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Esmaltação em Gel"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="srvDesc">Observação (opcional)</Label>
              <Textarea
                id="srvDesc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex.: o que está incluso, cuidados antes do atendimento..."
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="srvPrice">Valor (R$)</Label>
                <Input
                  id="srvPrice"
                  required
                  value={priceReais}
                  onChange={(e) => setPriceReais(e.target.value)}
                  placeholder="60.00"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="srvDuration">Duração (min)</Label>
                <Input
                  id="srvDuration"
                  type="number"
                  min={10}
                  max={480}
                  required
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="srvCleanup">Higienização (min)</Label>
                <Input
                  id="srvCleanup"
                  type="number"
                  min={0}
                  max={120}
                  required
                  value={cleanupMinutes}
                  onChange={(e) => setCleanupMinutes(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border bg-background p-3.5">
              <label className="flex items-center justify-between gap-3 text-sm font-medium">
                <span>Serviço ativo para agendamentos</span>
                <Switch checked={isActive} onCheckedChange={setIsActive} />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm font-medium">
                <span>Exibir na vitrine pública</span>
                <Switch
                  checked={showInShowcase}
                  onCheckedChange={setShowInShowcase}
                />
              </label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving} className="font-bold">
                {isSaving ? "Salvando..." : "Salvar Serviço"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
