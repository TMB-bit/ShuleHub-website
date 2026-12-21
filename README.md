# ShuleHub Website

Tovuti ya kila shule inajitegemea kupitia subdomain yake (`jinalashule.shulehub.us.ci`).

Cloudflare Pages project: `shulehub-website`.

GitHub Actions secrets required: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Never commit secret values. This is the initial tenant-aware website shell; public school data integration and subdomain routing are the next implementation stage.

## School subdomain routing

Each school level receives its own hostname:

- `{school-slug}-primary.shulehub.us.ci`
- `{school-slug}-secondary.shulehub.us.ci`
- `{school-slug}-advanced.shulehub.us.ci`

The `workers/src/index.js` router sends those hostnames to the `shulehub-website` Pages project, and sends `secretary`, `teacher`, and `www` to their respective Pages projects.

**DNS prerequisite:** in the Cloudflare zone `shulehub.us.ci`, create a proxied (orange-cloud) CNAME record with name `*` and target `shulehub-website.pages.dev`. Keep the explicit `secretary` and `teacher` records. The Worker deployment also needs permissions to manage Workers Scripts and Workers Routes in this zone.
