# ShuleHub Website

Kila shule inayojitegemea hutumia hostname yake (`slug.shulehub.us.ci`) na kurasa za ngazi kupitia `/primary`, `/secondary` na `/advance`.

Cloudflare Pages project: `shulehub-website`.

GitHub Actions secrets required: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Never commit secret values. The tenant-aware shell resolves each independent school by hostname and shows its registered education levels on `/primary`, `/secondary`, or `/advance`.

## Multi-school hostname resolution

Each independent school must have its own row in `public.schools`, its own active owner membership, branch/education-level records, and a domain record linked to that exact `school_id`. Never point two independent schools at the same school record.

The website resolves the incoming hostname in `src/context/SchoolSiteContext.jsx`:

1. Read and normalize `window.location.hostname`.
2. Call Supabase RPC `resolve_public_school_site(p_hostname)`.
3. The database function returns only the school associated with that hostname and its enabled education levels.
4. If the hostname is not mapped, the website shows a domain-not-connected page rather than rendering an empty school site.

## DNS and Pages deployment

DNS is managed at DNSHE. For each school, the authenticated school owner provisions its own hostname through the `provision-school-sites` Supabase Edge Function. That function checks ownership, registers `{school-slug}.shulehub.us.ci` as a Cloudflare Pages custom domain on project `shulehub-website`, and creates a DNSHE CNAME to `shulehub-website.pages.dev`. Keep the API credentials in Supabase Edge Function Secrets; never put them in this repository or browser code.

Cloudflare Pages custom-domain activation and DNSHE record publication must both complete before the hostname is considered live. The Worker `shulehub-domain-router` is optional for this DNSHE-to-Pages setup: the website's `SchoolSiteProvider` is the component that identifies the school. Do not depend on a Worker route unless the domain is configured in a Cloudflare zone and the route is attached there.

Education-level paths currently use `/primary`, `/secondary`, and `/advance` (database value: `advanced`).
