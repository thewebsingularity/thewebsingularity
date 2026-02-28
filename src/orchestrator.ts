import { queue } from "./queue.js";
import { JobPayload } from "./types.js";

// Example entrypoint: enqueue a pipeline for a request
// In production, this would be triggered by a DB insert or API call.

async function main() {
  const payload: JobPayload = {
    intake: {
      requestId: "req_demo_001",
      businessName: "Acme Plumbing",
      industry: "Home Services",
      goals: "Generate leads and phone calls",
      pages: ["Home", "Services", "About", "Contact"],
      tone: "Professional, friendly",
      description: "Local plumbing company in Phoenix",
      contactEmail: "owner@acmeplumbing.com"
    },
    context: {
      requestId: "req_demo_001",
      templateId: "template_home_services_01"
    }
  };

  await queue.add("copy", payload, { removeOnComplete: 100, removeOnFail: 50 });
  console.log("Pipeline started for", payload.intake.requestId);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
