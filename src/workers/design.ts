import { queue } from "../queue.js";
import { createWorker } from "./base.js";
import { JobPayload } from "../types.js";
import { query } from "../db/index.js";

async function handleDesign(job: { data: JobPayload }) {
  const { intake, context } = job.data;
  console.log("[design] applying brand for", intake.requestId);

  const designPackId = `design_${intake.requestId}`;

  const updated: JobPayload = {
    intake,
    context: { ...context, designPackId }
  };

  await query("update requests set status = $2 where id = $1", [intake.requestId, "design_done"]);

  await queue.add("assemble", updated, { removeOnComplete: 100, removeOnFail: 50 });
  return updated;
}

createWorker("design", handleDesign);
