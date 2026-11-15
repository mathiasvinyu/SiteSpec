# Quickstart: Full CMS Content Binding & Dynamic Data Hydration

## 1. Verifying Live CMS Updates on the Frontend

1. Ensure the monorepo dev server is running:
   ```bash
   cd /Volumes/Sandbox/SiteSpec/my-headless-corp
   pnpm dev
   ```
2. Open Payload CMS Admin:
   ```
   http://localhost:3000/admin
   ```
3. Navigate to **Globals** > **Site Settings** or **Collections** > **Services**.
4. Edit a title or change contact details and click **Save**.
5. Refresh the Astro website at `http://localhost:4321`.
6. Verify the updated content appears on the webpage.
