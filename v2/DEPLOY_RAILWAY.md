# Railway deployment (V2 beta)

Deploy the existing full-stack app, not the original GitHub Pages site.

1. Connect the GitHub repository `elmon1/fcai-hub` to a new Railway service and select branch `v2-rebuild` (not main). Keep the repository root as the source context.
2. Set service variable `RAILWAY_DOCKERFILE_PATH=/v2/Dockerfile`; the Dockerfile builds the React client and includes the original library snapshot.
3. Attach a persistent volume at `/app/v2/storage` before initial use. Keep a single replica. The database filename is `/app/v2/storage/hub.sqlite` (already configured in the image).
4. Set `NODE_ENV=production` and `COOKIE_SECURE=1`. Set `PORT=4173` only if needed to match the service port. The server binds to 0.0.0.0.
5. Create a public HTTPS domain through Railway Networking and set `PUBLIC_ORIGIN` to the exact HTTPS origin (no trailing slash). Configure healthcheck path `/api/health`.
6. Optional: set `ADMIN_EMAIL` and a unique secret `ADMIN_PASSWORD` (>=12 characters) privately before account registration. Do not put real credentials in the repository. Set provider AI secrets only if you intend to test and enable that integration. The public Drive catalog is a reviewed snapshot; raw sync is paused.
7. Deploy and verify `/api/health`, browse the library, create a disposable test account, save a file, refresh and verify persistence across a redeploy. Verify admin access is restricted and HTTPS cookies function. Ensure volume writes work for the image's non-root Node user; resolve volume permission errors using the provider's documented volume/UID settings rather than discarding the volume.
8. Keep the first deploy as a beta until account verification, password recovery, rate-limiting review and production checks are complete. Confirm actual usage limits and billing with the owner before choosing a paid plan.

Official documentation:
- https://docs.railway.com/builds/dockerfiles
- https://docs.railway.com/volumes/reference
- https://docs.railway.com/networking/domains/working-with-domains
- https://docs.railway.com/deployments/healthchecks
- https://docs.railway.com/pricing/plans
