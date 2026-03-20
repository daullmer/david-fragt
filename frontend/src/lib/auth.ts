import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { loginWithGoogle } from "./api";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account && profile) {
        try {
          const res = await loginWithGoogle(
            profile.email!,
            profile.name ?? profile.email!,
            (profile as Record<string, unknown>).picture as string | undefined
          );
          token.accessToken = res.token;
          token.backendUserId = res.user.id;
          token.role = res.user.role;
        } catch {
          // Backend unavailable — session will lack accessToken
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      return session;
    },
  },
});
