import { z } from "zod";

const EnvSchema = z.object({
  REDIS_URL: z.string().optional(),
  REDIS_HOST: z.string().default("127.0.0.1"),
  REDIS_PORT: z.string().default("6379"),
  REDIS_PASSWORD: z.string().optional(),
  QUEUE_NAME: z.string().default("website-factory"),
  AUTO_PUBLISH: z.string().default("false"),
  REQUIRE_APPROVAL: z.string().default("true"),
  VERCEL_TOKEN: z.string().optional(),
  VERCEL_TEAM_ID: z.string().optional(),
  VERCEL_PROJECT_ID: z.string().optional(),
  VERCEL_PREVIEW_HOOK: z.string().optional(),
  VERCEL_PROD_HOOK: z.string().optional(),
  DATABASE_URL: z.string().optional(),
  COPY_PROVIDER: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().optional()
});

export const env = EnvSchema.parse({
  REDIS_URL: process.env.REDIS_URL,
  REDIS_HOST: process.env.REDIS_HOST,
  REDIS_PORT: process.env.REDIS_PORT,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,
  QUEUE_NAME: process.env.QUEUE_NAME,
  AUTO_PUBLISH: process.env.AUTO_PUBLISH,
  REQUIRE_APPROVAL: process.env.REQUIRE_APPROVAL,
  VERCEL_TOKEN: process.env.VERCEL_TOKEN,
  VERCEL_TEAM_ID: process.env.VERCEL_TEAM_ID,
  VERCEL_PROJECT_ID: process.env.VERCEL_PROJECT_ID,
  VERCEL_PREVIEW_HOOK: process.env.VERCEL_PREVIEW_HOOK,
  VERCEL_PROD_HOOK: process.env.VERCEL_PROD_HOOK,
  DATABASE_URL: process.env.DATABASE_URL,
  COPY_PROVIDER: process.env.COPY_PROVIDER,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL
});

export const flags = {
  autoPublish: env.AUTO_PUBLISH === "true",
  requireApproval: env.REQUIRE_APPROVAL !== "false"
};
