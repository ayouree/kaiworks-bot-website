import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import {toPublicSession} from "@/lib/session";

export const {handlers, signIn, signOut, auth} = NextAuth({
  secret: process.env.AUTH_SECRET,
  providers: [
    Discord({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
      // Discord mengirim `iss=https://discord.com` pada callback.
      // Tanpa ini Auth.js memvalidasi ke issuer default-nya sendiri.
      issuer: "https://discord.com",
      authorization: {params: {scope: "identify guilds"}},
    }),
  ],
  callbacks: {
    async jwt({token, account, user}) {
      if (account?.access_token) token.accessToken = account.access_token;
      if (user?.id) token.discordId = user.id;
      return token;
    },
    async session({session, token}) {
      // Access token tetap di JWT (server-only).
      return toPublicSession(session, token);
    },
  },
});
