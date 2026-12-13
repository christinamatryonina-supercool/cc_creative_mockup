---
- dashboard: creative_compass
  title: "DEPT · Creative Compass"
  description: "Question-led creative app (DEPT Cross-Client Pulse look): are creatives earning their spend, winners and leaks, fatigue, where, pipeline and data health."
  layout: newspaper
  preferred_viewer: dashboards-next
  crossfilter_enabled: false
  auto_run: true
  refresh: 12 hours
  elements:
  - name: "creative_compass_app"
    title: "DEPT · Creative Compass"
    title_hidden: true
    type: "extension"
    extension_id: "cc_creative_mockup::dept_creative_compass"
    row: 0
    col: 0
    width: 24
    height: 64
