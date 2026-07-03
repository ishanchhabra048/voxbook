# Voxbook — Conversational AI Book Companion

Voxbook is a voice-first Next.js web application where readers can upload PDF books and have real-time spoken conversations with them. Utilizing the Vapi Web SDK and ElevenLabs, it provides a low-latency, immersive, and premium literary assistant dialogue experience.

---

## Backend

The backend handles authentication, PDF processing, MongoDB persistence, and Vapi orchestration.
* **`/app/api` (API routes)**: REST handlers managing logins, register endpoints, file upload arrays, voice listings, conversations histories, and Vapi webhook relays.
* **`/lib` (Core services)**:
  * `db.ts`: Connection singleton for Mongoose.
  * `auth.ts`: Manual JWT token signature and verification helpers.
  * `pdf-processor.ts`: Page-by-page text parsing and overlapping chunk segmentation logic.
  * `vapi-server.ts`: Integrations with Vapi's REST API for creation/deletion of assistant bots, and webhook signature verification.
  * `rate-limit.ts`: In-memory upload and call start throttle guards.
* **`/models` (Mongoose Schemas)**:
  * `User.ts`: Reader profiles, credentials hashes, voice mappings, and RBAC roles (`user` / `admin`).
  * `Book.ts`: PDF pointers, extracted pages text, overlapping chunks, and Vapi IDs.
  * `Conversation.ts`: Call durations, started/ended times, and connection status.
  * `Message.ts`: Chat utterance logs mapping user/assistant speaking turns.

## Frontend

The frontend provides a dark-themed responsive UI, animations, and Web SDK voice streaming.
* **`/app/(pages)` (Pages)**: Routing directories for the landing, settings, dashboards, upload forms, and voice portals.
* **`/components` (UI elements)**:
  * `/ui`: Primitive base styling (e.g. customized shadcn tokens).
  * `/layout`: Structural layouts like navigation headers (`Navbar`), footers (`Footer`), and split forms (`AuthLayout`).
  * `/book`: Interactive grid cards (`BookCard`), dropzones (`PDFUploader`), and transcript timeline logs (`TranscriptHistory`).
  * `/voice`: Speech ornaments, including volume-pulsing circles (`VoiceOrb`), dynamic bars (`Waveform`), and call actions (`CallControls`).
* **`/store` (State management)**:
  * `useAuthStore.ts`: Global session initialization, credentials verification, and profile tracking.
  * `useCallStore.ts`: Call connection status, volumes, and live speech buffers.
* **`/styles` (Style system)**:
  * `globals.css`: Setup for "Reading room at night" dark/light mode CSS custom color and typography variables.

---

## 2. Environment Variables Required

Create a `.env` file in the root directory:
```env
MONGODB_URI=                 # Direct shard replica set connection string
JWT_SECRET=                  # Secret phrase for signing access tokens
JWT_REFRESH_SECRET=          # Secret phrase for signing refresh tokens
NEXTAUTH_URL=                # Root URL of the deployment (e.g. http://localhost:3000)

NEXT_PUBLIC_VAPI_PUBLIC_KEY= # Vapi browser SDK public authorization key
VAPI_PRIVATE_API_KEY=        # Vapi server REST API private authorization key
VAPI_WEBHOOK_SECRET=         # Secret phrase to verify incoming webhook signatures
ELEVENLABS_API_KEY=          # API key for ElevenLabs voice proxy listing
BLOB_STORAGE_TOKEN=          # (Optional) Vercel Blob cloud bucket authorization token
```

---

## 3. Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Launch the local development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.
