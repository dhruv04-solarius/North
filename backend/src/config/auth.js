import { betterAuth } from "better-auth";
import { Kysely, PostgresDialect } from "kysely";
import pg from "pg";
import crypto from "node:crypto";
import dotenv from "dotenv";
dotenv.config();

const { Pool } = pg;

const kyselyDb = new Kysely({
  dialect: new PostgresDialect({
    pool: new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
    }),
  }),
});

export const auth = betterAuth({
  database: { db: kyselyDb, type: "postgres" },
  emailAndPassword: { enabled: true, requireEmailVerification: false },
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:4000",
  secret: process.env.BETTER_AUTH_SECRET || "north-dev-secret-change-in-production",
  // Our schema uses plural, snake_case table/column names (see migrations
  // 001 and 002), while Better Auth's defaults are singular camelCase
  // ("user", "session", "account", "verification" with fields like
  // emailVerified/createdAt). Without these explicit modelName + fields
  // mappings, the adapter queries tables/columns that don't exist and every
  // auth call fails with an opaque "Something went wrong."
  user: {
    modelName: "users",
    fields: {
      emailVerified: "email_verified",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    additionalFields: {
      username:    { type: "string",  required: false, fieldName: "username" },
      role:        { type: "string",  required: false, defaultValue: "buyer", fieldName: "role" },
      isSuspended: { type: "boolean", required: false, defaultValue: false,   fieldName: "is_suspended" },
    },
  },
  session: {
    modelName: "sessions",
    fields: {
      userId: "user_id",
      expiresAt: "expires_at",
      ipAddress: "ip_address",
      userAgent: "user_agent",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  account: {
    modelName: "accounts",
    fields: {
      userId: "user_id",
      accountId: "account_id",
      providerId: "provider_id",
      accessToken: "access_token",
      refreshToken: "refresh_token",
      idToken: "id_token",
      accessTokenExpiresAt: "access_token_expires_at",
      refreshTokenExpiresAt: "refresh_token_expires_at",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  verification: {
    modelName: "verifications",
    fields: {
      expiresAt: "expires_at",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  trustedOrigins: [process.env.CLIENT_URL || "http://localhost:3000"],
  advanced: {
    cookiePrefix: "north",
    // users.id is a native Postgres UUID column (see 001_create_users.sql),
    // but Better Auth's default ID generator emits non-UUID strings (e.g.
    // "JoRfCMn5nQ0QHYpuJXQgbGZQIbDu8GzE"), which Postgres rejects with
    // "invalid input syntax for type uuid". Forcing every model's id to a
    // real UUID fixes user creation and stays valid for the TEXT-typed
    // id columns on sessions/accounts/verifications too.
    database: {
      generateId: () => crypto.randomUUID(),
    },
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  },
});
