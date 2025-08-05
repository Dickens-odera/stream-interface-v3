import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    address?: string
    chainId?: number
    ens?: string | null
    user: {
      id?: string
    } & DefaultSession["user"]
  }

  interface User {
    address?: string
    chainId?: number
    ens?: string | null
    id: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    address?: string
    chainId?: number
    ens?: string | null
    sub?: string
  }
}