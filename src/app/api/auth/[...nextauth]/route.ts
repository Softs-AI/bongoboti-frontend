import axios from "axios";
import NextAuth from "next-auth/next";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import CredentialsProvider from "next-auth/providers/credentials";
import { cookies } from "next/headers";
import { BASE_URL } from "@/environment/environment";

const handler = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID ?? "",
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET ?? "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "jsmith" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const { email, password } = credentials as {
          email: string;
          password: string;
        };

        try {
          const isVerified = await axios.post(`${BASE_URL}/users/verify-user`, {
            email: email,
            password: password,
          });

          if (isVerified) {
            const cookieStore = await cookies();
            (cookieStore as any).set("GMK", isVerified.data.token, {
              expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              secure: true,
              path: "/",
            });

            return isVerified.data.userData;
          } else {
            throw new Error("Invalid username or password");
          }
        } catch (error: any) {
          // Pass the backend's reason through (e.g. "This account uses
          // Google sign-in") so the login form can show it.
          const message: string = error?.response?.data?.message ?? "";
          const isGeneric = ["User not found", "Invalid password"].includes(
            message,
          );
          throw new Error(
            error?.response?.status === 400 && message && !isGeneric
              ? message
              : "Invalid username or password",
          );
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      return session;
    },
    async signIn({ account }) {
      if (account?.provider === "credentials") return true;

      if (account?.provider === "google") {
        // The backend checks this ID token with Google before it issues a
        // session, so nobody can sign in as an email they don't own.
        if (!account.id_token) return "/auth/login?error=GoogleSignIn";
        try {
          const res = await axios.post(`${BASE_URL}/users/google-auth`, {
            idToken: account.id_token,
          });
          const cookieStore = await cookies();
          (cookieStore as any).set("GMK", res.data.token, {
            expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            secure: true,
            path: "/",
          });
          return true;
        } catch (error: any) {
          console.error(
            "Google sign-in failed:",
            error?.response?.data?.message ?? error?.message,
          );
          return "/auth/login?error=GoogleSignIn";
        }
      }

      // Any other provider has no backend account flow yet.
      return "/auth/login?error=OAuthSignin";
    },
  },
});

export { handler as GET, handler as POST };
