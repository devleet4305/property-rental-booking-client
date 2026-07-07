import { betterAuth } from "better-auth"

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  appName: "Property Rental & Booking Platform",

  emailAndPassword: {
    enabled: true,
    sendEmailVerificationOnSignUp: false
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      redirectURI: (process.env.BETTER_AUTH_URL || "http://localhost:3000") + "/api/auth/callback/google"
    }
  },

  database: null, // Using custom backend, not Better Auth database

  // Advanced configuration
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24 // 1 day
  },

  account: {
    accountLinking: {
      enabled: false
    }
  }
})
