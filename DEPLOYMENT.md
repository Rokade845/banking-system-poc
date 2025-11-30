# Deployment Guide - Banking System POC

This guide explains how to deploy the Banking System POC to production.

## Architecture Overview

The system consists of 3 services:
1. **React UI** (Frontend) - Can be deployed on Vercel
2. **System 1 Gateway** (Spring Boot) - Needs Java hosting (Railway, Render, etc.)
3. **System 2 Core Banking** (Spring Boot) - Needs Java hosting (Railway, Render, etc.)

## Deployment Options

### Option 1: Vercel (Frontend) + Railway (Backend) - Recommended

### Option 2: Vercel (Frontend) + Render (Backend)

### Option 3: Vercel (Frontend) + AWS/Google Cloud (Backend)

---

## Step 1: Deploy Backend Services First

### Deploy to Railway (Recommended)

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Deploy System 2 (Core Banking)**
   ```bash
   # In Railway dashboard:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Select system2-corebank folder
   - Railway will auto-detect Spring Boot
   - Set environment variables:
     - JAVA_HOME=/usr/lib/jvm/java-17-openjdk
   - Note the URL (e.g., https://system2-corebank-production.up.railway.app)
   ```

3. **Deploy System 1 (Gateway)**
   ```bash
   # In Railway dashboard:
   - Create another service
   - Select system1-gateway folder
   - Set environment variables:
     - JAVA_HOME=/usr/lib/jvm/java-17-openjdk
     - SYSTEM2_URL=https://system2-corebank-production.up.railway.app/api
   - Note the URL (e.g., https://system1-gateway-production.up.railway.app)
   ```

### Deploy to Render (Alternative)

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Deploy System 2 (Core Banking)**
   - New → Web Service
   - Connect GitHub repo
   - Root Directory: `system2-corebank`
   - Build Command: `mvn clean package -DskipTests`
   - Start Command: `java -jar target/system2-corebank-1.0.0.jar`
   - Environment: Java
   - Note the URL

3. **Deploy System 1 (Gateway)**
   - New → Web Service
   - Root Directory: `system1-gateway`
   - Build Command: `mvn clean package -DskipTests`
   - Start Command: `java -jar target/system1-gateway-1.0.0.jar`
   - Environment Variable: `SYSTEM2_URL=https://your-system2-url.onrender.com/api`
   - Note the URL

---

## Step 2: Update Frontend API URLs

Before deploying to Vercel, update the API URLs to point to your deployed backend services.

### Update `banking-ui/src/services/api.ts`:

```typescript
// Replace localhost URLs with your deployed backend URLs
const API_BASE_URL = process.env.VITE_API_BASE_URL || 'https://your-system1-gateway-url.com/api';
const SYSTEM2_BASE_URL = process.env.VITE_SYSTEM2_BASE_URL || 'https://your-system2-corebank-url.com/api';
```

### Create `.env.production` file:

```bash
VITE_API_BASE_URL=https://your-system1-gateway-url.com/api
VITE_SYSTEM2_BASE_URL=https://your-system2-corebank-url.com/api
```

---

## Step 3: Deploy Frontend to Vercel

### Method 1: Using Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from banking-ui directory**
   ```bash
   cd banking-ui
   vercel
   ```

4. **Follow the prompts:**
   - Set up and deploy? Yes
   - Which scope? (Select your account)
   - Link to existing project? No
   - Project name? banking-system-ui
   - Directory? ./
   - Override settings? No

5. **Set Environment Variables**
   ```bash
   vercel env add VITE_API_BASE_URL
   # Enter: https://your-system1-gateway-url.com/api
   
   vercel env add VITE_SYSTEM2_BASE_URL
   # Enter: https://your-system2-corebank-url.com/api
   ```

6. **Deploy to Production**
   ```bash
   vercel --prod
   ```

### Method 2: Using Vercel Dashboard (GitHub Integration)

1. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Import Project in Vercel**
   - Go to https://vercel.com
   - Click "Add New Project"
   - Import your GitHub repository
   - Configure:
     - Framework Preset: Vite
     - Root Directory: `banking-ui`
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Install Command: `npm install`

3. **Add Environment Variables**
   - Go to Project Settings → Environment Variables
   - Add:
     - `VITE_API_BASE_URL` = `https://your-system1-gateway-url.com/api`
     - `VITE_SYSTEM2_BASE_URL` = `https://your-system2-corebank-url.com/api`

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `https://your-project.vercel.app`

---

## Step 4: Update CORS Settings

Update CORS in both backend services to allow your Vercel domain:

### System 1 Gateway - `application.properties`:
```properties
spring.web.cors.allowed-origins=https://your-project.vercel.app,http://localhost:5173
```

### System 2 Core Banking - `application.properties`:
```properties
spring.web.cors.allowed-origins=https://your-project.vercel.app,http://localhost:5173
```

Or update the SecurityConfig classes to allow your Vercel domain.

---

## Step 5: Test Deployment

1. Visit your Vercel URL
2. Test login (cust1/pass or admin/admin)
3. Test transactions with PIN: 1234
4. Verify all API calls work

---

## Troubleshooting

### CORS Errors
- Ensure backend CORS settings include your Vercel domain
- Check browser console for specific CORS errors

### API Connection Errors
- Verify environment variables are set correctly
- Check backend services are running
- Test backend URLs directly with curl

### Build Errors
- Ensure all dependencies are in package.json
- Check Vercel build logs for specific errors

---

## Environment Variables Summary

### Frontend (Vercel)
- `VITE_API_BASE_URL` - System 1 Gateway URL
- `VITE_SYSTEM2_BASE_URL` - System 2 Core Banking URL

### Backend (Railway/Render)
- `SYSTEM2_URL` - System 2 URL (for System 1 only)
- `JAVA_HOME` - Java path (usually auto-set)

---

## Cost Estimates

- **Vercel**: Free tier available (good for POC)
- **Railway**: $5/month per service (or free trial)
- **Render**: Free tier available (with limitations)

---

## Next Steps

1. Deploy backend services first
2. Update frontend API URLs
3. Deploy frontend to Vercel
4. Test everything works
5. Share your deployed URL!

