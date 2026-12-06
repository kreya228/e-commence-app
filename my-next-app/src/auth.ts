import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(6).max(128),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        await connectToDatabase();
        const user = await User.findOne({ email: email.toLowerCase() })
          .select("_id name email password role")
          .lean();

        if (!user?.password) return null;
        const passwordMatches = await bcrypt.compare(password, user.password);
        if (!passwordMatches) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider !== "google" || !user.email) return true;

      await connectToDatabase();
      const existing = await User.findOne({
        email: user.email.toLowerCase(),
      });
      if (!existing) {
        await User.create({
          name:
            user.name ||
            (typeof profile?.name === "string" ? profile.name : "") ||
            user.email.split("@")[0],
          email: user.email.toLowerCase(),
          image: typeof user.image === "string" ? user.image : undefined,
          googleId: account.providerAccountId,
          role: "USER",
        });
      } else if (!existing.googleId) {
        existing.googleId = account.providerAccountId;
        if (!existing.image && user.image) existing.image = user.image;
        await existing.save();
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role =
          "role" in user && user.role === "ADMIN"
          ? "ADMIN"
            : "USER";
      }
      if (!token.id && token.email) {
        await connectToDatabase();
        const dbUser = await User.findOne({ email: token.email.toLowerCase() })
          .select("_id role")
          .lean();
        if (dbUser) {
          token.id = dbUser._id.toString();
          token.role = dbUser.role === "ADMIN" ? "ADMIN" : "USER";
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id =
          typeof token.id === "string" ? token.id : "";
        session.user.role =
          token.role === "ADMIN" ? "ADMIN" : "USER";
      }
      return session;
    },
  },
});
