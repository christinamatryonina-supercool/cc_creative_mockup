# Deploy

Everything goes through git: Looker serves the dashboards and both app bundles (`extensions/*.js`) from this repo.

## 1. Push the branch and check it in Looker dev mode

```powershell
cd C:\Users\chris\GitRepos\cc_creative_mockup
powershell -ExecutionPolicy Bypass -File .\scripts\deploy.ps1
```

This regenerates the LookML, builds both apps, commits and pushes `feature/cc-creative-dashboard`.

Then in Looker:

1. Turn on Development Mode, open project `cc_creative_mockup`, Git → switch to branch `feature/cc-creative-dashboard`.
2. **Validate LookML** and fix anything it reports. This is the first time the derived-table SQL runs against Snowflake.
3. Open and check:
   - `/dashboards/cc_creative_mockup::creative_dashboard`: 3 tabs, filters, the Creative tab with one creative picked.
   - `/dashboards/cc_creative_mockup::reporting_suite_creative`: the Data App. Check Apply, the tabs, dark mode and Data health.
   - `/dashboards/cc_creative_mockup::creative_pulse`: the DEPT-look extension.
4. If the apps don't load, ask an admin to check that extensions (and Data Apps / `inline_extensions`) are enabled for the project.

## 2. Production

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy.ps1 -Production
```

It asks you to type `deploy`, then fast-forwards `master` to the branch (no merge commits), pushes it and calls
`https://looker.deptagency.com/webhooks/projects/cc_creative_mockup/deploy`.
If the project has a deploy secret, set `$env:LOOKER_DEPLOY_SECRET` first. If the webhook is off, use
Looker → Deploy to Production instead.

## Notes

- Dashboard tabs need Looker 26.4 or later. On older versions the tiles render as one long page.
- Change a primary conversion in `manifest.lkml` → `primary_conversions` (format `'Client|Publisher|Conversion_Type'`).
- Raise `bench_min_clients` to 3 once more clients land in the table.
