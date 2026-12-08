project_name: "cc_creative_mockup"

# ===========================================================================
#  DEPT · Cross-Client Creative Performance
#  Which creatives earn their spend, on which publishers, in which formats.
#
#  One table: "DBO"."CrossClient_Creative_Mockup_Looker_dtable" (snowflake-dwh).
#  Delivery rows (Source "... Static Metrics") carry cost / impressions / clicks / video;
#  conversion rows (Source "... Conversion") carry conversions by Conversion_Type.
#  They share Ad_Key, so every measure can sum both without double counting.
# ===========================================================================

# ---------------------------------------------------------------------------
# Constants: the business rules, in one place. Edit here, not in the views.
# ---------------------------------------------------------------------------

constant: creative_table {
  value: "\"DBO\".\"CrossClient_Creative_Mockup_Looker_dtable\""
  export: none
}

# Currency_Status values counted as USD spend. Meta and Reddit arrive as
# 'NOT DESCRIBED' (no Currency_Code) but their accounts bill in USD, so they count.
# Anything else (a real non-USD account) is left out of spend and shown on the
# data-quality strip instead.
constant: usd_statuses {
  value: "'USD','NOT DESCRIBED'"
  export: none
}

# A creative is ranked and indexed only with at least this many impressions
# in the period (wireframe: >= 1,000).
constant: min_impressions {
  value: "1000"
  export: none
}

# Cross-client benchmarks hide a cell unless it has at least this many clients
# AND creatives, so no single client can be read off a benchmark.
# The table has 3 clients today, so the bar is 2 (raise to 3 once more land).
constant: bench_min_clients {
  value: "2"
  export: none
}
constant: bench_min_creatives {
  value: "10"
  export: none
}

# Primary conversion per Client | Publisher | Conversion_Type.
# Used whenever nobody picks a Conversion Type, so Conversions and CPA never
# add clicks-to-call to purchases. One entry per client x publisher.
# Format: 'Client|Publisher|Conversion_Type' (exact spelling from the table).
# Checked against the table on 2026-12-08 (last 30 days): every entry reports except
# Procore|Reddit (no conversions in 90 days). Checkr Google Ads moved off
# "High Converting Action (GA4)" (stopped ~2026-10-21); Sekisui House Google Ads off
# "Dynamics - Marketing Qualified Contact" (none in 10 weeks); Checkr Meta uses "Lead",
# not the "All Lead" roll-up, as in the Checkr Reporting Suite.
constant: primary_conversions {
  value: "'Checkr|Google Ads|Micro SMB Activation', 'Checkr|Microsoft Ads|Micro SMB Activation', 'Checkr|LinkedIn|All Lead', 'Checkr|Meta|Lead', 'Checkr|Reddit|Lead', 'Checkr|DV360|Quality Site Visit 2+ Activities', 'Procore|Google Ads|Demo Request', 'Procore|Microsoft Ads|Demo Request - 9.10.20', 'Procore|LinkedIn|Demo - 2022', 'Procore|Meta|All HVMQLs', 'Procore|Reddit|Sign Up', 'Sekisui House|Google Ads|Schedule Consultation Form Submission', 'Sekisui House|Meta|Lead', 'Sekisui House|The Trade Desk|TTD Tracking Tag 02'"
  export: none
}

# ---------------------------------------------------------------------------
# DEPT Creative Pulse: the branded data app (Looker extension).
# Source:  apps/creative-pulse/            (npm run build)
# Bundle:  extensions/dept_creative_pulse.js (committed; Looker serves it from this repo)
#
# Open it at /extensions/cc_creative_mockup::dept_creative_pulse/
# or on the dashboard cc_creative_mockup::creative_pulse (one extension tile).
#
# Entitlements, least privilege:
#   run_inline_query  every query (model cc_creative_mockup)
#   me                who is looking (reserved for per-user defaults)
#   new_window        "Open in Looker" links to the LookML dashboards
# ---------------------------------------------------------------------------
application: dept_creative_pulse {
  label: "DEPT · Creative Pulse"
  file: "extensions/dept_creative_pulse.js"
  mount_points: {
    standalone: yes
    dashboard_tile: yes
    dashboard_vis: no
  }
  entitlements: {
    core_api_methods: ["run_inline_query", "me"]
    navigation: yes
    new_window: yes
    use_embeds: no
    local_storage: no
  }
}

# Reporting Suite · Creative: Looker Data App (gstatic runtime 1.2.0, native ES module), the Checkr
# Reporting Suite look over the same Creative logic. Source: apps/reporting-suite-creative (npm run build).
application: reporting_suite_creative {
  label: "Reporting Suite · Creative"
  file: "extensions/reporting_suite_creative.js"
  mount_points: {
    dashboard_tile: yes
    standalone: yes
  }
  entitlements: {
    core_api_methods: ["run_inline_query", "me", "all_lookml_models", "lookml_model_explore", "dashboard", "dashboard_element"]
    use_embeds: no
    use_form_submit: no
    use_downloads: no
    new_window: yes
    external_api_urls: ["https://www.gstatic.com"]
  }
}
