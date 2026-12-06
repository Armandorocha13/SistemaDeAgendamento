"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { Loader2, Sparkles, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { registerProfessionalAction } from "@/actions/auth";
import {
  BUSINESS_FIELD_HINT,
  BUSINESS_FIELD_PLACEHOLDER,
  BUSINESS_FIELD_QUESTION,
  PASSWORD_MIN_LENGTH,
} from "@/lib/constants";
import { formatWhatsappMask } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function AuthPortal({
  initialMode = "login",
  isGoogleAuthEnabled = false,
}: {
  initialMode?: "login" | "register";
  isGoogleAuthEnabled?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [studioName, setStudioName] = useState("");
  const [category, setCategory] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { execute: registerProfessional, isExecuting: isRegistering } =
    useAction(registerProfessionalAction, {
      onSuccess: () => {
        toast.success("Conta criada! Você ganhou 7 dias de teste grátis.");
        router.push("/painel");
        router.refresh();
      },
      onError: ({ error }) => {
        const msg =
          error.validationErrors?.email?._errors?.[0] ||
          error.validationErrors?.whatsapp?._errors?.[0] ||
          error.validationErrors?.category?._errors?.[0] ||
          error.validationErrors?._errors?.[0] ||
          error.serverError ||
          "Erro ao criar conta.";
        toast.error(msg);
      },
    });

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      const res = await authClient.signIn.email({
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
      });

      if (res.error) {
        toast.error(
          res.error.status === 429
            ? "Muitas tentativas seguidas. Aguarde um minuto e tente de novo."
            : "E-mail ou senha inválidos.",
        );
        return;
      }

      toast.success("Login realizado com sucesso!");
      router.push(
        loginEmail.trim().toLowerCase() === "admin@horacerta.app"
          ? "/admin"
          : "/painel",
      );
      router.refresh();
    } finally {
      setIsLoggingIn(false);
    }
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    registerProfessional({
      fullName,
      studioName,
      category,
      whatsapp,
      neighborhood,
      city,
      address,
      email,
      password,
    });
  }

  async function handleGoogleSignIn() {
    setIsGoogleLoading(true);
    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/painel",
      });
      if (res?.error) {
        toast.error(res.error.message || "Não foi possível entrar com o Google.");
      }
    } catch {
      toast.error("Não foi possível iniciar o login com o Google.");
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="grid grid-cols-2 gap-2 rounded-2xl border bg-card p-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={cn(
            "rounded-xl py-2.5 text-sm font-bold transition-all",
            mode === "login"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Entrar no Painel
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={cn(
            "rounded-xl py-2.5 text-sm font-bold transition-all",
            mode === "register"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Criar Conta (7 dias grátis)
        </button>
      </div>

      {mode === "login" ? (
        <Card className="rounded-2xl border bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-extrabold">
              <UserCheck className="size-5 text-primary" />
              <span>Acesso do Profissional</span>
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Entre para gerenciar sua agenda, serviços, clientes e horários.
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="loginEmail">E-mail</Label>
                <Input
                  id="loginEmail"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="loginPassword">Senha</Label>
                <Input
                  id="loginPassword"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Sua senha"
                  className="h-11 rounded-xl"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={isLoggingIn || isGoogleLoading}
                className="h-11 w-full rounded-xl font-bold"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Entrando...</span>
                  </>
                ) : (
                  <span>Entrar</span>
                )}
              </Button>
            </form>

            {isGoogleAuthEnabled && (
              <div className="space-y-3">
                <div className="relative flex items-center justify-center">
                  <span className="w-full border-t" />
                  <span className="bg-card px-2.5 text-xs font-medium text-muted-foreground">
                    ou
                  </span>
                  <span className="w-full border-t" />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={isLoggingIn || isGoogleLoading}
                  onClick={handleGoogleSignIn}
                  className="h-11 w-full gap-2 rounded-xl font-bold"
                >
                  {isGoogleLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                  )}
                  <span>Continuar com Google</span>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-2xl border bg-card shadow-xs">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg font-extrabold">
                <Sparkles className="size-5 text-primary" />
                <span>Criar Conta Profissional</span>
              </CardTitle>
              <Badge
                variant="outline"
                className="border-sage/40 bg-sage-surface text-sage-text font-bold"
              >
                7 dias de teste grátis
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Seu espaço entra automaticamente na vitrine da Hora Certa com 7
              dias liberados.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Seu Nome Completo</Label>
                  <Input
                    id="fullName"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex.: Aline Ferreira"
                    className="h-10 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="studioName">Nome do Espaço / Estúdio</Label>
                  <Input
                    id="studioName"
                    required
                    value={studioName}
                    onChange={(e) => setStudioName(e.target.value)}
                    placeholder="Ex.: Studio Aline Nails"
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="category">{BUSINESS_FIELD_QUESTION}</Label>
                  <Input
                    id="category"
                    required
                    maxLength={60}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder={BUSINESS_FIELD_PLACEHOLDER}
                    aria-describedby="category-hint"
                    className="h-10 rounded-xl"
                  />
                  <p id="category-hint" className="text-xs text-muted-foreground">
                    {BUSINESS_FIELD_HINT}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="whatsapp">WhatsApp Comercial</Label>
                  <Input
                    id="whatsapp"
                    required
                    inputMode="tel"
                    value={whatsapp}
                    onChange={(e) =>
                      setWhatsapp(formatWhatsappMask(e.target.value))
                    }
                    placeholder="(11) 99999-9999"
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="neighborhood">Bairro</Label>
                  <Input
                    id="neighborhood"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex.: Centro"
                    className="h-10 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="city">Cidade</Label>
                  <Input
                    id="city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex.: São Paulo"
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address">Endereço (opcional)</Label>
                <Input
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rua, número e sala"
                  className="h-10 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="regEmail">E-mail de acesso</Label>
                  <Input
                    id="regEmail"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="h-10 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="regPassword">Senha (mín. {PASSWORD_MIN_LENGTH} caracteres)</Label>
                  <Input
                    id="regPassword"
                    type="password"
                    minLength={PASSWORD_MIN_LENGTH}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Crie uma senha"
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isRegistering}
                className="h-12 w-full rounded-xl font-bold"
              >
                {isRegistering ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Criando sua conta...</span>
                  </>
                ) : (
                  <span>Começar Teste Grátis de 7 Dias</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Ainda não conhece?{" "}
        <Link
          href="/para-profissionais"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Veja como o Hora Certa funciona
        </Link>
      </p>
    </div>
  );
}
