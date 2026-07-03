# AI Book Assistant — Frontend Specification (Next.js)

## 1. Project Overview
A voice-first web app where users upload a PDF book/document and have real-time spoken conversations with it. The frontend must feel premium, calm, and "literary-meets-AI" — like a modern reading app crossed with a voice assistant, not a generic SaaS dashboard.

## 2. Tech Stack
- **Framework:** Next.js 14+ (App Router, TypeScript, Server Components where sensible)
- **Styling:** Tailwind CSS + CSS variables for theming
- **Animation:** Framer Motion (page/element transitions), Lottie for the voice waveform (or custom SVG + requestAnimationFrame)
- **UI Kit:** shadcn/ui as the base (buttons, dialogs, inputs, toasts), customized to match the theme below — do not use it un-styled
- **Voice:** Vapi Web SDK (`@vapi-ai/web`)
- **State:** Zustand for client state (active book, call status, transcript buffer); React Query (TanStack Query) for server data (books list, conversation history)
- **Auth (client side):** NextAuth.js (Credentials + Google provider) — session via httpOnly cookie, consumed via `useSession`
- **Icons:** Lucide

## 3. Design System

### 3.1 Concept
"Reading room at night" — a scholarly, warm, focused aesthetic that signals both *books* and *intelligence*. Avoid generic purple-gradient AI-startup look.

### 3.2 Color Palette (dark mode default, with light mode variant)

| Token | Dark mode | Light mode | Use |
|---|---|---|---|
| `--bg-primary` | #0F1115 | #FAF7F0 | App background |
| `--bg-surface` | #171A21 | #FFFFFF | Cards, panels |
| `--bg-elevated` | #1E222B | #F3EFE6 | Modals, popovers |
| `--accent-primary` | #D9A441 (warm gold/amber) | #B8862E | Primary CTA, active states, waveform |
| `--accent-secondary` | #4C6EF5 (indigo) | #3D5AE0 | Links, secondary actions, AI-speaking indicator |
| `--text-primary` | #F2EFE9 | #1A1A1A | Headings, body |
| `--text-muted` | #9A9488 | #6B6459 | Secondary text |
| `--border` | #2A2E38 | #E5DFD2 | Dividers, card borders |
| `--success` | #4ADE80 | #16A34A | Upload success, connected state |
| `--danger` | #F26B6B | #DC2626 | Errors, delete actions |

Rationale: gold/amber evokes book pages and warmth (the "book" half), indigo evokes AI/voice/tech (the "assistant" half). Never use both as equal-weight gradient — gold is primary, indigo is a supporting accent (e.g., during "AI is speaking" state).

### 3.3 Typography
- **Headings:** `Fraunces` or `Playfair Display` (serif, literary feel) — via `next/font/google`
- **Body/UI:** `Inter` — via `next/font/google`
- **Mono (transcript timestamps, code):** `JetBrains Mono`
- Scale: use a 1.25 modular scale (12/14/16/20/25/32/40/50px)

### 3.4 Motion Language
- Standard transition: `duration: 0.3s, ease: [0.22, 1, 0.36, 1]` (custom easeOutExpo-ish)
- Page transitions: fade + 12px slide-up, staggered children (0.05s stagger)
- Never use bounce/spring on text; reserve spring physics for the voice orb/waveform only

## 4. Pages & Routes

| Route | Purpose |
|---|---|
| `/` | Marketing landing page |
| `/login`, `/signup` | Auth forms (split-screen, book cover art on one side) |
| `/dashboard` | Library grid of uploaded books + "Upload new" card |
| `/dashboard/upload` | Drag-and-drop PDF upload with processing progress |
| `/book/[bookId]` | Main voice chat interface for a specific book |
| `/book/[bookId]/history` | Past conversation sessions/transcripts for that book |
| `/settings` | Profile, voice preference (ElevenLabs voice picker), account |

## 5. Key Components (with animation behavior)

### 5.1 `<Navbar />`
Sticky, blurred-glass background (`backdrop-blur-md bg-surface/70`) on scroll. Logo uses a small animated book-with-soundwave icon.

