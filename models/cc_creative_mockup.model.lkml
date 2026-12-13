connection: "snowflake-dwh"
label: "DEPT · Cross-Client Creative"

# Base table view first, then the refinements and derived views.
include: "/views/cross_client_creative_mockup_looker_dtable.view.lkml"
include: "/views/cross_client_geo_mockup_looker_dtable.view.lkml"
include: "/views/**/*.view.lkml"
include: "/dashboards/**/*.dashboard.lookml"

week_start_day: monday

# The dtable is rebuilt once a day: re-query when the latest date moves.
datagroup: cc_creative_daily {
  sql_trigger: SELECT MAX("Date") FROM @{creative_table} ;;
  max_cache_age: "24 hours"
}

persist_with: cc_creative_daily

# ---------------------------------------------------------------------------
# 1. Creative Performance: KPIs, trends, mixes. Every metric has
#    <metric>_cur (selected period), <metric>_prev (the same number of days
#    just before) and <metric>_chg (% change). Only those two windows are read.
# ---------------------------------------------------------------------------
explore: creative_performance {
  view_name: cross_client_creative_mockup_looker_dtable
  label: "Creative Performance"
  description: "Spend, delivery, video and conversions per creative across clients and publishers. Pick a Date Range; every metric has Current, Previous period and % change fields. Conversions use each client's primary conversion unless you pick a Conversion Type."

  always_filter: {
    filters: [cross_client_creative_mockup_looker_dtable.date_filter: "30 days"]
  }
  # Read only the selected window and the one before it.
  sql_always_where: ${cross_client_creative_mockup_looker_dtable.period} IS NOT NULL ;;
}

# ---------------------------------------------------------------------------
# 2. Creative History: one creative over its whole life (fatigue curve,
#    conversions by type). Not limited to the period windows.
# ---------------------------------------------------------------------------
explore: creative_history {
  view_name: cross_client_creative_mockup_looker_dtable
  label: "Creative History (one creative)"
  description: "Daily history of a single creative (Ad Key): fatigue curve and every conversion type it reports."

  always_filter: {
    filters: [cross_client_creative_mockup_looker_dtable.ad_key: ""]
  }

  # No creative picked yet: show the top-spending creative of the period (USD rule), the same one
  # the Creative detail tiles on creative_scorecard show (sorted by spend, limit 1).
  sql_always_where:
    {% if cross_client_creative_mockup_looker_dtable.ad_key._is_filtered %} 1 = 1
    {% else %}
    ${cross_client_creative_mockup_looker_dtable.ad_key} = (
      SELECT t."Ad_Key"
      FROM @{creative_table} t
      WHERE t."Date" >= COALESCE(CAST({% date_start cross_client_creative_mockup_looker_dtable.date_filter %} AS DATE), DATEADD(day, -29, CURRENT_DATE()))
        AND t."Date" <  COALESCE(CAST({% date_end cross_client_creative_mockup_looker_dtable.date_filter %} AS DATE), DATEADD(day, 1, CURRENT_DATE()))
        AND COALESCE(t."Currency_Status", 'NOT DESCRIBED') IN (@{usd_statuses})
        AND t."Ad_Key" IS NOT NULL
      GROUP BY t."Ad_Key"
      ORDER BY SUM(COALESCE(t."Cost", 0)) DESC
      LIMIT 1)
    {% endif %} ;;

  join: creative_life {
    type: left_outer
    relationship: many_to_one
    sql_on: ${cross_client_creative_mockup_looker_dtable.ad_key} = ${creative_life.ad_key} ;;
  }
}

# ---------------------------------------------------------------------------
# 3. Creative Scorecard: one row per creative in the period, scored against
#    its peer group (same client x publisher x format), with the Signal.
# ---------------------------------------------------------------------------
explore: creative_scorecard {
  label: "Creative Scorecard (peer indexed)"
  description: "One row per creative (Ad Key) for the Date Range: spend, CTR / VCR / CPM / CPA indexed against its peer group (same client, publisher and format; 100 = peer average), days live, fatigue and the Scale / Hold / Watch / Fatigue signal."
  always_filter: {
    filters: [creative_scorecard.date_filter: "30 days"]
  }
}

# ---------------------------------------------------------------------------
# 4. Format Benchmarks: formats compared across clients, indexed, not raw.
# ---------------------------------------------------------------------------
explore: format_benchmarks {
  label: "Format Benchmarks (cross-client)"
  description: "Which formats win on which publisher, across clients. Each creative-month is compared with its own client x publisher x month baseline (100 = baseline), so a B2B and a retail client sit on one scale. Cells with too few clients or creatives are hidden."
  always_filter: {
    filters: [format_benchmarks.date_filter: "90 days"]
  }
}

# ---------------------------------------------------------------------------
# 5. Data freshness: latest date per publisher and source.
# ---------------------------------------------------------------------------
explore: data_freshness {
  label: "Data Freshness"
  description: "Latest date loaded per publisher and source. Flags a broken feed."
}

# ---------------------------------------------------------------------------
# 6. Creative · Geo: where creatives deliver (country, US state).
#    Separate table (CrossClient_Geo_Mockup_Looker_dtable). Coverage is not
#    complete: LinkedIn and Reddit have no geo; Microsoft PMax and ~1% of
#    Google spend are missing; The Trade Desk is indicative. Totals will not
#    match the main dashboard exactly.
# ---------------------------------------------------------------------------
explore: creative_geo {
  from: cross_client_geo_mockup_looker_dtable
  view_name: geo
  label: "Creative · Geo"
  description: "Spend, delivery and conversions by country and US state, per client, publisher, campaign and creative. LinkedIn and Reddit are not included (no geo reporting); Microsoft PMax and ~1% of Google spend have no geo. Google's Location Type: keep both for totals, or pick LOCATION_OF_PRESENCE for where people actually were."

  always_filter: {
    filters: [geo.date_date: "30 days"]
  }

  join: creative_attributes {
    type: left_outer
    relationship: many_to_one
    sql_on: ${geo.ad_key} = ${creative_attributes.ad_key} ;;
  }
}

# ---------------------------------------------------------------------------
# 7. Creative Fatigue (CFI): its own data flow (views/cfi.view.lkml).
#    One row per client x platform x geo x campaign x creative, as of a date.
#    Config in manifest.lkml ("Creative Fatigue Index").
# ---------------------------------------------------------------------------
explore: creative_fatigue {
  view_name: cfi
  label: "Creative Fatigue (CFI)"
  description: "Creative Fatigue Index per platform x geo x campaign x creative: last 7 days vs days 8-35. Low < 40, Medium 40-70, High >= 70. * = partial (a component missing), Insufficient data = below the volume floor. Pick the CFI Geo Level (Country, US state, All geos) and optionally an As-of Date."

  join: creative_attributes {
    type: left_outer
    relationship: many_to_one
    sql_on: ${cfi.ad_key} = ${creative_attributes.ad_key} ;;
  }
}

# Raw explore on the generated view, for debugging and reconciliation only.
explore: cross_client_creative_mockup_looker_dtable {
  label: "Creative table (raw, debugging)"
  hidden: yes
}
