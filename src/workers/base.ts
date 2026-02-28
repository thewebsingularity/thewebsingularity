import { Worker, Job } from "bullmq";
import { connection, queue } from "../queue.js";
import { JobPayload } from "../types.js";

export function createWorker(
  name: string,
  handler: (job: Job<JobPayload>) => Promise<JobPayload>
) {
  return new Worker<JobPayload>(
    queue.name,
    async (job) => {
      if (job.name !== name) return job.data;
      const updated = await handler(job);
      return updated;
    },
    { connection }
  );
}
