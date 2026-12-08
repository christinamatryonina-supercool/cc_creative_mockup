---
- dashboard: creative_pulse
  title: "DEPT · Creative Pulse"
  description: "The Creative Pulse data app (Looker extension) in one tile: overview, creative detail and cross-client benchmarks."
  layout: newspaper
  preferred_viewer: dashboards-next
  crossfilter_enabled: false
  auto_run: true
  refresh: 12 hours
  elements:
  - name: "creative_pulse_app"
    title: "DEPT Creative Pulse"
    title_hidden: true
    type: "extension"
    extension_id: "cc_creative_mockup::dept_creative_pulse"
    row: 0
    col: 0
    width: 24
    height: 64
