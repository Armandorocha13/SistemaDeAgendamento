import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { prisma, withRlsContext } from "./prisma";
import { PASSWORD_MIN_LENGTH } from "./constants";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
  },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  plugins: [nextCookies()],
});

export async function getSessionAndProfile() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { session: null, user: null, profile: null };
  }

  const profile = await withRlsContext(
    { userId: session.user.id, role: "profissional" },
    async (tx) => {
      return tx.profile.findUnique({
        where: { userId: session.user.id },
      });
    },
  );

  return {
    session,
    user: session.user,
    profile,
  };
}
