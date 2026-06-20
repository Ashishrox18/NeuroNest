# NeuroNest — Security & Architecture Controls

This document details the security policies, configuration controls, and validation procedures implemented to safeguard the NeuroNest platform.

---

## 1. Environment Variable Isolation

To prevent credential leakage and abuse, the platform enforces strict boundary lines between client-side bundle execution and server-side processing:

- **Server-Only API Keys**: API keys for external models (`GEMINI_API_KEY`, `GROQ_API_KEY`) are stored exclusively in `.env.local` server environment variables.
- **Client Shielding**: Neither key is prefixed with `NEXT_PUBLIC_`, ensuring they are never compiled into the Webpack/Turbopack bundle shipped to client browsers.
- **Proxy Endpoints**: The client initiates requests using local Next.js API routes (`/api/*`), which serve as reverse proxies.

---

## 2. Payload Validation & Sanitization

To mitigate injection attacks, prompt hijacking, and data corruption:

1. **Strict Types via Zod**: Incoming API route payloads are validated against rigid schemas (`lib/validators.ts`). Fields containing unexpected properties or out-of-bounds parameters are rejected with an HTTP `422 Unprocessable Entity` error.
2. **Text Sanitization (`lib/serverAI.ts`)**: Raw text input from user journals or chat boxes is sanitized using a dedicated function:
   - Removes control characters and potentially malicious scripting markers.
   - Truncates inputs to predefined character thresholds to prevent buffer or token exhaustion attacks (e.g. max 2,000 characters for journal text).

---

## 3. Rate Limiting

To protect backend APIs from Denial of Service (DoS) and excessive billing charges:

- **Client-Side Bucket Tracking**: `lib/storage.ts` maintains rate-limiting records inside the user's local browser storage.
- **Windowed Limits**: Enforces a rolling window limit of **15 requests per minute** per AI provider.
- **Graceful Fallbacks**: If the user exceeds these rates, the client-side router triggers immediate local fallbacks (e.g. pre-calculated static quest lists, pre-built wellness cards, or static chat messages) without making API fetches.
