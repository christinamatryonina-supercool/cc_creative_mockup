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

# Reporting Suite · Creative: Looker extension in the Checkr Reporting Suite look over the same
# Creative logic. Source: apps/reporting-suite-creative (npm run build -> one classic IIFE script).
application: reporting_suite_creative {
  label: "Reporting Suite · Creative"
  file: "extensions/reporting_suite_creative.js"
  mount_points: {
    dashboard_vis: no
    dashboard_tile: yes
    standalone: yes
  }
  entitlements: {
    core_api_methods: ["run_inline_query", "me"]
    navigation: yes
    new_window: yes
    use_embeds: no
    local_storage: no
  }
}

# Question-led app in the DEPT Cross-Client Pulse look: each card asks a manager's
# question and answers it from the data (apps/creative-questions).
application: dept_creative_questions {
  label: "DEPT · Creative Questions"
  file: "extensions/dept_creative_questions.js"
  mount_points: {
    dashboard_vis: no
    dashboard_tile: yes
    standalone: yes
  }
  entitlements: {
    core_api_methods: ["run_inline_query", "me"]
    navigation: yes
    new_window: yes
    use_embeds: no
    local_storage: no
  }
}

# ===========================================================================
#  Creative Fatigue Index (CFI): config. The CFI is its own data flow
#  (views/cfi.view.lkml): it only reads the source tables, writes nothing to
#  them, and joins to the rest only in the reporting layer on
#  date, publisher, geo_value, campaign_id and Ad Key (Publisher|Account_ID|Ad_ID).
#
#  CFI = w_freq x Frequency + w_ctr x CTR decline + w_cpm x CPM increase + w_cpa x CPA increase
#  Each component compares the last 7 days (L7D) with a baseline (days 8-35),
#  counts only the worse direction (better = 0) and is scaled 0-100
#  (100 = deterioration at or above the saturation below).
#  A missing component has its weight spread over the others and sets
#  cfi_partial = TRUE; below the volume floor the CFI is NULL ("Insufficient data").
# ===========================================================================

constant: geo_table {
  value: "\"DBO\".\"CrossClient_Geo_Mockup_Looker_dtable\""
  export: none
}

# Weights (sum to 1).
constant: cfi_w_freq { value: "0.35" export: none }
constant: cfi_w_ctr  { value: "0.30" export: none }
constant: cfi_w_cpm  { value: "0.20" export: none }
constant: cfi_w_cpa  { value: "0.15" export: none }

# Deterioration that scores 100 (0.5 = 50% worse than baseline).
constant: cfi_sat_freq { value: "0.50" export: none }
constant: cfi_sat_ctr  { value: "0.50" export: none }
constant: cfi_sat_cpm  { value: "0.50" export: none }
constant: cfi_sat_cpa  { value: "1.00" export: none }

# Fatigue levels: Low < cfi_medium <= Medium < cfi_high <= High.
constant: cfi_medium { value: "40" export: none }
constant: cfi_high   { value: "70" export: none }

# Volume floor: below any of these the CFI is NULL ("Insufficient data").
constant: cfi_min_spend_l7  { value: "100" export: none }
constant: cfi_min_spend_b   { value: "400" export: none }
constant: cfi_min_impr_l7   { value: "5000" export: none }
constant: cfi_min_impr_b    { value: "20000" export: none }
constant: cfi_min_days_l7   { value: "4" export: none }
constant: cfi_min_days_b    { value: "14" export: none }
# Component floors: below these the component is missing (CFI partial).
constant: cfi_min_clicks_l7 { value: "50" export: none }
constant: cfi_min_clicks_b  { value: "200" export: none }
constant: cfi_min_conv_l7   { value: "5" export: none }
constant: cfi_min_conv_b    { value: "20" export: none }

# Publishers scored.
constant: cfi_publishers {
  value: "'Google Ads','Microsoft Ads','Meta','LinkedIn','Reddit','DV360','The Trade Desk'"
  export: none
}

# Frequency. No reach is delivered yet (Meta reach cannot be summed across the
# platform x device split), so the component is a PROXY: growth of the creative's
# daily impressions L7D vs baseline, full weight when its campaign's delivery is
# flat or shrinking (same people, more often), half weight when the campaign grows
# (more likely new reach). freq_source = 'proxy'. Set cfi_freq_mode to "off" to drop
# the component (weights re-spread to 46/31/23%). Search publishers (keyword-triggered,
# no frequency) are not in cfi_freq_publishers: their CFI uses CTR, CPM, CPA only and
# is NOT marked partial for that.
constant: cfi_freq_mode { value: "proxy" export: none }
constant: cfi_freq_publishers {
  value: "'Meta','LinkedIn','Reddit','DV360','The Trade Desk'"
  export: none
}
