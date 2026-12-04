"use client";

import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PASSWORD_MIN_LENGTH } from "@/lib/constants";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


export function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function resetForm() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (newPassword.length < PASSWORD_MIN_LENGTH) {
      toast.error(`A nova senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("A confirmação não é igual à nova senha.");
      return;
    }
    if (newPassword === currentPassword) {
      toast.error("A nova senha precisa ser diferente da atual.");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (error) {
        toast.error(
          error.code === "INVALID_PASSWORD"
            ? "A senha atual está incorreta."
            : "Não foi possível trocar a senha. Tente novamente.",
        );
        return;
      }
      toast.success("Senha alterada! Outros aparelhos conectados foram desconectados.");
      resetForm();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card className="rounded-2xl border bg-card shadow-xs">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-extrabold">
          <KeyRound className="size-4 text-primary" />
          <span>Trocar senha</span>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Ao trocar, sua conta é desconectada dos outros aparelhos por segurança.
        </p>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <div className="space-y-1.5">
            <Label htmlFor="currentPassword">Senha atual</Label>
            <Input
              id="currentPassword"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="newPassword">Nova senha</Label>
            <Input
              id="newPassword"
              type="password"
              required
              minLength={PASSWORD_MIN_LENGTH}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Repita a nova senha</Label>
            <Input
              id="confirmPassword"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div className="flex justify-end sm:col-span-3">
            <Button type="submit" disabled={isSaving} className="gap-1.5 font-bold">
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              <span>{isSaving ? "Salvando..." : "Salvar nova senha"}</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
