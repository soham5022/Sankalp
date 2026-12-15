# Deployment Guide — Sankalp

**Hosting Target:** Vercel (`soham5022s-projects` / `sankalp`)  
**Backend Target:** Supabase (`gfuzdujvzuqboimelmqe`)  
**GitHub Repository:** `https://github.com/soham5022/Sankalp.git`

## 1. Vercel Configuration (`vercel.json`)

- **Framework:** `vite`
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Rewrites all non-file paths (`/(.*)`) to `/index.html`
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`

## 2. Required Environment Variables (Preview & Production)

Configure only public client variables in Vercel project settings:

- `VITE_SUPABASE_URL` (`https://gfuzdujvzuqboimelmqe.supabase.co`)
- `VITE_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`)

Never configure `SUPABASE_SERVICE_ROLE_KEY` or database passwords as `VITE_*` variables or frontend build variables.

## 3. CLI Linking & Preview Workflow

After authenticating Vercel CLI (`vercel login`):

1. Link the project to the target team scope:
   ```powershell
   vercel link --scope soham5022s-projects --project sankalp
   ```
2. Add environment variables for Preview deployments:
   ```powershell
   vercel env add VITE_SUPABASE_URL preview
   vercel env add VITE_SUPABASE_PUBLISHABLE_KEY preview
   ```
3. Create and verify a Preview deployment (do **not** deploy `--prod` before Phase 8):
   ```powershell
   vercel
   ```

## 4. Branch & GitHub Integration Policy

- `main`: Protected integration branch for verified phase releases.
- `development`: Active working branch for feature and phase integration.
- Once linked in Vercel, GitHub integration automatically creates preview deployments for `development` and PR branches while keeping production launch gated until Phase 8 sign-off.
