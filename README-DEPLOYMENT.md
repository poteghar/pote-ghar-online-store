# Pote Ghar online store — setup & deployment

This is a deployable starter project for the Pote Ghar customer storefront and owner-only product dashboard. It is **not connected to your live Supabase project or Netlify account yet**.

## Included
- Luxury ivory/gold customer storefront
- Product search and category filters
- Live product data from Supabase
- TikTok DM enquiry links to https://www.tiktok.com/@poteghar
- Private owner login at `/admin`
- Owner-only add/edit/delete product management
- Direct photo uploads to Supabase Storage (JPG/PNG/WebP, max 5 MB)
- Supabase SQL with Row Level Security policies
- Netlify build/deploy configuration

## 1. Create Supabase project
1. Go to https://supabase.com and create a project.
2. Open Project Settings → API (or API Keys).
3. Copy the Project URL and the publishable/anon client key.
4. Edit `public/config.js` and replace the two placeholders.
   - Project URL: `https://YOUR-PROJECT.supabase.co`
   - Publishable/anon key: the public client key only.
   - NEVER paste a service-role or secret key into `config.js` or frontend code.

## 2. Create database and storage
1. In Supabase, open SQL Editor → New query.
2. Paste and run all contents of `supabase-schema.sql`.
3. Open Authentication → Users and create/invite the owner's email account (or enable email/password sign-up temporarily and create the account).
4. Copy the owner's Auth UID from the Users page.
5. At the bottom of `supabase-schema.sql`, run the owner allow-list insert separately, replacing the placeholder UUID:
   `insert into private.owner_accounts(user_id) values ('YOUR-AUTH-USER-UUID');`
6. Disable public sign-ups in Supabase Auth settings after creating the owner account. Keep only owner access.
7. Test `/admin` with the owner account. A different account must not be able to add/update/delete products.

## 3. Test locally (optional)
Requires Node.js 20 or newer:
```bash
npm install
npm run dev
```
Open the local URL printed by Vite. Customer page is `/`; owner dashboard is `/admin`.

## 4. Deploy to your existing Netlify site
### Git-based deployment (recommended)
1. Put this project in a GitHub repository you control.
2. In Netlify, open the existing site `vermillion-mermaid-6e0602`.
3. Site configuration → Build & deploy → Continuous deployment.
4. Link the repository (or update the repository's files with this project).
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Trigger deploy and check the deploy log.
8. Confirm the existing `vermillion-mermaid-6e0602.netlify.app` address still opens.

### Manual deployment
1. Run `npm install` then `npm run build`.
2. In Netlify, open the existing site's Deploys page.
3. Drag the generated `dist` folder into the manual deploy area (if enabled for this site).
4. Verify the live site and `/admin`.

## 5. Important security and operational notes
- Do not share Supabase passwords, service-role keys, or Netlify personal access tokens.
- Public product images are intentionally readable so customers can see them. Upload, update and delete are restricted to the owner allow-list.
- RLS is the security boundary; hiding admin buttons is not security.
- Owner UID must be explicitly allow-listed in `private.owner_accounts`.
- The site does not process payments or collect customer details. Orders are enquiries through TikTok DM only.
- Product catalogue starts empty. Add only products you actually stock, and enter verified prices/stock.
- Image deletion of old files after replacing product photos is not automated in this starter.
- This project is a starter implementation and should be tested in your own Supabase/Netlify accounts before public launch.
