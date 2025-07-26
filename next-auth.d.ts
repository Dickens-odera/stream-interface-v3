import NextAuth from "next-auth"

declare module "next-auth" {
  interface Session {
    address?: string
  }

  interface User {
    address?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    address?: string
  }
}