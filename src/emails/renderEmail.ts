import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mjml2html from "mjml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cache = new Map<string, string>();

export async function render(
  templateName: string,
  data: Record<string, string | number>,
): Promise<string> {
  if (!cache.has(templateName)) {
    const filePath = path.join(__dirname, "templates", `${templateName}.mjml`);
    const raw = fs.readFileSync(filePath, "utf-8");
    const result = await mjml2html(raw); // now async in mjml v5
    cache.set(templateName, result.html);
  }

  let html = cache.get(templateName)!;
  for (const [key, value] of Object.entries(data)) {
    html = html.replaceAll(
      new RegExp(`{{\\s*${key}\\s*}}`, "g"),
      String(value),
    );
  }
  return html;
}
