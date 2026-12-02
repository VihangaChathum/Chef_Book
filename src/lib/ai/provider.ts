import { AuthAppError } from "../auth/errors.ts";
import { getAiConfig, isAiConfigured, type AiConfig } from "./config.ts";

export interface AiProviderClient {
  readonly isConfigured: boolean;
  embedText: (text: string) => Promise<number[]>;
  generateText: (systemPrompt: string, userPrompt: string) => Promise<string>;
}

/**
 * Creates a provider client for free local Ollama or an OpenAI-compatible API.
 * Throws 503 SERVICE_UNAVAILABLE when unconfigured or unreachable.
 */
export function createAiProvider(
  config: AiConfig = getAiConfig(),
): AiProviderClient {
  const configured = isAiConfigured(config);

  async function embedText(text: string): Promise<number[]> {
    if (!configured) {
      throw new AuthAppError(
        "AI embedding service is not configured. Set AI_PROVIDER=ollama or openai_compatible.",
        503,
        "SERVICE_UNAVAILABLE",
      );
    }

    try {
      if (config.provider === "ollama") {
        const res = await fetch(`${config.baseUrl}/api/embed`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: config.embedModel, input: text }),
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) {
          throw new Error(`Ollama embed error: ${res.status}`);
        }
        const data = (await res.json()) as {
          embeddings?: number[][];
          embedding?: number[];
        };
        const vector = data.embeddings?.[0] ?? data.embedding;
        if (!Array.isArray(vector) || vector.length === 0) {
          throw new Error("Invalid embedding response from Ollama.");
        }
        return vector;
      }

      const res = await fetch(`${config.baseUrl}/v1/embeddings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({ model: config.embedModel, input: text }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        throw new Error(`Embedding API error: ${res.status}`);
      }
      const data = (await res.json()) as {
        data?: Array<{ embedding?: number[] }>;
      };
      const vector = data.data?.[0]?.embedding;
      if (!Array.isArray(vector) || vector.length === 0) {
        throw new Error("Invalid embedding response.");
      }
      return vector;
    } catch (err) {
      if (err instanceof AuthAppError) throw err;
      throw new AuthAppError(
        "AI embedding service is currently unreachable.",
        503,
        "SERVICE_UNAVAILABLE",
      );
    }
  }

  async function generateText(
    systemPrompt: string,
    userPrompt: string,
  ): Promise<string> {
    if (!configured) {
      throw new AuthAppError(
        "AI generation service is not configured. Set AI_PROVIDER=ollama or openai_compatible.",
        503,
        "SERVICE_UNAVAILABLE",
      );
    }

    try {
      if (config.provider === "ollama") {
        const res = await fetch(`${config.baseUrl}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: config.chatModel,
            stream: false,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          }),
          signal: AbortSignal.timeout(25000),
        });
        if (!res.ok) {
          throw new Error(`Ollama chat error: ${res.status}`);
        }
        const data = (await res.json()) as {
          message?: { content?: string };
        };
        const content = data.message?.content?.trim();
        if (!content) {
          throw new Error("Empty response from Ollama.");
        }
        return content;
      }

      const res = await fetch(`${config.baseUrl}/v1/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.chatModel,
          temperature: 0.4,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) {
        throw new Error(`Chat API error: ${res.status}`);
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new Error("Empty response from AI provider.");
      }
      return content;
    } catch (err) {
      if (err instanceof AuthAppError) throw err;
      throw new AuthAppError(
        "AI generation service is currently unreachable.",
        503,
        "SERVICE_UNAVAILABLE",
      );
    }
  }

  return {
    isConfigured: configured,
    embedText,
    generateText,
  };
}
