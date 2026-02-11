# Deployment Guide - 2B AHEAD Live Feedback App

This guide covers deployment options for the Live Feedback App.

## Quick Deployment Options

1. **Netlify** (Recommended) - Easiest, free tier available
2. **Vercel** - Similar to Netlify, excellent for React apps
3. **Firebase Hosting** - Native integration with Firebase services
4. **Traditional Web Server** - nginx, Apache, etc.

---

## Option 1: Netlify Deployment (Recommended)

### Why Netlify?
- Zero configuration deployment
- Automatic HTTPS
- Free tier: 100GB bandwidth/month
- Automatic deployments from Git
- Preview deployments for PRs
- Built-in CDN

### Prerequisites
- GitHub/GitLab/Bitbucket repository
- Netlify account (free)

### Step-by-Step Deployment

#### A. Via Netlify UI (Easiest)

1. **Push to Git**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Connect to Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Choose your Git provider
   - Select your repository

3. **Configure Build Settings**
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Base directory**: (leave empty)

4. **Set Environment Variables**
   In Netlify dashboard → Site settings → Environment variables:

   ```
   VITE_FIREBASE_API_KEY=your-firebase-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=1:123:web:abc
   VITE_GEMINI_API_KEY=your-gemini-api-key
   VITE_APP_URL=https://your-app.netlify.app
   VITE_APP_ENV=production
   VITE_ENABLE_ANALYTICS=true
   VITE_DEBUG_MODE=false
   ```

5. **Deploy**
   - Click "Deploy site"
   - Wait for build to complete (2-3 minutes)
   - Your app is live!

#### B. Via Netlify CLI

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Initialize Netlify in your project**
   ```bash
   netlify init
   ```
   - Choose "Create & configure a new site"
   - Select your team
   - Enter site name (or use auto-generated)

4. **Add netlify.toml** (optional but recommended)
   Create `/Users/andreaskroh/Downloads/Mentoring Agent/Mentoring Apps/2b-ahead-live-feedback-app/netlify.toml`:

   ```toml
   [build]
     command = "npm run build"
     publish = "dist"

   [build.environment]
     NODE_VERSION = "18"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200

   [dev]
     command = "npm run dev"
     port = 5173
     targetPort = 5173
   ```

5. **Deploy**
   ```bash
   netlify deploy --prod
   ```

### Continuous Deployment

Once connected, Netlify automatically deploys on:
- Push to `main` branch → Production
- Pull requests → Preview deployments

---

## Option 2: Vercel Deployment

### Why Vercel?
- Optimized for React/Vite
- Excellent performance
- Free tier: 100GB bandwidth
- Built-in analytics

### Deployment Steps

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```
   - Follow prompts
   - Set build command: `npm run build`
   - Set output directory: `dist`

4. **Set Environment Variables**
   ```bash
   vercel env add VITE_FIREBASE_API_KEY
   vercel env add VITE_FIREBASE_AUTH_DOMAIN
   # ... add all other variables
   ```

5. **Production Deploy**
   ```bash
   vercel --prod
   ```

### vercel.json Configuration

Create `/Users/andreaskroh/Downloads/Mentoring Agent/Mentoring Apps/2b-ahead-live-feedback-app/vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## Option 3: Firebase Hosting

### Why Firebase Hosting?
- Native integration with Firestore
- Same ecosystem as backend
- Free tier: 10GB bandwidth/month
- Custom domain support

### Deployment Steps

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Firebase Hosting**
   ```bash
   firebase init hosting
   ```
   - Select your Firebase project
   - Set public directory: `dist`
   - Configure as single-page app: **Yes**
   - Set up automatic builds with GitHub: **Optional**

4. **Build the app**
   ```bash
   npm run build
   ```

5. **Deploy**
   ```bash
   firebase deploy --only hosting
   ```

### firebase.json Configuration

After initialization, your `firebase.json` should look like:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css|woff2|woff|ttf)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

### Set Environment Variables

Firebase Hosting doesn't support build-time env vars directly. Options:

**Option A: Build locally**
```bash
# Set env vars in .env
npm run build
firebase deploy --only hosting
```

**Option B: GitHub Actions** (see CI/CD section below)

---

## Option 4: Traditional Web Server (nginx)

### Prerequisites
- Ubuntu/Debian server with nginx
- Domain name pointing to server

### Deployment Steps

1. **Build the app locally**
   ```bash
   npm run build
   ```

2. **Transfer build to server**
   ```bash
   scp -r dist/* user@your-server:/var/www/live-feedback-app/
   ```

3. **Configure nginx**
   Create `/etc/nginx/sites-available/live-feedback-app`:

   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       root /var/www/live-feedback-app;
       index index.html;

       # SPA fallback
       location / {
           try_files $uri $uri/ /index.html;
       }

       # Cache static assets
       location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2|woff|ttf)$ {
           expires 1y;
           add_header Cache-Control "public, immutable";
       }

       # Security headers
       add_header X-Frame-Options "SAMEORIGIN" always;
       add_header X-Content-Type-Options "nosniff" always;
       add_header X-XSS-Protection "1; mode=block" always;
   }
   ```

4. **Enable site**
   ```bash
   sudo ln -s /etc/nginx/sites-available/live-feedback-app /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

5. **Install SSL with Let's Encrypt**
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

---

## CI/CD with GitHub Actions

