<#
  Cross-Client Creative (cc_creative_mockup): build, commit, push and (optionally) deploy to Looker production.

    .\scripts\deploy.ps1                       # regenerate + build the three apps + commit + push the feature branch (safe)
    .\scripts\deploy.ps1 -Production           # ...then fast-forward master and trigger the Looker deploy webhook

  Production deploy needs the project's deploy webhook (Looker > Project Settings > Deploy Webhook).
  If a deploy secret is set there, put it in $env:LOOKER_DEPLOY_SECRET first.
#>
param(
  [switch]$Production,
  [string]$Message = "Cross-Client Creative: metrics layer, 3-tab dashboard, Creative Pulse and Reporting Suite Creative apps",
  [string]$LookerHost = "https://looker.deptagency.com",
  [string]$Project = "cc_creative_mockup"
)
$ErrorActionPreference = "Stop"
function Run([string]$what, [scriptblock]$cmd) { & $cmd; if ($LASTEXITCODE -ne 0) { throw "$what failed (exit $LASTEXITCODE)" } }
Set-Location (Split-Path $PSScriptRoot -Parent)

$branch = (git rev-parse --abbrev-ref HEAD).Trim()
if ($branch -eq "master") { throw "You are on master. Work on a feature branch, then run with -Production." }

Write-Host "1/5  Regenerating LookML from scripts" -ForegroundColor Cyan
Run "gen_metrics" { python scripts/gen_metrics.py }
Run "gen_dashboards" { python scripts/gen_dashboards.py }

Write-Host "2/5  Building the apps (Creative Pulse, Reporting Suite Creative, Creative Questions)" -ForegroundColor Cyan
foreach ($app in @("apps/creative-pulse", "apps/reporting-suite-creative", "apps/creative-questions")) {
  Push-Location $app
  if (-not (Test-Path node_modules)) { Run "npm install ($app)" { npm install --no-audit --no-fund } }
  Run "npm run build ($app)" { npm run build }
  Pop-Location
}

Write-Host "3/5  Committing on $branch" -ForegroundColor Cyan
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { Run "git commit" { git commit -m $Message } } else { Write-Host "     nothing new to commit" }

Write-Host "4/5  Pushing $branch" -ForegroundColor Cyan
Run "git push" { git push -u origin $branch }

if (-not $Production) {
  Write-Host "`nDone. In Looker: Development Mode > project $Project > Git > switch to '$branch' > Validate LookML," -ForegroundColor Green
  Write-Host "then open the dashboards creative_dashboard, reporting_suite_creative and creative_pulse." -ForegroundColor Green
  Write-Host "When they look right, run:  .\scripts\deploy.ps1 -Production" -ForegroundColor Green
  exit 0
}

Write-Host "5/5  Fast-forwarding master and deploying to production" -ForegroundColor Yellow
$answer = Read-Host "Deploy '$branch' to PRODUCTION for everyone on $LookerHost? Type 'deploy' to continue"
if ($answer -ne "deploy") { Write-Host "Cancelled."; exit 1 }

Run "git fetch" { git fetch origin }
Run "git switch master" { git switch master }
Run "git pull" { git pull --ff-only origin master }
Run "git merge" { git merge --ff-only $branch }   # no merge commits; fails if master moved on (rebase the branch then)
Run "git push master" { git push origin master }
Run "git switch back" { git switch $branch }

$headers = @{}
if ($env:LOOKER_DEPLOY_SECRET) { $headers["X-Looker-Deploy-Secret"] = $env:LOOKER_DEPLOY_SECRET }
Invoke-RestMethod -Method Post -Uri "$LookerHost/webhooks/projects/$Project/deploy" -Headers $headers | Out-Host
$sha = (git rev-parse --short master).Trim()
Write-Host "Production now runs $sha. Check:" -ForegroundColor Green
Write-Host "  $LookerHost/dashboards/${Project}::creative_dashboard" -ForegroundColor Green
Write-Host "  $LookerHost/dashboards/${Project}::reporting_suite_creative" -ForegroundColor Green
Write-Host "  $LookerHost/dashboards/${Project}::creative_pulse" -ForegroundColor Green
