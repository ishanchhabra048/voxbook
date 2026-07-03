# AI Book Assistant — Backend Specification (Next.js API Routes + MongoDB)

## 1. Project Overview
Backend responsible for: user auth, PDF ingestion/text extraction, creating per-book Vapi voice assistants (with ElevenLabs as the voice provider), and persisting conversation transcripts.

## 2. Tech Stack
- **Runtime:** Next.js API Routes / Route Handlers (App Router, `app/api/**/route.ts`), Node.js
- **Language:** TypeScript
- **Database:** MongoDB Atlas via Mongoose
- **Auth:** NextAuth.js (Credentials provider with bcrypt-hashed passwords + Google OAuth), JWT session strategy, httpOnly secure cookies
- **PDF parsing:** `pdf-parse` or `pdfjs-dist` for text extraction
- **Voice:** Vapi Server SDK (assistant creation/update, webhook verification), ElevenLabs as the configured TTS voice inside the Vapi assistant config
- **File storage:** Store PDF binary in cloud storage (e.g., Vercel Blob or S3) — MongoDB stores only metadata + extracted text, not the binary
- **Validation:** Zod for request body validation
- **Rate limiting:** Upstash Redis (or in-memory for dev) on upload and voice-session endpoints

## 3. Database Schema (Mongoose)

### 3.1 `User`
```ts
{
  _id: ObjectId,
  name: string,
  email: string (unique, indexed),
  passwordHash?: string,        // null if OAuth-only
  provider: 'credentials' | 'google',
  preferredVoiceId?: string,    // ElevenLabs voice ID
  createdAt: Date,
  updatedAt: Date
}
```

### 3.2 `Book`
```ts
{
  _id: ObjectId,
  userId: ObjectId (ref User, indexed),
  title: string,
  author?: string,
  fileUrl: string,              // pointer to stored PDF
  fileSizeBytes: number,
  pageCount: number,
  status: 'uploading' | 'processing' | 'ready' | 'failed',
  extractedText: string,        // full text (or reference to chunk collection if very large)
  chunks: [{ 
    index: number, 
    text: string, 
    pageStart: number, 
    pageEnd: number 
  }],                           // used to build assistant context / retrieval
  vapiAssistantId?: string,     // created once processing completes
  createdAt: Date,
  updatedAt: Date
}
```

### 3.3 `Conversation`
```ts
{
  _id: ObjectId,
  userId: ObjectId (ref User, indexed),
  bookId: ObjectId (ref Book, indexed),
  vapiCallId: string,
  startedAt: Date,
  endedAt?: Date,
  durationSeconds?: number,
  status: 'active' | 'completed' | 'error'
}
```

### 3.4 `Message`
```ts
{
  _id: ObjectId,
  conversationId: ObjectId (ref Conversation, indexed),
  role: 'user' | 'assistant',
  content: string,
  timestamp: Date
}
```

## 4. Authentication Flow
1. Signup: `POST /api/auth/register` — validate with Zod, hash password with bcrypt (cost 12), create `User`
2. Login: NextAuth Credentials provider verifies bcrypt hash, issues JWT session cookie
3. Google OAuth: NextAuth Google provider, auto-creates `User` on first login
4. All `/api/books/*` and `/api/conversations/*` routes check session via `getServerSession` and scope queries to `session.user.id`

## 5. API Endpoints

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth handler |
| GET | `/api/books` | List current user's books |
| POST | `/api/books` | Upload new PDF (multipart), creates `Book` with status `uploading` |
| GET | `/api/books/[id]` | Get single book metadata |
| DELETE | `/api/books/[id]` | Delete book + cascade delete conversations |
| POST | `/api/books/[id]/process` | Triggers text extraction + chunking, sets status `processing` → `ready`, creates Vapi assistant |
| GET | `/api/books/[id]/assistant` | Returns Vapi public assistant config/ID for client to start a call |
| GET | `/api/conversations?bookId=` | List conversations for a book |
| POST | `/api/conversations` | Create a conversation record when a call starts |
| GET | `/api/conversations/[id]` | Get conversation + messages |
| POST | `/api/conversations/[id]/messages` | Append a transcript message (called from client as Vapi streams events, or from webhook) |
| PATCH | `/api/conversations/[id]/end` | Mark conversation ended, set duration |
| POST | `/api/webhooks/vapi` | Vapi server webhook (call-started, transcript, call-ended, function-call events) — verify signature |

