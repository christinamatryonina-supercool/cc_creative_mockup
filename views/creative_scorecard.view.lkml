# ============================================================================
#  Creative Scorecard: one row per creative (Ad Key) in the selected period,
#  scored against its peer group.
#
#  Peer group = same client x publisher x creative format, same period.
#  Index = creative rate / peer-group rate x 100 (100 = peer average).
#  CPM and CPA indices are efficiency indices (peer cost / creative cost x 100),
#  so above 100 is always better.
#
#  Signal (wireframe rules, first match wins):
#    Learning  fewer than @min_impressions impressions: not ranked yet
#    Fatigue   CTR in the last 7 days of the period is 30%+ below its first 7 days live
#    Scale     CTR index >= 120 and spend share below its fair share of the peer group
#    Watch     CTR index < 80
#    Hold      everything else
#
#  Ephemeral on purpose: snowflake-dwh has no PDT scratch schema, so Looker
#  inlines this as a CTE. Filters are templated into it, so peers always
#  match what is on screen.
# ============================================================================

view: creative_scorecard {
  derived_table: {
    sql:
      WITH w AS (
        SELECT COALESCE(CAST({% date_start date_filter %} AS DATE), DATEADD(day, -29, CURRENT_DATE())) AS p_start,
               COALESCE(CAST({% date_end date_filter %} AS DATE), DATEADD(day, 1, CURRENT_DATE()))    AS p_end
      ),
      r AS (
        SELECT t."Ad_Key"                                   AS ad_key,
               t."Client"                                   AS client,
               t."Publisher"                                AS publisher,
               COALESCE(t."Creative_Format", 'Unknown')     AS creative_format,
               t."Media_Channel"                            AS media_channel,
               t."Date"                                     AS d,
               CASE WHEN COALESCE(t."Currency_Status", 'NOT DESCRIBED') IN (@{usd_statuses}) THEN COALESCE(t."Cost", 0) ELSE 0 END AS cost,
               COALESCE(t."Impressions", 0)                 AS impr,
               COALESCE(t."Clicks", 0)                      AS clicks,
               COALESCE(t."Video_Completions", 0)           AS vc,
               CASE WHEN COALESCE(t."Video_Completions", 0) > 0
                    THEN CASE WHEN COALESCE(t."Video_Starts", 0) > 0 THEN t."Video_Starts" ELSE COALESCE(t."Impressions", 0) END
                    ELSE 0 END                              AS vden,
               CASE WHEN {% if conversion_type_select._is_filtered %}{% condition conversion_type_select %} t."Conversion_Type" {% endcondition %}{% else %}(t."Client" || '|' || t."Publisher" || '|' || t."Conversion_Type") IN (@{primary_conversions}){% endif %}
                    THEN COALESCE(t."Total_Conversions", 0) ELSE 0 END AS conv,
               t."Ad_Name" AS ad_name, t."Campaign" AS campaign, t."AdGroup" AS ad_group, t."Account" AS account,
               t."Headline" AS headline, t."Body_Text" AS body_text, t."Landing_URL" AS landing_url,
               t."Call_To_Action" AS call_to_action, t."Creative_Type_Raw" AS creative_type_raw,
               t."Currency_Code" AS currency_code, t."Channel" AS channel
        FROM @{creative_table} t
        WHERE t."Ad_Key" IS NOT NULL
          AND {% condition client_filter %} t."Client" {% endcondition %}
          AND {% condition publisher_filter %} t."Publisher" {% endcondition %}
          AND {% condition channel_filter %} t."Media_Channel" {% endcondition %}
          AND {% condition format_filter %} t."Creative_Format" {% endcondition %}
      ),
      life AS (
        SELECT ad_key,
               MIN(CASE WHEN impr > 0 THEN d END) AS first_active,
               MAX(CASE WHEN impr > 0 THEN d END) AS last_active
        FROM r GROUP BY ad_key
      ),
      launch AS (
        SELECT r.ad_key, SUM(r.clicks) AS l_clicks, SUM(r.impr) AS l_impr
        FROM r JOIN life ON life.ad_key = r.ad_key
        WHERE r.d >= life.first_active AND r.d < DATEADD(day, 7, life.first_active)
        GROUP BY r.ad_key
      ),
      cur AS (
        SELECT r.ad_key,
               MAX(r.client) AS client, MAX(r.publisher) AS publisher, MAX(r.creative_format) AS creative_format,
               MAX(r.media_channel) AS media_channel, MAX(r.channel) AS channel,
               MAX(r.ad_name) AS ad_name, MAX(r.campaign) AS campaign, MAX(r.ad_group) AS ad_group, MAX(r.account) AS account,
               MAX(r.headline) AS headline, MAX(r.body_text) AS body_text, MAX(r.landing_url) AS landing_url,
               MAX(r.call_to_action) AS call_to_action, MAX(r.creative_type_raw) AS creative_type_raw, MAX(r.currency_code) AS currency_code,
               SUM(r.cost) AS cost, SUM(r.impr) AS impr, SUM(r.clicks) AS clicks,
               SUM(r.vc) AS vc, SUM(r.vden) AS vden, SUM(r.conv) AS conv,
               SUM(CASE WHEN r.d >= DATEADD(day, -7, w.p_end) THEN r.clicks ELSE 0 END) AS rec_clicks,
               SUM(CASE WHEN r.d >= DATEADD(day, -7, w.p_end) THEN r.impr ELSE 0 END)   AS rec_impr
        FROM r CROSS JOIN w
        WHERE r.d >= w.p_start AND r.d < w.p_end
        GROUP BY r.ad_key
        HAVING SUM(r.impr) > 0 OR SUM(r.cost) > 0 OR SUM(r.conv) > 0
      ),
      peer AS (
        SELECT cur.*,
               SUM(cost)   OVER (PARTITION BY client, publisher, creative_format) AS peer_cost,
               SUM(impr)   OVER (PARTITION BY client, publisher, creative_format) AS peer_impr,
               SUM(clicks) OVER (PARTITION BY client, publisher, creative_format) AS peer_clicks,
               SUM(vc)     OVER (PARTITION BY client, publisher, creative_format) AS peer_vc,
               SUM(vden)   OVER (PARTITION BY client, publisher, creative_format) AS peer_vden,
               SUM(conv)   OVER (PARTITION BY client, publisher, creative_format) AS peer_conv,
               COUNT(CASE WHEN impr >= @{min_impressions} THEN 1 END) OVER (PARTITION BY client, publisher, creative_format) AS peer_n
        FROM cur
      )
      SELECT peer.*, life.first_active, life.last_active, launch.l_clicks, launch.l_impr, w.p_start, w.p_end
      FROM peer
      LEFT JOIN life   ON life.ad_key = peer.ad_key
      LEFT JOIN launch ON launch.ad_key = peer.ad_key
      CROSS JOIN w ;;
  }

  # ---------------------------------------------------------------- filters

  filter: date_filter {
    label: "Date Range"
    type: date
    datatype: date
    convert_tz: no
  }
  filter: client_filter {
    label: "Client"
    type: string
    suggest_explore: creative_performance
    suggest_dimension: cross_client_creative_mockup_looker_dtable.client
  }
  filter: publisher_filter {
    label: "Publisher"
    type: string
    suggest_explore: creative_performance
    suggest_dimension: cross_client_creative_mockup_looker_dtable.publisher
  }
  filter: channel_filter {
    label: "Media Channel"
    type: string
    suggest_explore: creative_performance
    suggest_dimension: cross_client_creative_mockup_looker_dtable.media_channel
  }
  filter: format_filter {
    label: "Creative Format"
    type: string
    suggest_explore: creative_performance
    suggest_dimension: cross_client_creative_mockup_looker_dtable.creative_format
  }
  filter: conversion_type_select {
    label: "Conversion Type"
    description: "Leave empty to use each client x publisher's primary conversion."
    type: string
    suggest_explore: creative_performance
    suggest_dimension: cross_client_creative_mockup_looker_dtable.conversion_type_clean
  }

  # ---------------------------------------------------------------- creative

  dimension: ad_key {
    primary_key: yes
    label: "Ad Key"
    type: string
    sql: ${TABLE}.ad_key ;;
  }
  dimension: ad_name {
    label: "Creative"
    type: string
    sql: COALESCE(${TABLE}.ad_name, ${TABLE}.ad_key) ;;
    link: {
      label: "Open creative detail"
      url: "/dashboards/cc_creative_mockup::creative_dashboard?Creative={{ ad_key._value | url_encode }}"
    }
    html: <a href="/dashboards/cc_creative_mockup::creative_dashboard?Creative={{ ad_key._value | url_encode }}" style="color:#111;font-weight:600;text-decoration:none;border-bottom:1px solid #FF5A1F">{{ value }}</a> ;;
    required_fields: [ad_key]
  }
  dimension: client { type: string sql: ${TABLE}.client ;; }
  dimension: publisher { type: string sql: ${TABLE}.publisher ;; }
  dimension: creative_format { label: "Format" type: string sql: ${TABLE}.creative_format ;; }
  dimension: media_channel { type: string sql: ${TABLE}.media_channel ;; }
  dimension: channel { type: string sql: ${TABLE}.channel ;; }
  dimension: campaign { type: string sql: ${TABLE}.campaign ;; }
  dimension: ad_group { type: string sql: ${TABLE}.ad_group ;; }
  dimension: account { type: string sql: ${TABLE}.account ;; }
  dimension: headline { type: string sql: ${TABLE}.headline ;; }
  dimension: body_text { type: string sql: ${TABLE}.body_text ;; }
  dimension: landing_url { label: "Landing URL" type: string sql: ${TABLE}.landing_url ;; }
  dimension: call_to_action { type: string sql: ${TABLE}.call_to_action ;; }
  dimension: creative_type_raw { label: "Creative Type (raw)" type: string sql: ${TABLE}.creative_type_raw ;; }
  dimension: currency_code { type: string sql: COALESCE(${TABLE}.currency_code, 'USD') ;; }
  dimension: publisher_campaign {
    label: "Publisher · Campaign"
    type: string
    sql: ${TABLE}.publisher || ' · ' || COALESCE(${TABLE}.campaign, '—') ;;
  }

  dimension: ad_preview {
    label: "Ad Preview"
    description: "The creative rendered as an ad card from its headline, body, CTA and landing URL (the table has no image or video URL)."
    type: string
    sql: COALESCE(${TABLE}.ad_name, ${TABLE}.ad_key) ;;
    html:
      <div style="font-family:Inter,system-ui,sans-serif;border:1px solid #DEDBD6;border-radius:14px;padding:14px 16px;background:#FBFBFA;max-width:520px;text-align:left;white-space:normal">
        <div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#77726C;font-weight:700">{{ publisher._value }} · {{ creative_format._value }}</div>
        <div style="font-size:17px;font-weight:700;color:#1a0dab;margin-top:6px">{% if headline._value != blank %}{{ headline._value }}{% else %}{{ value }}{% endif %}</div>
        {% if landing_url._value != blank %}<div style="font-size:12px;color:#1C8C5E;margin-top:2px;word-break:break-all">{{ landing_url._value }}</div>{% endif %}
        {% if body_text._value != blank %}<div style="font-size:13px;color:#3A3A3D;margin-top:6px">{{ body_text._value }}</div>{% endif %}
        {% if call_to_action._value != blank %}<div style="display:inline-block;margin-top:10px;background:#111;color:#fff;border-radius:999px;padding:5px 12px;font-size:12px;font-weight:600">{{ call_to_action._value }}</div>{% endif %}
      </div> ;;
    required_fields: [publisher, creative_format, headline, landing_url, body_text, call_to_action]
  }

  # ---------------------------------------------------------------- life

  dimension: first_active { label: "First Active" type: date datatype: date convert_tz: no sql: ${TABLE}.first_active ;; }
  dimension: last_active { label: "Last Active" type: date datatype: date convert_tz: no sql: ${TABLE}.last_active ;; }
  dimension: days_live {
    label: "Days Live"
    description: "Days from first to last day with impressions (whole history)."
    type: number
    sql: DATEDIFF(day, ${TABLE}.first_active, ${TABLE}.last_active) + 1 ;;
  }
  dimension: is_new_in_period {
    label: "Launched in Period"
    type: yesno
    sql: ${TABLE}.first_active >= ${TABLE}.p_start AND ${TABLE}.first_active < ${TABLE}.p_end ;;
  }
  dimension: live_range {
    label: "Live"
    type: string
    sql: TO_VARCHAR(${TABLE}.first_active, 'MON DD, YYYY') || ' – ' || TO_VARCHAR(${TABLE}.last_active, 'MON DD, YYYY') ;;
  }

  # ---------------------------------------------------------------- volumes (row level)

  dimension: spend { label: "Spend" type: number sql: ${TABLE}.cost ;; value_format_name: usd_0 }
  dimension: impressions { type: number sql: ${TABLE}.impr ;; value_format_name: decimal_0 }
  dimension: clicks { type: number sql: ${TABLE}.clicks ;; value_format_name: decimal_0 }
  dimension: conversions { label: "Conversions (selected type)" type: number sql: ${TABLE}.conv ;; value_format_name: decimal_0 }
  dimension: is_ranked {
    label: "Is Ranked"
    description: "At least the minimum impressions (manifest constant min_impressions) in the period."
    type: yesno
    sql: ${TABLE}.impr >= @{min_impressions} ;;
  }

  # ---------------------------------------------------------------- rates (row level)

  dimension: ctr { label: "CTR" type: number sql: ${TABLE}.clicks / NULLIF(${TABLE}.impr, 0) ;; value_format_name: percent_2 }
  dimension: cpm { label: "CPM" type: number sql: 1000 * ${TABLE}.cost / NULLIF(${TABLE}.impr, 0) ;; value_format_name: usd }
  dimension: vcr { label: "VCR" type: number sql: ${TABLE}.vc / NULLIF(${TABLE}.vden, 0) ;; value_format_name: percent_1 }
  dimension: cpa { label: "CPA" type: number sql: ${TABLE}.cost / NULLIF(${TABLE}.conv, 0) ;; value_format_name: usd }

  dimension: peer_ctr { label: "Peer CTR" group_label: "Peer group" type: number sql: ${TABLE}.peer_clicks / NULLIF(${TABLE}.peer_impr, 0) ;; value_format_name: percent_2 }
  dimension: peer_cpm { label: "Peer CPM" group_label: "Peer group" type: number sql: 1000 * ${TABLE}.peer_cost / NULLIF(${TABLE}.peer_impr, 0) ;; value_format_name: usd }
  dimension: peer_vcr { label: "Peer VCR" group_label: "Peer group" type: number sql: ${TABLE}.peer_vc / NULLIF(${TABLE}.peer_vden, 0) ;; value_format_name: percent_1 }
  dimension: peer_cpa { label: "Peer CPA" group_label: "Peer group" type: number sql: ${TABLE}.peer_cost / NULLIF(${TABLE}.peer_conv, 0) ;; value_format_name: usd }
  dimension: peer_creatives { label: "Peer Creatives (ranked)" group_label: "Peer group" type: number sql: ${TABLE}.peer_n ;; }
  dimension: peer_group {
    label: "Peer Group"
    group_label: "Peer group"
    type: string
    sql: ${TABLE}.client || ' · ' || ${TABLE}.publisher || ' · ' || ${TABLE}.creative_format ;;
  }

  # ---------------------------------------------------------------- indices (100 = peer average)

  dimension: ctr_index {
    label: "CTR Index"
    group_label: "Indices"
    description: "Creative CTR / peer-group CTR x 100. Ranked creatives only."
    type: number
    sql: CASE WHEN ${TABLE}.impr >= @{min_impressions} AND ${TABLE}.peer_clicks > 0
              THEN 100 * (${TABLE}.clicks / NULLIF(${TABLE}.impr, 0)) / (${TABLE}.peer_clicks / NULLIF(${TABLE}.peer_impr, 0)) END ;;
    value_format_name: decimal_0
    html: {% if value == blank %}<span style="color:#B9B4AE">—</span>{% elsif value >= 120 %}<span style="color:#1C8C5E;font-weight:700">{{ rendered_value }}</span>{% elsif value < 80 %}<span style="color:#D2452A;font-weight:700">{{ rendered_value }}</span>{% else %}{{ rendered_value }}{% endif %} ;;
  }
  dimension: vcr_index {
    label: "VCR Index"
    group_label: "Indices"
    description: "Creative VCR / peer-group VCR x 100. Video creatives only."
    type: number
    sql: CASE WHEN ${TABLE}.impr >= @{min_impressions} AND ${TABLE}.vden > 0 AND ${TABLE}.peer_vc > 0
              THEN 100 * (${TABLE}.vc / ${TABLE}.vden) / (${TABLE}.peer_vc / NULLIF(${TABLE}.peer_vden, 0)) END ;;
    value_format_name: decimal_0
    html: {% if value == blank %}<span style="color:#B9B4AE">—</span>{% elsif value >= 120 %}<span style="color:#1C8C5E;font-weight:700">{{ rendered_value }}</span>{% elsif value < 80 %}<span style="color:#D2452A;font-weight:700">{{ rendered_value }}</span>{% else %}{{ rendered_value }}{% endif %} ;;
  }
  dimension: cpm_index {
    label: "CPM Efficiency Index"
    group_label: "Indices"
    description: "Peer CPM / creative CPM x 100: above 100 = cheaper reach than peers."
    type: number
    sql: CASE WHEN ${TABLE}.impr >= @{min_impressions} AND ${TABLE}.cost > 0 AND ${TABLE}.peer_cost > 0
              THEN 100 * (${TABLE}.peer_cost / NULLIF(${TABLE}.peer_impr, 0)) / (${TABLE}.cost / ${TABLE}.impr) END ;;
    value_format_name: decimal_0
  }
  dimension: cpa_index {
    label: "CPA Efficiency Index"
    group_label: "Indices"
    description: "Peer CPA / creative CPA x 100: above 100 = cheaper conversions than peers. Selected (or primary) conversion type."
    type: number
    sql: CASE WHEN ${TABLE}.conv > 0 AND ${TABLE}.cost > 0 AND ${TABLE}.peer_conv > 0
              THEN 100 * (${TABLE}.peer_cost / ${TABLE}.peer_conv) / (${TABLE}.cost / ${TABLE}.conv) END ;;
    value_format_name: decimal_0
  }

  dimension: spend_share_of_peers {
    label: "Share of Peer Spend"
    group_label: "Indices"
    description: "This creative's share of its peer group's spend."
    type: number
    sql: ${TABLE}.cost / NULLIF(${TABLE}.peer_cost, 0) ;;
    value_format_name: percent_1
  }
  dimension: fair_share {
    label: "Fair Share of Peer Spend"
    group_label: "Indices"
    description: "1 / number of ranked creatives in the peer group."
    type: number
    sql: 1.0 / NULLIF(${TABLE}.peer_n, 0) ;;
    value_format_name: percent_1
  }
  dimension: spend_share_index {
    label: "Spend Share Index"
    group_label: "Indices"
    description: "Share of peer spend / fair share x 100: above 100 = funded above an even split."
    type: number
    sql: 100 * (${TABLE}.cost / NULLIF(${TABLE}.peer_cost, 0)) * ${TABLE}.peer_n ;;
    value_format_name: decimal_0
  }

  # ---------------------------------------------------------------- fatigue and signal

  dimension: launch_ctr {
    label: "CTR, First 7 Days Live"
    group_label: "Fatigue"
    type: number
    sql: ${TABLE}.l_clicks / NULLIF(${TABLE}.l_impr, 0) ;;
    value_format_name: percent_2
  }
  dimension: recent_ctr {
    label: "CTR, Last 7 Days of Period"
    group_label: "Fatigue"
    type: number
    sql: ${TABLE}.rec_clicks / NULLIF(${TABLE}.rec_impr, 0) ;;
    value_format_name: percent_2
  }
  dimension: ctr_vs_launch {
    label: "CTR vs First 7 Days"
    group_label: "Fatigue"
    description: "Recent CTR / launch CTR - 1. Fatigue at -30% or worse."
    type: number
    sql: CASE WHEN ${TABLE}.l_impr >= @{min_impressions} AND ${TABLE}.rec_impr >= @{min_impressions} AND ${TABLE}.l_clicks > 0
              THEN (${TABLE}.rec_clicks / ${TABLE}.rec_impr) / (${TABLE}.l_clicks / ${TABLE}.l_impr) - 1 END ;;
    value_format_name: percent_0
  }
  dimension: is_fatigued {
    label: "Is Fatigued"
    group_label: "Fatigue"
    type: yesno
    sql: ${ctr_vs_launch} <= -0.30 AND DATEDIFF(day, ${TABLE}.first_active, ${TABLE}.p_end) >= 14 ;;
  }

  dimension: signal {
    label: "Signal"
    description: "Learning: under the impression minimum · Fatigue: CTR 30%+ below its first 7 days · Scale: CTR index >= 120 and spend share below fair share · Watch: CTR index < 80 · Hold: the rest."
    type: string
    sql: CASE
           WHEN ${TABLE}.impr < @{min_impressions} THEN 'Learning'
           WHEN ${is_fatigued} THEN 'Fatigue'
           WHEN ${ctr_index} >= 120 AND ${TABLE}.cost / NULLIF(${TABLE}.peer_cost, 0) < 1.0 / NULLIF(${TABLE}.peer_n, 0) THEN 'Scale'
           WHEN ${ctr_index} < 80 THEN 'Watch'
           ELSE 'Hold'
         END ;;
    html:
      {% assign bg = '#ECEBE8' %}{% assign fg = '#5E5A56' %}
      {% if value == 'Scale' %}{% assign bg = '#DDF2E7' %}{% assign fg = '#1C8C5E' %}
      {% elsif value == 'Fatigue' %}{% assign bg = '#FBE3DC' %}{% assign fg = '#D2452A' %}
      {% elsif value == 'Watch' %}{% assign bg = '#FCEFD9' %}{% assign fg = '#A86B12' %}
      {% elsif value == 'Learning' %}{% assign bg = '#F2F1EF' %}{% assign fg = '#9A948D' %}{% endif %}
      <span style="background:{{ bg }};color:{{ fg }};font-weight:700;border-radius:999px;padding:2px 10px;font-size:12px">{{ value }}</span> ;;
  }
  dimension: signal_sort {
    hidden: yes
    type: number
    sql: CASE ${signal} WHEN 'Scale' THEN 1 WHEN 'Fatigue' THEN 2 WHEN 'Watch' THEN 3 WHEN 'Hold' THEN 4 ELSE 5 END ;;
  }

  dimension: budget_quadrant {
    label: "Budget Quadrant"
    description: "Under-funded winner: index >= 100, below fair share · Workhorse: index >= 100, at or above fair share · Budget leak: index < 100, at or above fair share · Low-cost test: index < 100, below fair share."
    type: string
    sql: CASE
           WHEN ${ctr_index} IS NULL THEN NULL
           WHEN ${ctr_index} >= 100 AND ${TABLE}.cost / NULLIF(${TABLE}.peer_cost, 0) <  1.0 / NULLIF(${TABLE}.peer_n, 0) THEN 'Under-funded winner'
           WHEN ${ctr_index} >= 100 THEN 'Workhorse'
           WHEN ${TABLE}.cost / NULLIF(${TABLE}.peer_cost, 0) >= 1.0 / NULLIF(${TABLE}.peer_n, 0) THEN 'Budget leak'
           ELSE 'Low-cost test'
         END ;;
  }

  # ---------------------------------------------------------------- measures

  measure: creatives { label: "Creatives" type: count value_format_name: decimal_0 }
  measure: ranked_creatives {
    label: "Ranked Creatives"
    type: count
    filters: [is_ranked: "yes"]
  }
  measure: total_spend { label: "Spend" type: sum sql: ${TABLE}.cost ;; value_format_name: usd_0 }
  measure: total_impressions { label: "Impressions" type: sum sql: ${TABLE}.impr ;; value_format_name: decimal_0 }
  measure: total_clicks { label: "Clicks" type: sum sql: ${TABLE}.clicks ;; value_format_name: decimal_0 }
  measure: total_conversions { label: "Conversions" type: sum sql: ${TABLE}.conv ;; value_format_name: decimal_0 }
  measure: avg_ctr_index {
    label: "CTR Index (spend-weighted)"
    type: number
    sql: SUM(${ctr_index} * ${TABLE}.cost) / NULLIF(SUM(CASE WHEN ${ctr_index} IS NOT NULL THEN ${TABLE}.cost END), 0) ;;
    value_format_name: decimal_0
  }
  measure: avg_ctr_index_point {
    label: "CTR Index"
    description: "For one creative per row (scatter): its CTR index."
    type: max
    sql: ${ctr_index} ;;
    value_format_name: decimal_0
  }
  measure: avg_spend_share_point {
    label: "Share of Peer Spend"
    description: "For one creative per row (scatter): its share of peer-group spend."
    type: max
    sql: ${spend_share_of_peers} ;;
    value_format_name: percent_1
  }
  measure: avg_spend_share_index_point {
    label: "Spend Share Index"
    description: "For one creative per row (scatter): share of peer spend / fair share x 100."
    type: max
    sql: ${spend_share_index} ;;
    value_format_name: decimal_0
  }
  measure: fatigued_creatives { label: "Fatigued Creatives" type: count filters: [signal: "Fatigue"] }
  measure: scale_creatives { label: "Creatives to Scale" type: count filters: [signal: "Scale"] }
  measure: watch_creatives { label: "Creatives to Watch" type: count filters: [signal: "Watch"] }
  measure: new_creatives { label: "Creatives Launched in Period" type: count filters: [is_new_in_period: "yes"] }
  measure: spend_on_watch {
    label: "Spend on Watch + Fatigue"
    description: "Spend on creatives whose signal is Watch or Fatigue: the budget to review first."
    type: sum
    sql: CASE WHEN ${signal} IN ('Watch', 'Fatigue') THEN ${TABLE}.cost ELSE 0 END ;;
    value_format_name: usd_0
  }
}
