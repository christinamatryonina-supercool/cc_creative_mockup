# ============================================================================
#  Format Benchmarks: which formats win on which publisher, across clients.
#
#  Grain: one row per creative x month (client, publisher, format).
#  Baseline: the same client x publisher x month, all formats together.
#
#  Why not the creative's own format peer group (the wireframe's first idea)?
#  An index against client x publisher x FORMAT x month averages to 100 inside
#  every format by construction, so a format heatmap would read ~100 everywhere.
#  Against the client x publisher x month baseline, a format scoring 130 really
#  earns 30% more clicks than that client's average on that publisher.
#
#  Index = actual / expected x 100, where expected applies the baseline rate to
#  this row's volume. Across clients that is an impression-weighted average,
#  so big and small clients both count and no raw numbers are shared.
#
#  Cells show only with >= @bench_min_clients clients and >= @bench_min_creatives
#  creatives (manifest constants): no client can be read off a benchmark.
# ============================================================================

view: format_benchmarks {
  derived_table: {
    sql:
      WITH w AS (
        SELECT COALESCE(CAST({% date_start date_filter %} AS DATE), DATEADD(day, -89, CURRENT_DATE())) AS p_start,
               COALESCE(CAST({% date_end date_filter %} AS DATE), DATEADD(day, 1, CURRENT_DATE()))    AS p_end
      ),
      cm AS (
        SELECT t."Client"                                AS client,
               t."Publisher"                             AS publisher,
               t."Media_Channel"                         AS media_channel,
               COALESCE(t."Creative_Format", 'Unknown')  AS creative_format,
               DATE_TRUNC('month', t."Date")             AS month,
               t."Ad_Key"                                AS ad_key,
               SUM(CASE WHEN COALESCE(t."Currency_Status", 'NOT DESCRIBED') IN (@{usd_statuses}) THEN COALESCE(t."Cost", 0) ELSE 0 END) AS cost,
               SUM(COALESCE(t."Impressions", 0))         AS impr,
               SUM(COALESCE(t."Clicks", 0))              AS clicks,
               SUM(COALESCE(t."Video_Completions", 0))   AS vc,
               SUM(CASE WHEN COALESCE(t."Video_Completions", 0) > 0
                        THEN CASE WHEN COALESCE(t."Video_Starts", 0) > 0 THEN t."Video_Starts" ELSE COALESCE(t."Impressions", 0) END
                        ELSE 0 END)                      AS vden
        FROM @{creative_table} t CROSS JOIN w
        WHERE t."Date" >= w.p_start AND t."Date" < w.p_end
          AND t."Ad_Key" IS NOT NULL
          AND {% condition client_filter %} t."Client" {% endcondition %}
          AND {% condition channel_filter %} t."Media_Channel" {% endcondition %}
        GROUP BY 1, 2, 3, 4, 5, 6
        HAVING SUM(COALESCE(t."Impressions", 0)) > 0
      )
      SELECT cm.*,
             SUM(clicks) OVER (PARTITION BY client, publisher, month) / NULLIF(SUM(impr) OVER (PARTITION BY client, publisher, month), 0) AS base_ctr,
             SUM(cost)   OVER (PARTITION BY client, publisher, month) / NULLIF(SUM(impr) OVER (PARTITION BY client, publisher, month), 0) AS base_cpi,
             SUM(vc)     OVER (PARTITION BY client, publisher, month) / NULLIF(SUM(vden) OVER (PARTITION BY client, publisher, month), 0) AS base_vcr
      FROM cm ;;
  }

  # ---------------------------------------------------------------- filters

  filter: date_filter {
    label: "Date Range"
    description: "Months overlapping this range are compared. Default: last 90 days."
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
  filter: channel_filter {
    label: "Media Channel"
    type: string
    suggest_explore: creative_performance
    suggest_dimension: cross_client_creative_mockup_looker_dtable.media_channel
  }

  # ---------------------------------------------------------------- dimensions

  dimension: pk {
    primary_key: yes
    hidden: yes
    sql: ${TABLE}.ad_key || '|' || TO_VARCHAR(${TABLE}.month) || '|' || ${TABLE}.client || '|' || ${TABLE}.publisher || '|' || ${TABLE}.creative_format ;;
  }
  dimension: client { type: string sql: ${TABLE}.client ;; }
  dimension: publisher { type: string sql: ${TABLE}.publisher ;; }
  dimension: media_channel { type: string sql: ${TABLE}.media_channel ;; }
  dimension: creative_format { label: "Format" type: string sql: ${TABLE}.creative_format ;; }
  dimension: is_known_format {
    label: "Known Format"
    description: "No for Unknown / Other / Performance Max (mixed): they cannot be benchmarked as a format."
    type: yesno
    sql: ${TABLE}.creative_format NOT IN ('Unknown', 'Other', 'Performance Max (mixed)') ;;
  }
  dimension_group: month {
    type: time
    timeframes: [month, quarter, year]
    datatype: date
    convert_tz: no
    sql: ${TABLE}.month ;;
  }

  # ---------------------------------------------------------------- volumes

  measure: clients {
    label: "Clients"
    type: count_distinct
    sql: ${TABLE}.client ;;
  }
  measure: creatives {
    label: "Creatives"
    type: count_distinct
    sql: ${TABLE}.ad_key ;;
  }
  measure: total_spend { label: "Spend" type: sum sql: ${TABLE}.cost ;; value_format_name: usd_0 }
  measure: total_impressions { label: "Impressions" type: sum sql: ${TABLE}.impr ;; value_format_name: decimal_0 }
  measure: meets_threshold {
    label: "Meets Privacy Threshold"
    description: "Enough clients and creatives to show a benchmark."
    type: yesno
    sql: COUNT(DISTINCT ${TABLE}.client) >= @{bench_min_clients} AND COUNT(DISTINCT ${TABLE}.ad_key) >= @{bench_min_creatives} ;;
  }

  # ---------------------------------------------------------------- indices (actual / expected x 100)

  measure: ctr_index {
    label: "CTR Index"
    description: "Clicks / clicks expected at the client x publisher x month CTR, x 100. Hidden below the privacy threshold."
    type: number
    sql: CASE WHEN COUNT(DISTINCT ${TABLE}.client) >= @{bench_min_clients} AND COUNT(DISTINCT ${TABLE}.ad_key) >= @{bench_min_creatives}
              THEN 100 * SUM(${TABLE}.clicks) / NULLIF(SUM(${TABLE}.impr * ${TABLE}.base_ctr), 0) END ;;
    value_format_name: decimal_0
    html: {% if value == blank %}<span style="color:#B9B4AE">n &lt; @{bench_min_clients}</span>{% else %}<b>{{ rendered_value }}</b> <span style="color:#77726C;font-size:11px">· {{ clients._value }} clients</span>{% endif %} ;;
  }
  measure: vcr_index {
    label: "VCR Index"
    description: "Video completions / completions expected at the client x publisher x month VCR, x 100."
    type: number
    sql: CASE WHEN COUNT(DISTINCT ${TABLE}.client) >= @{bench_min_clients} AND COUNT(DISTINCT ${TABLE}.ad_key) >= @{bench_min_creatives}
              THEN 100 * SUM(${TABLE}.vc) / NULLIF(SUM(${TABLE}.vden * ${TABLE}.base_vcr), 0) END ;;
    value_format_name: decimal_0
  }
  measure: cpm_efficiency {
    label: "CPM Efficiency"
    description: "Cost expected at the client x publisher x month CPM / actual cost, x 100: above 100 = cheaper reach."
    type: number
    sql: CASE WHEN COUNT(DISTINCT ${TABLE}.client) >= @{bench_min_clients} AND COUNT(DISTINCT ${TABLE}.ad_key) >= @{bench_min_creatives}
              THEN 100 * SUM(${TABLE}.impr * ${TABLE}.base_cpi) / NULLIF(SUM(${TABLE}.cost), 0) END ;;
    value_format_name: decimal_0
  }
  measure: ctr_index_raw {
    hidden: yes
    type: number
    sql: 100 * SUM(${TABLE}.clicks) / NULLIF(SUM(${TABLE}.impr * ${TABLE}.base_ctr), 0) ;;
    value_format_name: decimal_0
  }
}
