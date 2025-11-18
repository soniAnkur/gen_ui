import NextAuth from "next-auth"

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    {
      id: "vercel",
      name: "Vercel",
      type: "oauth",
      authorization: {
        url: "https://vercel.com/oauth/authorize",
        params: {
          scope: "user:email",
        },
      },
      token: "https://api.vercel.com/oauth/access_token",
      userinfo: "https://api.vercel.com/v2/user",
      clientId: process.env.AUTH_VERCEL_ID,
      clientSecret: process.env.AUTH_VERCEL_SECRET,
      profile(profile) {
        return {
          id: profile.user.id,
          name: profile.user.name,
          email: profile.user.email,
          image: profile.user.avatar,
        }
      },
    },
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Persist the OAuth access_token to the token
      if (account) {
        token.accessToken = account.access_token
        token.provider = account.provider
      }
      return token
    },
    async session({ session, token }) {
      // Send properties to the client
      if (token.accessToken) {
        session.accessToken = token.accessToken as string
        session.provider = token.provider as string
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
})

declare module "next-auth" {
  interface Session {
    accessToken?: string
    provider?: string
  }
}
