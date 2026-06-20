# NeuroNest — System Architecture

This document describes the high-level architecture of NeuroNest. The system is designed using Next.js, with strict boundaries between the client-side user interface, client-side data storage, and secure server-side API routes that interface with AI providers (Gemini & Groq).

---

## 1. System Topology Flow

The client interface is completely decoupled from direct API execution keys. All AI-powered requests are proxied via secure Next.js server-side routes, which execute rate-limiting, validation, and clinical stress profiling logic.

```
+─────────────────────────────────────────────────────────────────────────────+
|                                CLIENT BROWSER                               |
|                                                                             |
|  +──────────────────+      +──────────────────+      +───────────────────+  |
|  |     UI Pages     |      |  UI Components   |      |   LocalStorage    |  |
|  | (Onboarding,     |      |  (DailyQuests,   |      |  (Zod validated   |  |
|  |  Dashboard, etc.)|      |   NeuroBot, etc.)|      |   Profile & Logs) |  |
|  +────────▲─────────+      +────────▲─────────+      +─────────▲─────────+  |
|           │                         │                          │            |
|           └───────────┬─────────────┘                          │            |
|                       │ (Direct Actions / State)               │ (Read/Write|
|                       ▼                                        │  with Zod) |
|            +──────────────────────+                            │            |
|            |   useNeuroStore      ◄────────────────────────────┘            |
|            |   (Zastand-like Store|                                         |
|            |    & storage hooks)  |                                         |
|            +──────────┬───────────+                                         |
|                       │                                                     |
|                       │ (Calls Client API Proxy)                            |
|                       ▼                                                     |
|            +──────────────────────+                                         |
|            |      aiRouter        |                                         |
|            |  (lib/aiRouter.ts)   |                                         |
|            +──────────┬───────────+                                         |
+───────────────────────┼─────────────────────────────────────────────────────+
                        │
                        │ (HTTP POST Request with Zod validation payload)
                        ▼
+─────────────────────────────────────────────────────────────────────────────+
|                           NEXT.JS SERVER (BACKEND)                          |
|                                                                             |
|  +───────────────────────────────────────────────────────────────────────+  |
|  |                        Server API Route Handlers                      |  |
|  |                       (app/api/[feature]/route.ts)                    |  |
|  |                                                                       |  |
|  |  +───────────────────+      +───────────────────+                     |  |
|  |  |  Zod Payload      |      |  Decision Engine  |                     |  |
|  |  |  Validation       |      |  Pipeline         |                     |  |
|  |  +─────────┬─────────+      +─────────┬─────────+                     |  |
|  |            │                          │                               |  |
|  |            ▼                          ▼                               |  |
|  |     +──────────────+           +──────────────+                       |  |
|  |     |  sanitize()  |           | rateLimit()  |                       |  |
|  |     +──────┬───────+           +──────┬───────+                       |  |
|  +────────────┼──────────────────────────┼───────────────────────────────+  |
|               │                          │                                  |
|               └──────────────┬───────────┘                                  |
|                              │                                              |
|                              ▼                                              |
|                 +──────────────────────────+                                |
|                 |    AI Provider Manager   |                                |
|                 |     (lib/serverAI.ts)    |                                |
|                 +────────────┬─────────────+                                |
+──────────────────────────────┼──────────────────────────────────────────────+
                               │
            ┌──────────────────┴──────────────────┐
            │ (Primary: REST / SDK)               │ (Fallback / Chat)
            ▼                                     ▼
   +─────────────────+                   +─────────────────+
   |   Google Gemini |                   |    Groq Cloud   |
   |   API (Server)  |                   |   API (Server)  |
   +─────────────────+                   +─────────────────+
```

---

## 2. Component Design Boundaries

### Client Layer
- **State Management & Hooks**: `useNeuroStore` is the central hub managing user settings, profile variables, local progress, and journal history.
- **LocalStorage Storage (`lib/storage.ts`)**: Acts as our client database. Reads and writes are validated using Zod schemas (`lib/validators.ts`) to prevent state corruption.
- **Client AI Router (`lib/aiRouter.ts`)**: Consolidates client-side interfaces. UI components make simple typed promises (e.g. `routeStressFingerprint`) which translate into REST requests to local Next.js `/api/*` endpoints.

### Secure Server Layer
- **API Routes (`app/api/*`)**: Houses endpoints that handle resource-intensive calculations or API-key authorization operations.
- **Decision Engine Pipeline**: Encapsulates clinical steps like sentiment analysis, distortion checking, and risk mapping into structured JSON outputs.
- **AI Manager (`lib/serverAI.ts`)**: Interfaces with external AI clients, formats system prompts, extracts clean JSON fields, and manages key credentials.

---

## 3. Data Integrity & Types

To ensure consistency, compile-time interfaces (`types/index.ts`) correspond directly with run-time Zod schemas (`lib/validators.ts`). If the server or client receives objects matching these schemas, it is guaranteed that no property mismatches occur during processing.