### 5.2 `<HeroSection />` (landing page)
Large serif headline, animated waveform behind/beside a mock voice orb that idles with a subtle breathing scale animation (`scale: [1, 1.04, 1]`, 3s loop). CTA button has a magnetic hover effect (slight translate toward cursor).

### 5.3 `<PDFUploader />`
Drag-and-drop zone with dashed border that animates to solid gold + slight scale-up on drag-over. Shows upload progress bar, then a processing state ("Extracting text...", "Indexing chapters...") with a shimmering skeleton, then success checkmark animation (SVG path draw).

### 5.4 `<BookCard />`
Grid card with book cover thumbnail (generate a simple gradient placeholder using the book title's first letter if no cover), title, last-conversation date. Hover: lift (`translateY(-4px)`) + shadow glow in accent-primary. Staggered fade-in on grid mount.

### 5.5 `<VoiceChatInterface />` — the centerpiece
- Central animated **voice orb**: idle = slow gold pulse; listening (user speaking) = orb reacts to input volume via Vapi's volume events, scaling/glowing indigo; AI speaking = amber waveform bars animate in sync with output.
- **Live transcript panel**: chat-bubble style, user bubbles right-aligned (indigo tint), assistant bubbles left-aligned (surface color with gold left border), auto-scroll, each message fades+slides in.
- **Call controls**: large circular mic button (press to talk or toggle-to-talk depending on Vapi mode), mute button, end-call button (danger color), call duration timer.
- **Connection states**: idle → connecting (spinner ring around orb) → connected (steady glow) → error (red pulse + retry).

### 5.6 `<TranscriptHistory />`
Timeline/list of past sessions, expandable accordion per session showing full transcript, with a "resume context" badge if the assistant will remember prior sessions.

### 5.7 `<Toast />` / notifications
Use shadcn toast, restyled with the palette above; success = gold check, error = red icon, slide in from top-right, auto-dismiss with a shrinking progress bar.

### 5.8 `<AuthForms />`
Split layout: left = form (email/password, OAuth buttons), right = full-bleed illustration/gradient panel with a floating animated book + soundwave graphic (Framer Motion looping float animation).

## 6. State Management
- `useCallStore` (Zustand): `status`, `isMuted`, `volumeLevel`, `transcriptBuffer`, `activeBookId`
- React Query keys: `['books']`, `['book', bookId]`, `['conversations', bookId]`, `['conversation', conversationId]`
- Optimistic UI on upload (show card immediately in "processing" state before server confirms)

## 7. Folder Structure
```
/app
  /(marketing)/page.tsx
  /login/page.tsx
  /signup/page.tsx
  /dashboard/page.tsx
  /dashboard/upload/page.tsx
  /book/[bookId]/page.tsx
  /book/[bookId]/history/page.tsx
  /settings/page.tsx
  /api/... (see backend spec)
/components
  /ui (shadcn primitives, restyled)
  /voice (VoiceOrb, Waveform, CallControls)
  /book (BookCard, PDFUploader, TranscriptHistory)
  /layout (Navbar, Footer, AuthLayout)
/lib
  vapi-client.ts
  fetcher.ts
  utils.ts
/store
  useCallStore.ts
/styles
  globals.css (CSS variables from section 3.2)
```

## 8. Integration Points (talks to backend spec)
- On book page mount: fetch book metadata + start Vapi call using an assistant config returned by `/api/books/[id]/assistant`
- Vapi client-side events (`call-start`, `message`, `volume-level`, `call-end`) update `useCallStore` and POST transcript chunks to `/api/conversations/[id]/messages`
- Auth handled via NextAuth session; protected routes redirect to `/login`

## 9. Responsive & Accessibility
- Mobile: voice orb and controls remain full-width bottom sheet; transcript scrolls above it
- All interactive elements keyboard-accessible; mic button has clear `aria-pressed` state
- Respect `prefers-reduced-motion`: fall back to opacity-only transitions, disable orb pulsing loop
