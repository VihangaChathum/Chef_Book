export type AiProviderType = "ollama" | "openai_compatible" | "none";

export interface AiConfig {
  provider: AiProviderType;
  baseUrl: string;
  apiKey: string | null;
  embedModel: string;
  chatModel: string;
  embeddingDimensions: number;
}

export interface PublicAiStatus {
  configured: boolean;
  provider: AiProviderType;
  embedModel: string;
  chatModel: string;
  embeddingDimensions: number;
}

const VALID_PROVIDERS: readonly AiProviderType[] = [
  "ollama",
  "openai_compatible",
  "none",
];

/**
 * Reads server-only AI configuration from environment variables.
 * Never expose AI_API_KEY to browser code.
 */
export function getAiConfig(
  env: Record<string, string | undefined> = process.env,
): AiConfig {
  const rawProvider = (env.AI_PROVIDER ?? "none").trim().toLowerCase();
  const provider: AiProviderType = VALID_PROVIDERS.includes(
    rawProvider as AiProviderType,
  )
    ? (rawProvider as AiProviderType)
    : "none";

  const baseUrl = (env.AI_BASE_URL ?? "http://localhost:11434")
    .trim()
    .replace(/\/+$/, "");
  const apiKey = env.AI_API_KEY?.trim() || null;
  const embedModel = (env.AI_EMBED_MODEL ?? "nomic-embed-text").trim();
  const chatModel = (env.AI_CHAT_MODEL ?? "llama3.2").trim();

  return {
    provider,
    baseUrl,
    apiKey,
    embedModel,
    chatModel,
    embeddingDimensions: 768,
  };
}

export function isAiConfigured(config: AiConfig): boolean {
  if (config.provider === "none") return false;
  if (!config.baseUrl) return false;
  if (config.provider === "openai_compatible" && !config.apiKey) return false;
  return true;
}

export function getPublicAiStatus(
  env: Record<string, string | undefined> = process.env,
): PublicAiStatus {
  const config = getAiConfig(env);
  return {
    configured: isAiConfigured(config),
    provider: config.provider,
    embedModel: config.embedModel,
    chatModel: config.chatModel,
    embeddingDimensions: config.embeddingDimensions,
  };
}
