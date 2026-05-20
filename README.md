# MindBridge 🌿
### Mental Health First Responder AI — Powered by Gemma 4

---

## 🚀 Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Set up your API key (only YOU need this — users never see it)
cp .env.example .env.local
# Edit .env.local and add your OpenRouter key

# 3. Run
npm run dev
# Open http://localhost:3000
```

---

## 🌍 Deploy to Vercel (Free — accessible worldwide)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial MindBridge commit"
git remote add origin https://github.com/YOUR_USERNAME/mindbridge
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New Project"** → import your GitHub repo
3. Before deploying, add your environment variable:
   - Go to **Settings → Environment Variables**
   - Add `OPENROUTER_API_KEY` = `sk-or-your-key-here`
   - Add `NEXT_PUBLIC_APP_URL` = `https://your-app.vercel.app` (use actual URL after first deploy)
4. Click **Deploy**

Your app is now live worldwide — users just visit the URL, no setup needed!

### Step 3: Get your free OpenRouter API key
1. Go to [openrouter.ai/keys](https://openrouter.ai/keys)
2. Sign up (free)
3. Create a key
4. Add it to Vercel's environment variables (or `.env.local` for local dev)
5. Gemma 4 31B is on OpenRouter's **free tier** — no credit card required

---

## 🔐 How the API Key Works

```
USER visits your website
    ↓
USER types how they feel (no key needed from them)
    ↓
YOUR SERVER calls Gemma 4 using YOUR key (stored in .env.local / Vercel)
    ↓
USER gets their assessment
```

**Users never see, enter, or need an API key.** It lives only on your server.

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              ← Main app (Landing, Check-in, Results, Chat)
│   ├── layout.tsx            ← Root layout + fonts
│   ├── globals.css           ← Design system
│   └── api/
│       ├── assess/route.ts   ← POST /api/assess (Gemma 4 assessment)
│       └── chat/route.ts     ← POST /api/chat (ongoing conversation)
├── components/
│   ├── AssessmentPanel.tsx   ← Results display
│   ├── ChatInterface.tsx     ← Real-time chat UI
│   ├── ImageUploader.tsx     ← Drag-and-drop image input
│   ├── ResourceCard.tsx      ← Mental health resource cards
│   └── TriageBadge.tsx       ← Severity level indicator
└── lib/
    ├── gemma.ts              ← Gemma 4 API (server-side only)
    └── types.ts              ← TypeScript types
```

---

## ⚠️ Disclaimer

MindBridge provides AI-powered emotional support — **not professional medical advice**.
- In an emergency, call **911** or your local emergency number
- US Crisis Line: call or text **988**
- International: [findahelpline.com](https://findahelpline.com)