## 6. PDF Processing Pipeline
1. Client uploads PDF → stored in blob storage → `Book` created with status `uploading`
2. `POST /api/books/[id]/process` runs:
   - Extract raw text via `pdf-parse`
   - Split into chunks (~1500 tokens each, with slight overlap) tagged with approximate page ranges
   - Store `extractedText` and `chunks` on the `Book` document
   - Build a system prompt for the Vapi assistant that includes a summary + instructs it to answer using the book's content (for large books, only include a synopsis + top-relevant chunks; full RAG retrieval is a stretch goal — see Section 9)
   - Call Vapi API to create an assistant scoped to this book, configured with:
     - `model`: your LLM provider/model choice for the assistant's reasoning
     - `voice`: ElevenLabs provider + `preferredVoiceId` from the user (or a sensible default)
     - `firstMessage`: e.g. "I've read [Book Title]. What would you like to know?"
   - Save `vapiAssistantId` on the `Book`, set status `ready`

## 7. Vapi Integration Details
- Server-side: use Vapi's REST API (`POST /assistant`) to create/update assistants per book
- Client-side: Vapi Web SDK starts the call directly from the browser using the public assistant ID — the browser talks to Vapi directly for low-latency audio; your backend does not proxy audio
- Webhook (`/api/webhooks/vapi`): verify the request signature, handle `transcript` events to persist `Message` documents, handle `end-of-call-report` to update `Conversation.status` and `durationSeconds`

## 8. ElevenLabs Voice Configuration
- ElevenLabs is configured as the `voice.provider` inside the Vapi assistant object — you do not call ElevenLabs directly from your own backend
- Expose a `GET /api/voices` endpoint (proxy to Vapi/ElevenLabs available voices) so the frontend settings page can let the user pick a `preferredVoiceId`

## 9. Session & Transcript Management
- Each call = one `Conversation` document; every utterance = a `Message` document
- On `/book/[bookId]/history`, allow resuming context: when starting a new call, optionally inject a short summary of the last conversation into the assistant's context so it "remembers" prior sessions
- Stretch goal: store chunk embeddings (MongoDB Atlas Vector Search) so long books use real retrieval instead of stuffing chunks into the prompt

## 10. Security & Rate Limiting
- File upload: restrict to `.pdf`, max size (e.g., 25MB), scan MIME type not just extension
- Rate limit: uploads (e.g., 5/hour/user), call-start endpoint (e.g., 20/hour/user)
- Sanitize all extracted text before storing/rendering
- Verify Vapi webhook signatures before trusting payloads
- Never expose Vapi private/server API key to the client — only the public assistant ID

## 11. Folder Structure
```
/app/api
  /auth/register/route.ts
  /auth/[...nextauth]/route.ts
  /books/route.ts
  /books/[id]/route.ts
  /books/[id]/process/route.ts
  /books/[id]/assistant/route.ts
  /conversations/route.ts
  /conversations/[id]/route.ts
  /conversations/[id]/messages/route.ts
  /conversations/[id]/end/route.ts
  /webhooks/vapi/route.ts
  /voices/route.ts
/lib
  db.ts               // Mongoose connection singleton
  auth.ts              // NextAuth config
  vapi-server.ts        // Vapi REST client
  pdf-processor.ts       // extraction + chunking
  rate-limit.ts
/models
  User.ts
  Book.ts
  Conversation.ts
  Message.ts
```

## 12. Environment Variables
```
MONGODB_URI=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
VAPI_PRIVATE_API_KEY=
VAPI_WEBHOOK_SECRET=
NEXT_PUBLIC_VAPI_PUBLIC_KEY=
ELEVENLABS_API_KEY=          // only if calling ElevenLabs directly for voice list
BLOB_STORAGE_TOKEN=          // Vercel Blob or S3 credentials
```

## 13. Deployment Notes
- Host on Vercel (pairs naturally with Next.js + Blob storage)
- MongoDB Atlas cluster (free tier is fine for a portfolio project)
- Set all secrets in Vercel project environment variables, never commit `.env`
