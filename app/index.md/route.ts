import { markdown } from "@/lib/markdown";

export const revalidate = 86400;

/** The whole site as plain text, for AI agents. "/" answers with it when asked for text/markdown (next.config.ts). */
export const GET = async () => new Response(await markdown(), { headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" } });
