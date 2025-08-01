import { NextAuthOptions } from 'next-auth';
import { getCsrfToken } from 'next-auth/react';
import { SiweMessage } from 'siwe';
import CredentialsProvider from 'next-auth/providers/credentials';
 
export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Ethereum',
      credentials: {
        message: {
          label: 'Message',      
          type: 'text',
          placeholder: '0x0',
        },
        signature: {
          label: 'Signature',
          type: 'text',
          placeholder: '0x0',
        },
      },
      async authorize(credentials, req) {
        try {
          if (!credentials?.message || !credentials?.signature) {
            return null;
          }

          let siwe;
          try {
            siwe = new SiweMessage(credentials.message);
          } catch (rawParseError) {
            try {
              siwe = new SiweMessage(JSON.parse(credentials.message));
            } catch (jsonParseError) {
              return null;
            }
          }
          
          const domain = process.env.NEXTAUTH_URL 
            ? new URL(process.env.NEXTAUTH_URL).host 
            : req.headers?.host || 'localhost:3000';

          let csrfToken;
          try {
            csrfToken = await getCsrfToken({ req });
          } catch (csrfError) {
            return null;
          }

          const result = await siwe.verify({
            signature: credentials.signature,
            domain: domain,
            nonce: csrfToken,
          });

          if (result.success) {
            return {
              id: siwe.address,
              address: siwe.address,
            };
          } else {
            return null;
          }
          
        } catch (error) {
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.address = user.address;
        token.sub = user.id; 
      }
      return token;
    },
    async session({ session, token }) {
      session.address = token.address as string;
      
      if (!session.user) {
        session.user = {
          name: null,
          email: null,
          image: null,
          id: undefined,
        };
      }
      
      session.user.name = token.address as string;
      session.user.id = token.address as string;
      
      return session;
    },
  },
  events: {
    async signOut(message) {
      //console.log('User signed out:', message);
    },
  },
  pages: {
    // Optional: customize auth pages if needed
    // signIn: '/auth/signin',
    // error: '/auth/error',
  },
  debug: false,//process.env.NODE_ENV === 'development',
};