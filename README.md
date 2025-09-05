# LegalEaseAI (React + Node.js Edition)

A prototype application to simplify legal documents:
- Upload a document (PDF / DOCX / TXT)
- Get a plain-language summary
- View clause-by-clause explanations
- See detected risks and glossary
- Ask contextual Q&A about the document

DISCLAIMER: This tool provides informational summaries only and is NOT legal advice. Always consult a qualified attorney for decisions with legal impact.

---

## 1. Architecture Overview

```
frontend (React + Vite)
  |
  |-- POST /api/process-doc  (multipart/form-data)
  |       Returns summary, clauses, glossary, risks
  |
  |-- POST /api/qa           (JSON)
          Returns answer + cited clauses
backend (Express + TypeScript)
  - File parsing (pdf-parse, mammoth)
  - Text cleaning & chunking
  - AI provider abstraction (Vertex AI or OpenAI)
  - Risk detection (regex heuristic)
  - Embedding stub (extend for vector search)
```

## 2. Features (Current Prototype)

- Summarization (single-pass over concatenated chunks)
- Clause segmentation (blank lines + heading heuristics)
- Clause plain-English explanation (one AI call per batch — currently sequential)
- Risk detection (regex patterns)
- Glossary extraction (basic heuristic)
- Q&A (naive retrieval over clauses using cosine on stub embeddings; easily replace with real vector DB)

## 3. Prerequisites

- Node.js 18+
- (Optional) Google Cloud project for Vertex AI OR OpenAI API key
- yarn or npm

## 4. Environment Variables

Backend (.env):
```
PORT=4000
AI_PROVIDER=openai            # or: vertex
OPENAI_API_KEY=sk-xxxx
VERTEX_PROJECT_ID=your-project
VERTEX_LOCATION=us-central1
VERTEX_MODEL_NAME=gemini-1.5-pro
VERTEX_API_BASE=https://vertexai.googleapis.com
MAX_UPLOAD_MB=12
ALLOWED_FILE_TYPES=pdf,docx,txt
LOG_LEVEL=info
AUTH_API_KEY=change_me_key
EMBED_MODEL=openai-text-embedding-3-small
SUMMARY_MAX_CHARS=16000
```

Frontend (.env):
```
VITE_API_BASE=http://localhost:4000
VITE_API_KEY=change_me_key
```

## 5. Install & Run

Backend:
```
cd backend
cp .env.example .env
# edit credentials
yarn install
yarn dev
```

Frontend:
```
cd frontend
cp .env.example .env
yarn install
yarn dev
```

Open: http://localhost:5173

## 6. API Endpoints

### POST /api/process-doc
multipart/form-data:
- file: (PDF/DOCX/TXT)
- sessionId: UUID

Response:
```
{
  "summary": "...",
  "clauses": [{ "index":0, "text":"...", "explanation":"...", "risks":["..."] }],
  "glossary":[{"term":"...","definition":"..."}],
  "riskFlags":[{"clauseIndex":2,"term":"Termination","description":"...","severity":"Medium"}],
  "meta":{"filename":"Lease.pdf","sessionId":"...","processingMs":1234}
}
```

### POST /api/qa
JSON:
```
{ "sessionId":"...", "question":"Can the landlord raise rent?" }
```
Response:
```
{
  "answer":"...",
  "sources":[{"clauseIndex":3,"score":0.87}],
  "disclaimer":"Informational only; not legal advice."
}
```

## 7. Replacing Stub Embeddings

Current: simple hashing → pseudo-vector.
Upgrade path:
- Use OpenAI `text-embedding-3-small` or Vertex embedding model.
- Store vectors in pgvector / Pinecone / Weaviate.
- Replace `embedding.ts` and retrieval logic in `qa.ts`.

## 8. Production Hardening (Recommended)

- Rate limiting (express-rate-limit)
- Real auth (JWT/OAuth or mTLS) vs static API key
- Async job queue for large >50 page documents
- Streaming partial responses (Server-Sent Events)
- DLP / PII masking before LLM calls
- Persistence layer (Redis/Postgres) for session state
- Batched parallel clause explanation with concurrency limit
- Retry & fallback (e.g., if provider fails use alternate)

## 9. Testing

Add Jest or Vitest to backend for:
- textProcessing tests (chunking, heading detection)
- riskDetection regex coverage
- AI provider mock tests

## 10. Legal & Ethical Notes

- Always display disclaimer.
- Avoid storing original documents if not necessary (currently all in-memory).
- If persisting, encrypt at rest and implement TTL deletion.

---

## 11. License

Choose: MIT / Apache-2.0 (Not provided by default).

---

Happy building! Let me know if you’d like a Docker Compose setup or a vector DB integration next.