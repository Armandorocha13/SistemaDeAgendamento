import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { TanstackQueryProvider } from "@/providers/tanstack-query";
import { AppNavigation } from "@/components/layout/app-navigation";
import { getSessionAndProfile } from "@/lib/auth";
import Link from "next/link";
import { APP_NAME, APP_SLOGAN } from "@/lib/constants";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_SLOGAN}`,
  description:
    "Agende seu horário online com qualquer profissional de hora marcada, sem complicação.",
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { profile } = await getSessionAndProfile();

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${plusJakartaSans.variable} min-h-screen bg-background text-foreground antialiased`}
        suppressHydrationWarning
      >
        <TanstackQueryProvider>
          <AppNavigation
            userProfile={
              profile
                ? {
                    role: profile.role,
                    studioName: profile.studioName,
                    fullName: profile.fullName,
                  }
                : null
            }
          />
          <main className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-6xl px-4 pt-4 pb-24 md:px-6 md:pt-6 md:pb-12">
            {children}
          </main>
          <footer className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-6 gap-y-1 px-4 pb-24 text-sm text-muted-foreground md:pb-8">
            <Link href="/privacidade" className="hover:text-foreground hover:underline">
              Privacidade
            </Link>
            <Link href="/termos" className="hover:text-foreground hover:underline">
              Termos de uso
            </Link>
          </footer>
          <Toaster position="top-center" richColors />
        </TanstackQueryProvider>
      </body>
    </html>
  );
}
