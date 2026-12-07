import { llmsTxt } from "@/lib/llms";

export const dynamic = "force-static";

// Built once, then refreshed whenever a post is published or taken down in the dashboard.
export async function GET() {
  return new Response(await llmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
