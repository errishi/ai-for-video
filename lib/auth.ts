import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { ConnectToDatabase } from "./db";
import User from "@/models/User.model";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  providers: [
    // GithubProvider({
    //   clientId: process.env.GITHUB_ID!,
    //   clientSecret: process.env.GITHUB_SECRET!,
    // }),

    CredentialsProvider({
        name: "Credentials",
        credentials: {
            email: {label: "Email", type: "text"},
            password: {label: "Password", type: "password"}
        },

        async authorize(credentials) {
            if (!credentials?.email || !credentials?.password) {
                throw new Error("Please enter both email and password.");
            }

            try {
                await ConnectToDatabase();
                const normalizedEmail = credentials.email.toLowerCase().trim();
                const user = await User.findOne({ email: normalizedEmail });

                if (!user) {
                    throw new Error("No account found with this email.");
                }

                const isValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isValid) {
                    throw new Error("Invalid password. Please try again.");
                }

                return {
                    id: user._id.toString(),
                    email: user.email,
                };
            } catch (error: any) {
                console.error("Auth error:", error);
                throw new Error(error?.message || "Authentication failed");
            }
        }

    })
  ],

  callbacks:{
    async jwt({token, user}){
        if(user){
            token.id = user.id;
        }
        return token;
    },
    async session({session, user, token}){
        if(session.user){
            session.user.id = token.id as string;
        }
        return session;
    },
  },

  pages:{
    signIn: "/login",
    error: "/login"
  },

  session:{
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  secret: process.env.NEXTAUTH_SECRET
};