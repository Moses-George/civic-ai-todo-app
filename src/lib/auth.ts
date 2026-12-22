import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { markPasswordResetEmailFailure } from "@/lib/password-reset-email-failures";
import prisma from "@/lib/prisma";

const baseURL = process.env.BETTER_AUTH_URL;
const authSecret = process.env.BETTER_AUTH_SECRET;

if (process.env.NODE_ENV === "production") {
  if (!authSecret || authSecret.length < 32) {
    throw new Error(
      "BETTER_AUTH_SECRET must be at least 32 characters in production.",
    );
  }
  if (!baseURL) {
    throw new Error("BETTER_AUTH_URL must be configured in production.");
  }
}

export const auth = betterAuth({
  baseURL,
  secret: authSecret,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }, request) => {
      try {
        await sendPasswordResetEmail({
          email: user.email,
          name: user.name,
          url,
        });
      } catch (error) {
        markPasswordResetEmailFailure(request);
        throw error;
      }
    },
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
  },
  trustedOrigins: [
    ...(baseURL ? [new URL(baseURL).origin] : []),
    ...(process.env.NODE_ENV === "production"
      ? []
      : ["http://localhost:3000", "http://localhost:3001"]),
  ],
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
  },
});