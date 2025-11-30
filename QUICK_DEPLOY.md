# Quick Deployment Guide - Vercel

## Prerequisites
- GitHub account
- Vercel account (free)
- Railway or Render account (for backend)

## Quick Steps

### 1. Deploy Backend (Railway - Recommended)

**System 2 (Core Banking):**
```bash
1. Go to https://railway.app
2. New Project → Deploy from GitHub
3. Select system2-corebank folder
4. Wait for deployment
5. Copy the URL (e.g., https://system2-xxx.up.railway.app)
```

**System 1 (Gateway):**
```bash
1. In Railway, add another service
2. Select system1-gateway folder
3. Add environment variable:
   SYSTEM2_URL=https://your-system2-url.up.railway.app/api
4. Copy the URL
```

### 2. Deploy Frontend (Vercel)

**Option A: Via GitHub (Easiest)**
```bash
1. Push code to GitHub
2. Go to https://vercel.com
3. Import GitHub repository
4. Set Root Directory: banking-ui
5. Add Environment Variables:
   - VITE_API_BASE_URL = https://your-system1-url/api
   - VITE_SYSTEM2_BASE_URL = https://your-system2-url/api
6. Deploy!
```

**Option B: Via CLI**
```bash
cd banking-ui
npm install -g vercel
vercel login
vercel env add VITE_API_BASE_URL
vercel env add VITE_SYSTEM2_BASE_URL
vercel --prod
```

### 3. Update CORS

Update backend CORS to allow your Vercel domain:
- System 1: Update SecurityConfig or application.properties
- System 2: Update SecurityConfig or application.properties

### 4. Test

Visit your Vercel URL and test the application!

## Important Notes

⚠️ **Backend must be deployed first** - Frontend needs backend URLs
⚠️ **CORS must be configured** - Backend must allow Vercel domain
⚠️ **Environment variables** - Must be set in Vercel dashboard

## Free Tier Limits

- Vercel: Unlimited for personal projects
- Railway: $5/month per service (free trial available)
- Render: Free tier with limitations

For full details, see DEPLOYMENT.md
