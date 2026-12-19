import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";

export const {handlers, signIn, signOut, auth} = NextAuth({
  providers: [
    Discord({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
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
      // accessToken hanya boleh dipakai di server; jangan pernah
      // dikirim ke client component.
      session.discordId = token.discordId as string;
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
});
