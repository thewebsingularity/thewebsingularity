import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROMPT_MAP: Record<string, string> = {
  home: "home.md",
  services: "services.md",
  about: "about.md",
  contact: "contact.md"
};

export async function loadPrompt(pageName: string): Promise<string> {
  const key = pageName.trim().toLowerCase();
  const file = PROMPT_MAP[key] || "generic.md";
  const promptPath = path.join(__dirname, "..", "prompts", file);
  return fs.readFile(promptPath, "utf8");
}

export function renderPrompt(
  template: string,
  vars: Record<string, string>
): string {
  return template.replace(/{{\s*(\w+)\s*}}/g, (_, key: string) => {
    return vars[key] ?? "";
  });
}