### Automated Netlify Deployment

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Netlify

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
          VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
          VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
          VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.VITE_FIREBASE_STORAGE_BUCKET }}
          VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.VITE_FIREBASE_MESSAGING_SENDER_ID }}
          VITE_FIREBASE_APP_ID: ${{ secrets.VITE_FIREBASE_APP_ID }}
          VITE_GEMINI_API_KEY: ${{ secrets.VITE_GEMINI_API_KEY }}
          VITE_APP_URL: https://your-app.netlify.app
          VITE_APP_ENV: production
        run: npm run build

      - name: Deploy to Netlify
        uses: netlify/actions/cli@master
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
        with:
          args: deploy --prod --dir=dist
```

### Setup GitHub Secrets

In GitHub repo → Settings → Secrets → Actions:
- Add all `VITE_*` environment variables
- Add `NETLIFY_AUTH_TOKEN` (from Netlify)
- Add `NETLIFY_SITE_ID` (from Netlify)

---

## Post-Deployment Checklist

### 1. Verify Environment Variables
```bash
# In browser console:
console.log(import.meta.env.VITE_APP_ENV);  // Should show "production"
```

### 2. Test Firebase Connection
- Open app in browser
- Check browser console for "Firebase initialized successfully"
- Try creating a test session

### 3. Test Gemini AI
- Submit feedback in a session
- Verify sentiment analysis appears
- Generate AI insights

### 4. Test Real-time Updates
- Open session in two browsers
- Submit feedback in one
- Verify it appears in the other instantly

### 5. Update Firebase CORS (if needed)
If you get CORS errors:
```bash
firebase deploy --only firestore:rules
```

### 6. Performance Check
- Run Lighthouse audit (aim for 90+ score)
- Check bundle size (should be < 1MB gzipped)
- Verify lazy loading works

### 7. Security Check
- Verify `.env` is not in Git
- Check Firestore security rules
- Enable Firebase App Check (optional)

---

## Domain Configuration

### Custom Domain with Netlify

1. In Netlify dashboard → Domain settings
2. Click "Add custom domain"
3. Enter your domain (e.g., `feedback.2bahead.com`)
4. Follow DNS configuration instructions
5. Add these DNS records:

   ```
   Type: A
   Name: @ (or subdomain)
   Value: 75.2.60.5 (Netlify IP)

   Type: CNAME
   Name: www
   Value: your-app.netlify.app
   ```

6. Enable HTTPS (automatic with Let's Encrypt)

### Custom Domain with Firebase Hosting

```bash
firebase hosting:channel:deploy live --expires 30d
firebase hosting:sites:list
firebase hosting:sites:add feedback.2bahead.com
```

---

## Monitoring & Analytics

### Setup Firebase Analytics (Optional)

1. Enable Analytics in Firebase Console
2. Add to `.env`:
   ```
   VITE_ENABLE_ANALYTICS=true
   ```

### Setup Error Tracking

Consider adding Sentry:

```bash
npm install @sentry/react
```

In `main.tsx`:
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: import.meta.env.VITE_APP_ENV,
  tracesSampleRate: 1.0,
});
```

---

## Troubleshooting Deployment

### Build fails with environment variable errors
- Ensure all `VITE_*` variables are set in hosting platform
- Restart build after adding variables

### App loads but Firebase doesn't connect
- Check browser console for error messages
- Verify Firebase config is correct
- Check Firestore security rules

### Real-time updates don't work
- Ensure Firestore rules allow read/write
- Check network tab for WebSocket connection
- Try disabling browser extensions

### 404 errors on refresh
- Add SPA redirect rules (see platform-specific configs above)
- Ensure `index.html` fallback is configured

### Large bundle size
- Run `npm run build` and check output
- Consider code splitting for large dependencies
- Use dynamic imports for routes

---

## Rollback Strategy

### Netlify
```bash
# Via UI: Deploys → Click on previous deploy → "Publish deploy"

# Via CLI:
netlify rollback
```

### Vercel
```bash
vercel rollback
```

### Firebase
```bash
firebase hosting:rollback
```

---

## Cost Estimates

### Free Tier Limits

| Platform | Bandwidth | Build Minutes | Custom Domain | SSL |
|----------|-----------|---------------|---------------|-----|
| Netlify | 100GB/month | 300 min/month | Yes | Free |
| Vercel | 100GB/month | 6000 min/month | Yes | Free |
| Firebase | 10GB/month | N/A | Yes | Free |

### Firestore Costs (Firebase)

Free tier:
- 50k reads/day
- 20k writes/day
- 1GB storage

Typical usage for small app: **Free**

### Gemini API Costs

Free tier:
- 15 requests/minute
- 1 million tokens/day

Typical usage: **Free to $5/month**

---

## Production Optimization Tips

1. **Enable production mode**
   ```env
   VITE_APP_ENV=production
   VITE_DEBUG_MODE=false
   ```

2. **Optimize images**
   - Use WebP format
   - Compress images before upload

3. **Enable caching**
   - Already configured in build
   - Use CDN features

4. **Monitor performance**
   - Set up Lighthouse CI
   - Track Core Web Vitals

5. **Security hardening**
   - Enable Firebase App Check
   - Set rate limits on Gemini API
   - Use Content Security Policy headers

---

## Support

For deployment issues:
- Check platform status pages
- Review build logs
- See troubleshooting section above
- Contact platform support

**Recommended for 2B AHEAD**: Start with Netlify for simplicity, migrate to Firebase Hosting if needed for tighter Firebase integration.

---

**Last Updated**: 2026-02-11
**Version**: 1.0.0
