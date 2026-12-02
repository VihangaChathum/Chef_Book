# Chef_Book AI Setup Guide

Chef_Book uses a provider-agnostic AI backend that prefers **free, open-source local models** via **Ollama** and stores 768-dimensional recipe embeddings in Supabase PostgreSQL using **pgvector**.

## 1. Enable pgvector & Apply Migration

Run `supabase/migrations/0006_ai_pgvector_embeddings.sql` in your Supabase SQL Editor or via `npx supabase db push`. This enables `vector`, adds `recipes.embedding vector(768)`, creates an HNSW index, and defines the `match_recipes` RPC function.

## 2. Option A — Free Local Open-Source Setup (Ollama)

1. Install Ollama from https://ollama.com.
2. Pull the embedding and chat models:
   ```powershell
   ollama pull nomic-embed-text
   ollama pull llama3.2
   ```
3. Configure `.env.local`:
   ```env
   AI_PROVIDER=ollama
   AI_BASE_URL=http://localhost:11434
   AI_EMBED_MODEL=nomic-embed-text
   AI_CHAT_MODEL=llama3.2
   ```

## 3. Option B — OpenAI-Compatible Provider

Configure `.env.local` (server-side only; never use `NEXT_PUBLIC_` for `AI_API_KEY`):
```env
AI_PROVIDER=openai_compatible
AI_BASE_URL=https://api.your-provider.com
AI_API_KEY=your-server-side-api-key
AI_EMBED_MODEL=text-embedding-3-small
AI_CHAT_MODEL=your-chat-model
```

## 4. Fallback Behavior When Unconfigured

If `AI_PROVIDER=none` (default in `.env.example`) or the model server is unreachable:
- `GET /api/ai/status` reports `configured: false`.
- `POST /api/ai/search` falls back to keyword + filter matching (`mode: "keyword_fallback"`).
- `GET /api/ai/recommendations` falls back to recent published recipes (`mode: "fallback_popular"`).
- `POST /api/ai/tags/suggest` returns rule-based culinary tags (`source: "rule_based_fallback"`).
- `POST /api/ai/embeddings` and `POST /api/ai/assistant/ingredients` return `503 SERVICE_UNAVAILABLE` rather than faking AI output.
