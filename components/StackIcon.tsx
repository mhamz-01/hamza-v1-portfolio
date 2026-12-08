import {
  siTypescript, siOpenjdk, siJavascript, siPython, siReact, siNextdotjs, siTailwindcss, siShadcnui,
  siExpress, siNodedotjs, siPostgresql, siSupabase,  siExpo, siFastapi, siDjango,
  siVercel, siRailway, siDocker, siAnthropic, siClaude, siGithub, siGithubactions, siNpm,
  siTanstack, siThreedotjs, siNeon, siCloudflare, siClerk,
} from "simple-icons";

type Glyph = { path: string };

/** Brand marks come from simple-icons (single-colour paths, drawn in the text colour). */
const brand: Record<string, Glyph> = {
  "TypeScript": siTypescript, "JavaScript": siJavascript, "Python": siPython, "Java": siOpenjdk,
  "React": siReact, "React Native": siReact, "Next.js": siNextdotjs,
  "Tailwind CSS": siTailwindcss, "shadcn/ui": siShadcnui, "Node.js": siNodedotjs,
  "Express": siExpress, "PostgreSQL": siPostgresql, "Supabase": siSupabase,
  "Git / GitHub": siGithub, "Expo": siExpo, "FastAPI": siFastapi, "Django": siDjango,
  "Vercel": siVercel, "Railway": siRailway, "Docker": siDocker, "LLM APIs": siAnthropic, "Claude": siClaude, "AI coding tools": siClaude, "GitHub Actions": siGithubactions, "npm": siNpm,
  "TanStack Query": siTanstack, "Three.js": siThreedotjs, "Neon": siNeon, "Cloudflare R2": siCloudflare, "Clerk": siClerk,
};

/** Simple 24x24 strokes for things that have no brand mark. */
const line: Record<string, string> = {
  "AWS Lambda": "M5 20 11 5h2.5M10 11.5 18 20", // lambda λ
  "REST APIs": "M8 7 3 12l5 5M16 7l5 5-5 5M14 5l-4 14", // </>
  "Agentic AI": "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18", // spark
  
};
const fallback = "M4 12h16M12 4v16";

export default function StackIcon({ name }: { name: string }) {
  const b = brand[name];
  if (b) {
    return (
      <svg className="sicon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d={b.path} /></svg>
    );
  }
  return (
    <svg className="sicon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={line[name] ?? fallback} />
    </svg>
  );
}
