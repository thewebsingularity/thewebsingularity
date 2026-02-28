import fs from "node:fs/promises";
import path from "node:path";
import { env } from "../config.js";
import { queue } from "../queue.js";
import { createWorker } from "./base.js";
import { JobPayload } from "../types.js";
import { loadPrompt, renderPrompt } from "../lib/prompts.js";
import { query } from "../db/index.js";

async function writeDraft(requestId: string, content: unknown) {
  const draftsDir = path.join(process.cwd(), "data", "drafts");
  await fs.mkdir(draftsDir, { recursive: true });
  const filePath = path.join(draftsDir, `${requestId}.json`);
  await fs.writeFile(filePath, JSON.stringify(content, null, 2), "utf8");
  return filePath;
}

async function generateCopy(prompt: string, businessName: string, page: string) {
  if (env.COPY_PROVIDER === "openai" && env.OPENAI_API_KEY) {
    const model = env.OPENAI_MODEL || "gpt-4o-mini";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "You are a copywriter for small business websites." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7
      })
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`[copy] OpenAI error: ${res.status} ${text}`);
    }
    const data = (await res.json()) as any;
    const output = data?.choices?.[0]?.message?.content?.trim();
    if (output) return output;
  }

  return `Headline: ${businessName} — ${page}\n\n${prompt}\n\nCTA: Get started today.`;
}

async function handleCopy(job: { data: JobPayload }) {
  const { intake, context } = job.data;
  console.log("[copy] drafting content for", intake.requestId);

  const pages = await Promise.all(
    intake.pages.map(async (page) => {
      const template = await loadPrompt(page);
      const prompt = renderPrompt(template, {
        businessName: intake.businessName,
        industry: intake.industry,
        goals: intake.goals,
        tone: intake.tone,
        description: intake.description,
        page
      });

      const copy = await generateCopy(prompt, intake.businessName, page);

      return {
        page,
        prompt,
        copy
      };
    })
  );

  const contentDraftId = await writeDraft(intake.requestId, {
    requestId: intake.requestId,
    pages,
    generatedAt: new Date().toISOString()
  });

  const updated: JobPayload = {
    intake,
    context: { ...context, contentDraftId }
  };

  await query("update requests set status = $2 where id = $1", [intake.requestId, "copy_done"]);

  await queue.add("design", updated, { removeOnComplete: 100, removeOnFail: 50 });
  return updated;
}

createWorker("copy", handleCopy);
