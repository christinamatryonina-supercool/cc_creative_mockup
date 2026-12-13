# ============================================================================
#  DEPT Cross-Client Creative · geo metrics layer
#  Refines the generated geo view (cross_client_geo_mockup_looker_dtable.view.lkml),
#  which stays untouched so it can be regenerated from the table at any time.
#
#  Grain: date x client x publisher x account x campaign x ad group x ad x geo
#  (country, plus US state where the publisher reports it) x Location_Type (Google).
#
#  Coverage (checked when the table was built, 2026-12):
#    Google Ads ~99% of main-table spend (PMax spend Google cannot place is missing)
#    Meta 100% · DV360 100% · Microsoft Ads ~86% (Microsoft PMax has no geo report)
#    The Trade Desk ~59%: indicative only (Advertiser vs Partner cost)
#    LinkedIn and Reddit: not in the geo table (no geo reporting)
#  So geo totals will not match the main dashboard exactly.
#
#  Same rules as the main table: USD spend only (constant usd_statuses),
#  conversions = the picked Conversion Type, else each client x publisher's
#  primary conversion (constant primary_conversions).
#  Ad Key = Publisher|Account_ID|Ad_ID, the same key as the main table.
# ============================================================================

include: "/views/cross_client_geo_mockup_looker_dtable.view.lkml"

