import { AgentType } from "./prompts";

/**
 * MiMo API Client
 * Uses OpenAI-compatible SDK to communicate with Xiaomi MiMo.
 */

export interface GenerateOptions {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface StreamChunk {
  content: string;
  done: boolean;
}

function getApiKey(): string {
  const key = process.env.MIMO_API_KEY;
  if (!key) throw new Error("MIMO_API_KEY environment variable is not set");
  return key;
}

function getBaseUrl(): string {
  return process.env.MIMO_API_BASE_URL || "https://api.mimo.example.com/v1";
}

function getModel(): string {
  return process.env.MIMO_MODEL || "MiMo-MoE-A3B-Thinking";
}

export async function* generateStream(
  options: GenerateOptions
): AsyncGenerator<StreamChunk> {
  const apiKey = getApiKey();
  const baseUrl = getBaseUrl();
  const model = getModel();
  const maxTokens = options.maxTokens || parseInt(process.env.MIMO_MAX_TOKENS || "8192");

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: options.systemPrompt },
        { role: "user", content: options.userPrompt },
      ],
      max_tokens: maxTokens,
      temperature: options.temperature ?? 0.3,
      stream: true,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "Unknown error");
    throw new Error(`MiMo API error ${response.status}: ${errText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data: ")) continue;

      const data = trimmed.slice(6);
      if (data === "[DONE]") {
        yield { content: "", done: true };
        return;
      }

      try {
        const parsed = JSON.parse(data);
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) {
          yield { content: delta, done: false };
        }
      } catch {
        // Skip malformed chunks
      }
    }
  }

  yield { content: "", done: true };
}

/**
 * Non-streaming generate (for simpler usage)
 */
export async function generate(options: GenerateOptions): Promise<string> {
  const apiKey = getApiKey();
  const baseUrl = getBaseUrl();
  const model = getModel();
  const maxTokens = options.maxTokens || parseInt(process.env.MIMO_MAX_TOKENS || "8192");

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: options.systemPrompt },
        { role: "user", content: options.userPrompt },
      ],
      max_tokens: maxTokens,
      temperature: options.temperature ?? 0.3,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "Unknown error");
    throw new Error(`MiMo API error ${response.status}: ${errText}`);
  }

  const result = await response.json();
  return result.choices?.[0]?.message?.content || "";
}
