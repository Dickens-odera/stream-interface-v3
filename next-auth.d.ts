import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    address?: string
    user: {
      id?: string
    } & DefaultSession["user"]
  }

  interface User {
    address?: string
    id: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    address?: string
    sub?: string
  }
}