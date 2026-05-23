import { NextRequest, NextResponse } from "next/server";
import { generateStream } from "@/lib/mimo";
import { buildSystemPrompt, buildUserPrompt, type AgentType } from "@/lib/prompts";

const VALID_AGENTS: AgentType[] = ["unit", "integration", "edge-case", "performance"];
const VALID_LANGUAGES = ["python", "javascript", "typescript", "java", "go", "rust"];

export async function POST(request: NextRequest) {
  let body: { code?: string; language?: string; agents?: string[] };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body" },
      { status: 400 }
    );
  }

  const { code, language, agents } = body;

  // Validation
  if (!code || typeof code !== "string" || code.trim().length === 0) {
    return NextResponse.json(
      { error: "Code is required and must be a non-empty string" },
      { status: 400 }
    );
  }

  if (!language || !VALID_LANGUAGES.includes(language)) {
    return NextResponse.json(
      {
        error: `Invalid language. Must be one of: ${VALID_LANGUAGES.join(", ")}`,
      },
      { status: 400 }
    );
  }

  if (
    !agents ||
    !Array.isArray(agents) ||
    agents.length === 0 ||
    !agents.every((a) => VALID_AGENTS.includes(a as AgentType))
  ) {
    return NextResponse.json(
      {
        error: `At least one valid agent must be selected. Options: ${VALID_AGENTS.join(", ")}`,
      },
      { status: 400 }
    );
  }

  const selectedAgents = agents as AgentType[];

  // Stream responses as Server-Sent Events
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
        );
      };

      try {
        for (const agent of selectedAgents) {
          send({ type: "agent_start", agent });

          const systemPrompt = buildSystemPrompt(agent, language);
          const userPrompt = buildUserPrompt(code.trim(), language, agent);

          for await (const chunk of generateStream({
            systemPrompt,
            userPrompt,
          })) {
            if (chunk.done) break;
            send({ type: "content", agent, content: chunk.content });
          }

          send({ type: "agent_end", agent });
        }

        send({ type: "done" });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error occurred";
        send({ type: "error", error: message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
