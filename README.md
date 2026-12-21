# ShuleHub Website

Tovuti ya kila shule inajitegemea kupitia subdomain yake (`jinalashule.shulehub.us.ci`).

Cloudflare Pages project: `shulehub-website`.

GitHub Actions secrets required: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Never commit secret values. This is the initial tenant-aware website shell; public school data integration and subdomain routing are the next implementation stage.