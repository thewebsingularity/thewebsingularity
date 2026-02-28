import { env } from "../config.js";

type VercelDeployment = {
  url: string;
};

async function triggerHook(hookUrl: string): Promise<string> {
  const res = await fetch(hookUrl, { method: "POST" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`[vercel] hook failed: ${res.status} ${text}`);
  }
  const data = (await res.json()) as VercelDeployment;
  return data.url ? `https://${data.url}` : "";
}

async function createDeployment(target: "preview" | "production"): Promise<string> {
  if (target === "preview" && env.VERCEL_PREVIEW_HOOK) {
    return triggerHook(env.VERCEL_PREVIEW_HOOK);
  }
  if (target === "production" && env.VERCEL_PROD_HOOK) {
    return triggerHook(env.VERCEL_PROD_HOOK);
  }

  if (!env.VERCEL_TOKEN || !env.VERCEL_PROJECT_ID) {
    console.log("[vercel] missing token/project, returning stub URL");
    return target === "preview"
      ? "https://preview.example.com/stub"
      : "https://www.example.com/stub";
  }

  const res = await fetch("https://api.vercel.com/v13/deployments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.VERCEL_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: env.VERCEL_PROJECT_ID,
      project: env.VERCEL_PROJECT_ID,
      target,
      gitSource: {
        type: "github",
        repo: "your-org/your-repo"
      }
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`[vercel] deploy failed: ${res.status} ${text}`);
  }

  const data = (await res.json()) as VercelDeployment;
  return data.url ? `https://${data.url}` : "";
}

export async function createPreviewDeployment(): Promise<string> {
  return createDeployment("preview");
}

export async function createProductionDeployment(): Promise<string> {
  return createDeployment("production");
}
