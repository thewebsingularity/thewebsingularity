import { createWorker } from "./base.js";
import { JobPayload } from "../types.js";
import { flags } from "../config.js";
import { createProductionDeployment } from "../api/vercel.js";
import { query } from "../db/index.js";

async function handlePublish(job: { data: JobPayload }) {
  const { intake, context } = job.data;
  console.log("[publish] gating for", intake.requestId);

  if (flags.requireApproval && !context.approved) {
    console.log("[publish] approval required — halting", intake.requestId);
    return job.data;
  }

  if (!flags.autoPublish && !context.approved) {
    console.log("[publish] auto-publish disabled — waiting", intake.requestId);
    return job.data;
  }

  const prodUrl = await createProductionDeployment();

  const updated: JobPayload = {
    intake,
    context: { ...context, previewUrl: context.previewUrl, approved: true, prodUrl }
  };

  await query("update sites set prod_url = $2 where request_id = $1", [intake.requestId, prodUrl]);
  await query("update requests set status = $2 where id = $1", [intake.requestId, "published"]);

  console.log("[publish] deployed to", prodUrl);
  return updated;
}

createWorker("publish", handlePublish);
