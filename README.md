# SIBAQ '26 Aliyah Assessment Hub

A gamified AI assessment platform designed for SIBAQ '26 Aliyah Kulliyyah candidates. Built with Next.js 14 App Router, TypeScript, Tailwind CSS, Duolingo-inspired tactile UI, MongoDB (Mongoose), NVIDIA Nemotron AI with Firecrawl live search fusion, pure Web Audio effects, public shareable links, and real-time coordinator dashboard synchronization.

---

## 🚀 Features

- **Duolingo-Inspired Tactile UI:** Warm Alabaster theme, pure white cards, 3D tactile buttons (`border-b-4 active:translate-y-[2px]`), vibrant academic color accents (Emerald, Sky, Amber, Purple).
- **Official SIBAQ '26 Programs Pre-Seeded:**
  - `AX40 - Mr. ENGLISH` (Candidate: Sahal)
  - `AN35 - LOGICAL REASONING` (Candidates: Ashif KC, Muhammed)
  - `AX39 - CIVIC QUEST` (Candidate: Zidhan)
  - `AS18 - BIZ QUIZ` (Candidate: Sinan P)
- **Multi-AI Engine:** NVIDIA Developer NIM (`nvidia/nemotron-3.5-bolt-e4b`) + OrcaRouter DeepSeek fallback + Firecrawl live web citations for legal and business questions.
- **Adaptive Question Generator:** 60% targeted at candidate weaknesses with anti-duplication registry.
- **Pure Web Audio Synthesizer:** Ascending chime, wrong buzzer, fanfare chord, and canvas confetti without external MP3 files.
- **Public Shareable Quiz Links:** `/quiz/[quizId]` with instant WhatsApp/clipboard sharing.
- **Live Coordinator Dashboard:** Auto-syncs attendee submissions every 20s with manual sync button and live activity stream.
- **Protected coordinator tools:** Admin, reset and seed endpoints require a private server-configured token. Reset also requires explicit confirmation.

---

## ⚡ Deployment on Vercel

### Step 1: Upload / Push to GitHub
1. Create a repository on GitHub (e.g. `https://github.com/new` named `fedex-sibaq` or `sibaq26-hub`).
2. Push this project code:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit for Vercel deployment"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

### Step 2: Import into Vercel
1. Go to [vercel.com](https://vercel.com) and click **"Add New..."** $\to$ **"Project"**.
2. Select your imported GitHub repository.
3. In **Environment Variables**, add the following variables:

| Variable Name | Value |
|---|---|
| `MONGODB_URI` |  |
| `NVIDIA_API_KEY` | |
| `ORCAROUTER_API_KEY` | |
| `FIRECRAWL_API_KEY` |  |
| `ADMIN_ACCESS_TOKEN` | Generate a strong private random token |

4. Click **Deploy**. Vercel will install dependencies, build the Next.js App Router project, and provide your live URL!

---

## 🛠 Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Assessment reliability update

- Server-side grading uses stored answer keys and topic tags; malformed and duplicate question indices are rejected.
- Countdown starts when the candidate starts a quiz, uses an absolute deadline, and submits the latest checked answers.
- Submission failures display a retry action. New browser sessions generate an attempt ID to deduplicate retries.
- Campus streaks count distinct consecutive calendar days in Asia/Kolkata.
- Search programs by code, title, category or candidate; sort by code, name or lowest readiness; manually refresh.
- The coordinator modal requires the private `ADMIN_ACCESS_TOKEN` (never use a NEXT_PUBLIC_ prefix). Set it before deploying and share only with authorized coordinators.
- Reset and seed endpoints are POST-only. Reset requires JSON with an explicit mode (`test-only` or `all`) and `confirm: "RESET"`, plus the `x-admin-token` header. Back up the database before resets.

### Regression tests

Run with Node.js 22.18+:

```bash
node --test tests/assessment.test.mjs
npm run lint
npm run build
```

The home page still seeds example historical records on an empty database; do not treat them as actual measured candidate performance. This is a formative practice platform with immediate feedback, not a proctored exam system. Refreshing mid-quiz starts a new attempt.
