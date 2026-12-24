# ShuleHub Website

Tovuti ya kampasi hutumia anwani moja (`kampasi.shulehub.us.ci`) na kurasa za ngazi kupitia `/primary`, `/secondary` na `/advanced`.

Cloudflare Pages project: `shulehub-website`.

GitHub Actions secrets required: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Never commit secret values. The tenant-aware shell resolves each campus by hostname and shows registered education levels on `/primary`, `/secondary`, or `/advanced`.

## School subdomain routing

Each campus receives one hostname:

- `{campus-slug}.shulehub.us.ci`
- `{campus-slug}.shulehub.us.ci/primary`
- `{campus-slug}.shulehub.us.ci/secondary`
- `{campus-slug}.shulehub.us.ci/advanced`

The `workers/src/index.js` router sends campus hostnames to the `shulehub-website` Pages project, and sends `secretary`, `teacher`, and `www` to their respective Pages projects. Legacy level hostnames remain accepted for compatibility.

**DNS prerequisite:** in the Cloudflare zone `shulehub.us.ci`, create a proxied (orange-cloud) CNAME record with name `*` and target `shulehub-website.pages.dev`. Keep the explicit `secretary` and `teacher` records. The Worker deployment also needs permissions to manage Workers Scripts and Workers Routes in this zone.