view: +cross_client_geo_mockup_looker_dtable {

  # ---------------------------------------------------------------- raw columns: hidden, use the measures
  dimension: cost { hidden: yes }
  dimension: impressions { hidden: yes }
  dimension: clicks { hidden: yes }
  dimension: total_conversions { hidden: yes }
  dimension: click_through_conversions { hidden: yes }
  dimension: view_through_conversions { hidden: yes }
  dimension: conversion_value { hidden: yes }
  dimension: video_completions { hidden: yes }
  dimension: video_starts { hidden: yes }
  dimension: conversion_type { hidden: yes }
  dimension: granularity { hidden: yes }
  dimension: currency_code { group_label: "Data quality" }
  dimension: currency_status { group_label: "Data quality" }
  dimension: country_raw { group_label: "Geo (raw)" label: "Country (as reported)" }
  dimension: region_raw { group_label: "Geo (raw)" label: "Region (as reported)" }
  measure: count { hidden: yes }

  # ---------------------------------------------------------------- geo
  dimension: country {
    group_label: "Geo"
    label: "Country"
    description: "Country where the ad was delivered, one English name per country (the table mixes names and ISO-2 codes). Blank or XX shows as 'Unknown'."
    sql: @{country_name} ;;
  }

  dimension: state {
    group_label: "Geo"
    label: "US State"
    description: "US state (50 states + DC) where the publisher reports it; empty for other countries and for country-level publishers."
    map_layer_name: us_states
    sql: NULLIF(TRIM(${TABLE}."State"), '') ;;
  }

  dimension: geo {
    group_label: "Geo"
    label: "Geo (country or US state)"
    description: "US state where reported, otherwise the country: one column for the most detailed geo each publisher gives."
    sql: CASE WHEN ${state} IS NOT NULL THEN ${state} || ', US' ELSE ${country} END ;;
  }

  dimension: has_state {
    group_label: "Geo"
    label: "Has US State"
    type: yesno
    sql: ${state} IS NOT NULL ;;
  }

  dimension: geo_level {
    group_label: "Geo"
    label: "Geo Level"
    description: "The most detailed level this row is reported at (as delivered by the publisher)."
  }

  dimension: location_type {
    group_label: "Geo"
    label: "Location Type (Google)"
    description: "Google only. LOCATION_OF_PRESENCE = where people actually were; AREA_OF_INTEREST = places they showed interest in. Keep both for totals that match; filter to LOCATION_OF_PRESENCE for 'where people were'. Empty for other publishers."
  }

  # ---------------------------------------------------------------- keys and rules
  dimension: ad_key {
    label: "Ad Key"
    description: "Publisher|Account_ID|Ad_ID: the same key as the main creative table, used to bring in format and channel."
    sql: ${TABLE}."Publisher" || '|' || ${TABLE}."Account_ID" || '|' || ${TABLE}."Ad_ID" ;;
  }

  dimension: conversion_type_clean {
    label: "Conversion Type"
    description: "Conversion action, without the 'Static Metrics' placeholder of delivery rows."
    sql: NULLIF(${TABLE}."Conversion_Type", 'Static Metrics') ;;
  }

  filter: conversion_type_select {
    label: "Conversion Type (pick)"
    description: "Pick one conversion type for Conversions / CPA. Leave empty to use each client x publisher's primary conversion (manifest constant primary_conversions)."
    type: string
    suggest_dimension: conversion_type_clean
  }

  dimension: is_primary_conversion {
    label: "Is Primary Conversion"
    type: yesno
    sql: (${TABLE}."Client" || '|' || ${TABLE}."Publisher" || '|' || ${TABLE}."Conversion_Type") IN (@{primary_conversions}) ;;
  }

  dimension: is_selected_conversion {
    hidden: yes
    type: yesno
    sql: {% if conversion_type_select._is_filtered %}{% condition conversion_type_select %} ${TABLE}."Conversion_Type" {% endcondition %}{% else %}${is_primary_conversion}{% endif %} ;;
  }

  dimension: is_usd_spend {
    group_label: "Data quality"
    label: "Counts as USD Spend"
    type: yesno
    sql: COALESCE(${TABLE}."Currency_Status", 'NOT DESCRIBED') IN (@{usd_statuses}) ;;
  }

  dimension: spend_usd_row { hidden: yes type: number sql: CASE WHEN ${is_usd_spend} THEN COALESCE(${TABLE}."Cost", 0) ELSE 0 END ;; }
  dimension: impressions_row { hidden: yes type: number sql: COALESCE(${TABLE}."Impressions", 0) ;; }
  dimension: clicks_row { hidden: yes type: number sql: COALESCE(${TABLE}."Clicks", 0) ;; }
  dimension: selected_conversions_row { hidden: yes type: number sql: CASE WHEN ${is_selected_conversion} THEN COALESCE(${TABLE}."Total_Conversions", 0) ELSE 0 END ;; }
  dimension: selected_value_row { hidden: yes type: number sql: CASE WHEN ${is_selected_conversion} THEN COALESCE(${TABLE}."Conversion_Value", 0) ELSE 0 END ;; }
  dimension: video_completions_row { hidden: yes type: number sql: COALESCE(${TABLE}."Video_Completions", 0) ;; }
  dimension: video_base_row {
    hidden: yes
    type: number
    sql: CASE WHEN COALESCE(${TABLE}."Video_Completions", 0) > 0
              THEN CASE WHEN COALESCE(${TABLE}."Video_Starts", 0) > 0 THEN ${TABLE}."Video_Starts" ELSE COALESCE(${TABLE}."Impressions", 0) END
              ELSE 0 END ;;
  }

  # ---------------------------------------------------------------- measures
  measure: total_spend {
    label: "Spend (USD)"
    description: "Cost in USD accounts (Meta and Reddit 'NOT DESCRIBED' counted as USD). Geo coverage is incomplete: see the view notes."
    type: sum
    sql: ${spend_usd_row} ;;
    value_format_name: usd_0
    drill_fields: [geo_drill*]
  }

  measure: total_impressions {
    label: "Impressions"
    type: sum
    sql: ${impressions_row} ;;
    value_format_name: decimal_0
  }

  measure: total_clicks {
    label: "Clicks"
    type: sum
    sql: ${clicks_row} ;;
    value_format_name: decimal_0
  }

  measure: conversions {
    label: "Conversions"
    description: "The picked Conversion Type, else each client x publisher's primary conversion."
    type: sum
    sql: ${selected_conversions_row} ;;
    value_format_name: decimal_0
  }

  measure: total_conversion_value {
    label: "Conversion Value"
    type: sum
    sql: ${selected_value_row} ;;
    value_format_name: usd_0
  }

  measure: total_video_completions { hidden: yes type: sum sql: ${video_completions_row} ;; }
  measure: total_video_base { hidden: yes type: sum sql: ${video_base_row} ;; }

  measure: ctr {
    label: "CTR"
    type: number
    sql: ${total_clicks} / NULLIF(${total_impressions}, 0) ;;
    value_format_name: percent_2
  }

  measure: cpm {
    label: "CPM"
    type: number
    sql: 1000 * ${total_spend} / NULLIF(${total_impressions}, 0) ;;
    value_format_name: usd
  }

  measure: cpc {
    label: "CPC"
    type: number
    sql: ${total_spend} / NULLIF(${total_clicks}, 0) ;;
    value_format_name: usd
  }

  measure: cpa {
    label: "CPA"
    type: number
    sql: ${total_spend} / NULLIF(${conversions}, 0) ;;
    value_format_name: usd
  }

  measure: cvr {
    label: "Conversion Rate (per click)"
    type: number
    sql: ${conversions} / NULLIF(${total_clicks}, 0) ;;
    value_format_name: percent_2
  }

  measure: roas {
    label: "ROAS"
    type: number
    sql: ${total_conversion_value} / NULLIF(${total_spend}, 0) ;;
    value_format_name: decimal_2
  }

  measure: vcr {
    label: "VCR"
    description: "Video completions / video starts (impressions where starts are missing)."
    type: number
    sql: ${total_video_completions} / NULLIF(${total_video_base}, 0) ;;
    value_format_name: percent_1
  }

  measure: active_creatives {
    label: "Active Creatives"
    description: "Distinct Ad Keys with spend."
    type: count_distinct
    sql: CASE WHEN ${spend_usd_row} > 0 THEN ${ad_key} END ;;
  }

  measure: countries {
    label: "Countries with Spend"
    type: count_distinct
    sql: CASE WHEN ${spend_usd_row} > 0 AND ${country} <> 'Unknown' THEN ${country} END ;;
  }

  measure: us_states {
    label: "US States with Spend"
    type: count_distinct
    sql: CASE WHEN ${spend_usd_row} > 0 THEN ${state} END ;;
  }

  measure: share_spend_unknown_country {
    group_label: "Data quality"
    label: "Share of Spend with Unknown Country"
    type: number
    sql: SUM(CASE WHEN ${country} = 'Unknown' THEN ${spend_usd_row} ELSE 0 END) / NULLIF(SUM(${spend_usd_row}), 0) ;;
    value_format_name: percent_1
  }

  set: geo_drill {
    fields: [client, publisher, country, state, campaign, ad_name, total_spend, total_impressions, ctr, cpa]
  }
}
