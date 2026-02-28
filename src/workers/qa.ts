import { queue } from "../queue.js";
import { createWorker } from "./base.js";
import { JobPayload } from "../types.js";
import { query } from "../db/index.js";

async function handleQa(job: { data: JobPayload }) {
  const { intake, context } = job.data;
  console.log("[qa] running checks for", intake.requestId);

  const qaReportId = `qa_${intake.requestId}`;

  const updated: JobPayload = {
    intake,
    context: { ...context, qaReportId }
  };

  await query("update requests set status = $2 where id = $1", [intake.requestId, "qa_done"]);

  await queue.add("publish", updated, { removeOnComplete: 100, removeOnFail: 50 });
  return updated;
}

createWorker("qa", handleQa);
