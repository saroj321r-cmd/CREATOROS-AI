# CreatorOS AI

**CreatorOS AI** is a full-stack, AI-powered content creation workspace built for **Instagram**, **YouTube**, and **LinkedIn** creators. It brings ideation, AI-assisted scriptwriting, multi-platform content repurposing, caption & hook generation, and content scheduling together in a unified dark-themed SaaS interface.

- **Live Demo:** https://creatoros-ai-chi.vercel.app/
- **GitHub Repository:** https://github.com/saroj321r-cmd/CREATOROS-AI

---

## Problem Statement

Independent creators and solo media teams often juggle fragmented tools to manage their content pipeline—using one app for raw ideas, another for AI drafting, a spreadsheet for scheduling, and manual rewrites to adapt a single idea for Instagram Reels, YouTube Shorts, and LinkedIn. This context-switching slows down publishing consistency and makes it harder to track what has been drafted, scheduled, or repurposed.

**CreatorOS AI** solves this by unifying idea capture, Gemini-powered content generation, multi-platform adaptation, and publishing schedules into a single authenticated workspace backed by PostgreSQL and Row-Level Security.

---

## Startup Inspiration & Open-Source Reference

### Startup Inspiration: Lemonpeel
CreatorOS AI is inspired by **Lemonpeel**, an AI creative workflow startup focused on helping creators and teams streamline content production and creative operations.
- **Funding Reference:** Lemonpeel raised **$1 million in a pre-seed round in November 2026**, led by **Shastra VC**.
- *Note:* CreatorOS AI is an independent academic and portfolio project inspired by the creative workflow problem space—it is not affiliated with or an exact copy of Lemonpeel.

