import { Queue, QueueEvents } from "bullmq";
import IORedis from "ioredis";
import { env } from "./config.js";

export const connection = env.REDIS_URL
  ? new IORedis(env.REDIS_URL)
  : new IORedis({
      host: env.REDIS_HOST,
      port: Number(env.REDIS_PORT),
      password: env.REDIS_PASSWORD || undefined
    });

export const queue = new Queue(env.QUEUE_NAME, { connection });
export const queueEvents = new QueueEvents(env.QUEUE_NAME, { connection });
