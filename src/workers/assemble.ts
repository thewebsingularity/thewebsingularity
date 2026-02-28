import { queue } from "../queue.js";
import { createWorker } from "./base.js";
import { JobPayload } from "../types.js";
import { createPreviewDeployment } from "../api/vercel.js";
import { query } from "../db/index.js";

async function handleAssemble(job: { data: JobPayload }) {
  const { intake, context } = job.data;
  console.log("[assemble] building preview for", intake.requestId);

  const previewUrl = await createPreviewDeployment();

  const updated: JobPayload = {
    intake,
    context: { ...context, previewUrl }
  };

  await query("update sites set preview_url = $2 where request_id = $1", [intake.requestId, previewUrl]);
  await query("update requests set status = $2 where id = $1", [intake.requestId, "assembled"]);

  await queue.add("qa", updated, { removeOnComplete: 100, removeOnFail: 50 });
  return updated;
}

createWorker("assemble", handleAssemble);