### Open-Source Reference: Postiz
- **Repository:** [gitroomhq/postiz-app](https://github.com/gitroomhq/postiz-app) (licensed under **AGPL-3.0**)
- Postiz serves as a broader open-source ecosystem reference for social media scheduling and creator workflow concepts. CreatorOS AI was built independently from scratch using React, Vite, Supabase, and the Gemini API without copying Postiz source code.

---

## Target Audience

- **Short-form & Video Creators** publishing across Instagram Reels and YouTube Shorts
- **LinkedIn Creators & Solo Founders** turning core insights into structured posts
- **Student Creators & Indie Builders** looking for a lightweight, structured content OS

---

## Implemented Features

All features listed below are implemented in the codebase under `src/pages/` and `api/`:

1. **Authentication & Per-User Isolation (`src/pages/AuthPage.jsx`, `src/context/AuthContext.jsx`):**
   - Email/password sign up, sign in, and sign out powered by Supabase Auth.
   - Protected workspace routes so each user accesses only their own records.
2. **Dashboard & Workspace Analytics (`src/pages/Dashboard.jsx`):**
   - Live KPI cards (*Scripts Generated*, *Saved Ideas*, *Scheduled Posts*, *Repurposed Assets*) hydrated from Supabase.
   - Interactive **Weekly Workspace Activity** bar chart with platform filters (`All`, `Instagram`, `YouTube`, `LinkedIn`).
   - Upcoming Schedule preview, Recent Activity feed, and quick-launch shortcuts to AI Studio tools.
   - *(Note: Workspace analytics are integrated directly into the Dashboard rather than a separate standalone analytics route.)*
3. **AI Script Generator (`src/pages/ScriptGenerator.jsx`, `api/generate-script.js`):**
   - Inputs for **Topic**, **Platform** (`Instagram`, `YouTube`, `LinkedIn`), **Tone**, **Duration** (`30 sec` to `3–5 min`), and **Audience**.
   - Generates a structured script containing a **Hook**, **Talking Points**, **Call to Action (CTA)**, and **Suggested Caption**.
   - Includes loading/error states, copy-to-clipboard, **Save Script** persistence to Supabase, and a **Saved Scripts** section that persists across page refreshes.
4. **Content Repurposing (`src/pages/RepurposeContent.jsx`, `api/repurpose-content.js`):**
   - Converts **Original Content** from a **Source Platform** into native formats for selected **Target Platforms** (**Instagram** Reel script & caption, **YouTube** Shorts script, **LinkedIn** post) in a chosen tone.
   - Supports per-platform copy, copy all, **Save Repurpose** to Supabase, and revisiting saved repurposes.
5. **Caption & Hook Generator (`src/pages/CaptionGenerator.jsx`, `api/generate-caption.js`):**
   - Accepts **Topic / Content Description**, **Platform**, **Tone**, and **Keywords**.
   - Generates **3 hook variations**, an **engaging caption**, and **niche + broad hashtag groups**, with copy and Supabase persistence.
6. **Content Calendar (`src/pages/ContentCalendar.jsx`):**
   - Create, view, update status (`Draft`, `Scheduled`, `Published`), and delete scheduled posts with platform, format, and publish date/time.
7. **Idea Vault (`src/pages/IdeaVault.jsx`):**
   - Create, inline-edit, search, filter by platform, tag, and delete raw content ideas.
8. **Generation History (`src/pages/HistoryPage.jsx`):**
   - Lists and manages saved AI-generated scripts, captions, and repurposed assets stored in Supabase.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 6, React Router 7, Lucide React |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Backend / Serverless API** | Vercel Serverless Functions (`api/*.js`) + Vite dev API middleware |
| **Database & Auth** | Supabase (Auth + PostgreSQL with Row-Level Security) |
| **AI Model** | Google Gemini API (`gemini-3.8-flash` via REST API) |
| **Deployment** | Vercel |

---

## AI Integration & Workflow

To keep API credentials secure, the browser never calls the Gemini API directly and never receives `GEMINI_API_KEY`:

1. A React page (`ScriptGenerator`, `CaptionGenerator`, or `RepurposeContent`) sends a `POST` request to `/api/generate-script`, `/api/generate-caption`, or `/api/repurpose-content`.
2. In production on **Vercel**, the request runs in the corresponding serverless function under `api/`. During local development (`npm run dev`), a custom middleware in `vite.config.js` routes `/api/*` to the exact same handler functions using server-side environment variables.
3. The server handler calls `gemini-3.8-flash` with `responseMimeType: "application/json"` and returns structured JSON to the frontend.
4. When the user clicks **Save**, the client writes the result to the `generated_contents` table in Supabase linked to `auth.uid()`.

---

## Application Setup & Installation

### Prerequisites
- **Node.js** 18+ and **npm**
- A free **Supabase** project
- A **Google AI Studio (Gemini)** API key

### 1. Clone and Install
```bash
git clone https://github.com/saroj321r-cmd/CREATOROS-AI.git
cd CREATOROS-AI
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and set your own values:

```bash
cp .env.example .env.local
```

Required environment variable names (never commit `.env.local` or expose these values):
- `VITE_SUPABASE_URL` — Your Supabase project URL (client-safe)
- `VITE_SUPABASE_ANON_KEY` — Your Supabase anonymous public key (client-safe, protected by RLS)
- `GEMINI_API_KEY` — Your Google Gemini API key (server-side only; **never** prefix with `VITE_`)

### 3. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Build for Production
```bash
npm run build
```

---

## Supabase Setup Instructions

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and click **Run**.
   - This creates four tables: `profiles`, `ideas`, `generated_contents`, and `scheduled_posts`, along with the `on_auth_user_created` trigger, `authenticated` role `GRANT` permissions, and strict Row-Level Security (RLS) policies scoped to `auth.uid() = user_id`.
3. If you previously ran an older schema and encounter `permission denied for table ideas`, run `supabase/migrations/001_fix_rls_and_grants.sql` in the SQL Editor.
4. *(Optional for local testing)* Under **Authentication → Providers → Email**, disable **Confirm email** if you want instant sign-in without email verification.

---

## Deployment Instructions (Vercel)

1. Push your repository to GitHub (`.gitignore` excludes `.env`, `.env.local`, `node_modules`, and `dist`).
2. Import the repository in **Vercel** (`Framework Preset: Vite`).
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY`
4. Deploy. Vercel automatically serves the Vite frontend from `dist/` and routes `/api/*` requests to the serverless functions in `api/`.

---

## Screenshots

> Add real screenshots of your running application to a `docs/screenshots/` folder and update the paths below.

- **Authentication (Sign In / Sign Up):** `![Auth Screen](docs/screenshots/auth.png)` *(placeholder)*
- **Dashboard & Weekly Activity:** `![Dashboard](docs/screenshots/dashboard.png)` *(placeholder)*
- **AI Script Generator:** `![Script Generator](docs/screenshots/script-generator.png)` *(placeholder)*
- **Content Repurposing Studio:** `![Repurpose Content](docs/screenshots/repurpose.png)` *(placeholder)*
- **Caption & Hook Generator:** `![Caption Generator](docs/screenshots/caption-generator.png)` *(placeholder)*
- **Content Calendar & Idea Vault:** `![Calendar and Vault](docs/screenshots/calendar-vault.png)` *(placeholder)*

---

## Future Improvements

- Direct OAuth publishing integrations for Instagram, YouTube, and LinkedIn APIs
- Drag-and-drop monthly calendar view for scheduled posts
- Supabase Storage support for attaching thumbnails, B-roll references, and media assets
- Export scripts and repurposed packs as Markdown or PDF

---

## References & Acknowledgements

- **Startup Inspiration:** Lemonpeel (AI creative workflow startup; $1M pre-seed round in November 2026 led by Shastra VC)
- **Open-Source Reference:** [Postiz (`gitroomhq/postiz-app`)](https://github.com/gitroomhq/postiz-app) (AGPL-3.0)
- **Core Technologies:** [React](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), [Supabase](https://supabase.com/), [Google Gemini API](https://ai.google.dev/), and [Vercel](https://vercel.com/)
