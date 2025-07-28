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
          // Step 1: Validate credentials exist
          if (!credentials?.message || !credentials?.signature) {
            return null;
          }

          // Step 2: Parse SIWE message
          let siwe;
          try {
            // Try parsing as raw SIWE message first (RainbowKit format)
            siwe = new SiweMessage(credentials.message);
          } catch (rawParseError) {
            try {
              // Fallback: try parsing as JSON (custom format)
              siwe = new SiweMessage(JSON.parse(credentials.message));
            } catch (jsonParseError) {
              return null;
            }
          }
          
          // Step 3: Determine domain
          const domain = process.env.NEXTAUTH_URL 
            ? new URL(process.env.NEXTAUTH_URL).host 
            : req.headers?.host || 'localhost:3000';

          // Step 4: Get CSRF token for nonce
          let csrfToken;
          try {
            csrfToken = await getCsrfToken({ req });
          } catch (csrfError) {
            return null;
          }

          // Step 5: Verify signature
          const verifyStart = Date.now();

          const result = await siwe.verify({
            signature: credentials.signature,
            domain: domain,
            nonce: csrfToken, // Use CSRF token as nonce
          });

          const verifyEnd = Date.now();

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
        } finally {
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.address = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.address = token.address as string;
      if (session.user) {
        session.user.name = token.address as string;
      } else {
        session.user = { name: token.address as string };
      }
      return session;
    },
  },
  debug: false,
  logger: {
    error(code, metadata) {
    },
    warn(code) {
    },
    debug(code, metadata) {
    },
  },
};