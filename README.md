# ROBINS-I Assessment Agent

An AI-powered web app for risk of bias assessment of non-randomized studies using the ROBINS-I tool, built with Next.js and Claude AI.

---

## 🚀 Deploy to Vercel (Step-by-Step)

### Step 1 — Get your Anthropic API key
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign in → API Keys → Create Key
3. Copy the key (starts with `sk-ant-api03-...`)

### Step 2 — Push to GitHub
1. Create a new repo on [github.com](https://github.com/new) (name it `robins-agent`)
2. In your terminal, inside this folder:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/robins-agent.git
git push -u origin main
```

### Step 3 — Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New Project"**
3. Import your `robins-agent` repository
4. Click **"Environment Variables"** and add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** your key (`sk-ant-api03-...`)
5. Click **Deploy**

That's it! Vercel gives you a public URL like `https://robins-agent-xyz.vercel.app` — share it with anyone.

---

## 💻 Run Locally

```bash
npm install
cp .env.example .env.local
# Edit .env.local and add your real API key
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 💰 Cost Estimate

Each assessment with Claude Opus costs roughly **$0.10–$0.25** depending on PDF length.
Set a monthly spending limit in the [Anthropic console](https://console.anthropic.com) under **Plans & Billing → Usage Limits** to stay in control.

---

## 📁 Project Structure

```
robins-agent/
├── app/
│   ├── api/assess/route.ts   # Server-side API route (API key lives here)
│   ├── page.tsx              # Main UI
│   ├── page.module.css       # Styles
│   ├── globals.css
│   └── layout.tsx
├── .env.example              # Template for environment variables
├── next.config.js
├── package.json
└── tsconfig.json
```
