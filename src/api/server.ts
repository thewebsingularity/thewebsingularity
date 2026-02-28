import http from "node:http";
import { z } from "zod";
import { queue } from "../queue.js";
import { JobPayload, RequestIntake } from "../types.js";
import { query } from "../db/index.js";

const IntakeSchema = z.object({
  requestId: z.string(),
  businessName: z.string(),
  industry: z.string(),
  goals: z.string(),
  pages: z.array(z.string()).min(1),
  tone: z.string(),
  description: z.string(),
  contactEmail: z.string().email(),
  templateId: z.string().default("template_home_services_01")
});

function json(res: http.ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

async function persistIntake(intake: RequestIntake, templateId: string) {
  await query(
    "insert into requests (id, status, intake_json, template_id) values ($1, $2, $3::jsonb, $4)",
    [intake.requestId, "queued", JSON.stringify(intake), templateId]
  );
  await query(
    "insert into sites (id, request_id, auto_publish, require_approval) values ($1, $2, $3, $4)",
    [intake.requestId, intake.requestId, false, true]
  );
}

async function loadIntake(requestId: string) {
  const rows = await query<{ intake_json: RequestIntake; template_id: string }>(
    "select intake_json, template_id from requests where id = $1",
    [requestId]
  );
  return rows[0];
}

async function loadStatus(requestId: string) {
  const rows = await query<{ status: string; preview_url: string | null; prod_url: string | null }>(
    "select r.status, s.preview_url, s.prod_url from requests r left join sites s on s.request_id = r.id where r.id = $1",
    [requestId]
  );
  return rows[0];
}

async function markApproved(requestId: string) {
  await query("update requests set status = $2 where id = $1", [requestId, "approved"]);
}

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/intake") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const parsed = IntakeSchema.parse(JSON.parse(body));
        const payload: JobPayload = {
          intake: {
            requestId: parsed.requestId,
            businessName: parsed.businessName,
            industry: parsed.industry,
            goals: parsed.goals,
            pages: parsed.pages,
            tone: parsed.tone,
            description: parsed.description,
            contactEmail: parsed.contactEmail
          },
          context: {
            requestId: parsed.requestId,
            templateId: parsed.templateId
          }
        };

        await persistIntake(payload.intake, parsed.templateId);
        await queue.add("copy", payload, { removeOnComplete: 100, removeOnFail: 50 });
        return json(res, 202, { status: "queued", requestId: parsed.requestId });
      } catch (err: any) {
        return json(res, 400, { error: err?.message ?? "invalid request" });
      }
    });
    return;
  }

  if (req.method === "GET" && req.url?.startsWith("/status/")) {
    const requestId = req.url.split("/")[2];
    const status = await loadStatus(requestId);
    if (!status) return json(res, 404, { error: "not found" });
    return json(res, 200, { requestId, ...status });
  }

  if (req.method === "POST" && req.url?.startsWith("/approve/")) {
    const requestId = req.url.split("/")[2];
    const data = await loadIntake(requestId);
    if (!data) return json(res, 404, { error: "not found" });

    const payload: JobPayload = {
      intake: data.intake_json,
      context: {
        requestId,
        templateId: data.template_id,
        approved: true
      }
    };

    await markApproved(requestId);
    await queue.add("publish", payload, { removeOnComplete: 100, removeOnFail: 50 });
    return json(res, 202, { status: "approved", requestId });
  }

  json(res, 404, { error: "not found" });
});

const port = Number(process.env.PORT || 3001);
server.listen(port, () => {
  console.log(`API listening on :${port}`);
});
