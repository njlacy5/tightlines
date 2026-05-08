# 🎣 Tight Lines — Deploy Guide

## What You're Deploying
A Progressive Web App (PWA) — open the link in Safari, tap "Add to Home Screen", and it lives on your iPhone like a native app.

---

## Step 1 — Create a GitHub Account (if you don't have one)
1. Go to **github.com**
2. Sign up for a free account
3. Verify your email

---

## Step 2 — Upload the Project to GitHub
1. Go to **github.com/new** to create a new repository
2. Name it `tightlines`
3. Keep it **Private**, click **Create repository**
4. On the next page, click **uploading an existing file**
5. Drag the entire `tightlines` folder contents into the upload area
   - Upload ALL files including subfolders: `src/`, `api/`, `public/`
6. Click **Commit changes**

---

## Step 3 — Create a Vercel Account
1. Go to **vercel.com**
2. Click **Sign Up** → choose **Continue with GitHub**
3. Authorize Vercel to access GitHub

---

## Step 4 — Deploy to Vercel
1. On the Vercel dashboard, click **Add New → Project**
2. Find your `tightlines` repo and click **Import**
3. Vercel will auto-detect it as a Vite project
4. **Before clicking Deploy**, click **Environment Variables**
5. Add this variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** your Anthropic API key (from console.anthropic.com)
6. Click **Deploy**
7. Wait ~60 seconds — Vercel builds and deploys automatically

---

## Step 5 — Get Your App URL
1. After deploy, Vercel shows you a URL like `tightlines-abc123.vercel.app`
2. **Open that URL in Safari on your iPhone**

---

## Step 6 — Install as iPhone App
1. In Safari, tap the **Share button** (box with arrow)
2. Scroll down and tap **Add to Home Screen**
3. Name it **Tight Lines** → tap **Add**
4. The app icon appears on your home screen!

---

## Getting Your Anthropic API Key
1. Go to **console.anthropic.com**
2. Sign in (or create a free account)
3. Click **API Keys** in the left sidebar
4. Click **Create Key**, name it `tightlines`
5. Copy the key — it starts with `sk-ant-...`
6. Paste it into Vercel's environment variables (Step 4)

---

## Updating the App Later
Any time you want to update:
1. Edit files on GitHub directly (click a file → pencil icon)
2. Commit the change
3. Vercel auto-redeploys in ~30 seconds

---

## Troubleshooting
- **"API key not configured"** → Check the environment variable name is exactly `ANTHROPIC_API_KEY` in Vercel
- **Weather not loading** → Check your lat/lon coordinates are valid
- **App not installing** → Must be opened in **Safari** specifically (Chrome on iOS won't show Add to Home Screen)
