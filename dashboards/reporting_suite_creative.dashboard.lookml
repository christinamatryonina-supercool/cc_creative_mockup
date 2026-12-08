---
- dashboard: reporting_suite_creative
  title: "Reporting Suite · Creative"
  description: "The Reporting Suite · Creative Data App (Checkr Reporting Suite look) in one tile: overview, leaderboard, creative detail, benchmarks, data health."
  layout: newspaper
  preferred_viewer: dashboards-next
  crossfilter_enabled: false
  auto_run: true
  refresh: 12 hours
  elements:
  - name: "reporting_suite_creative_app"
    title: "Reporting Suite · Creative"
    title_hidden: true
    type: "extension"
    extension_id: "cc_creative_mockup::reporting_suite_creative"
    row: 0
    col: 0
    width: 24
    height: 64
