# ============================================================================
#  Creative Fatigue Index (CFI)
#  Independent data flow: reads the source tables, writes nothing back, and is
#  joined to the rest only in the reporting layer on
#  as_of_date, publisher, geo_value, campaign_id, Ad Key (Publisher|Account_ID|Ad_ID).
#  Config (weights, saturations, thresholds, floors, publishers, frequency mode):
#  manifest.lkml, section "Creative Fatigue Index".
#
#  One row per client x publisher x geo_value x campaign x ad, as of one date:
#    L7D      = as_of_date - 6 .. as_of_date
#    baseline = as_of_date - 34 .. as_of_date - 7 (28 days)
#  Geo level (parameter): Country / US state (geo table: no LinkedIn, Reddit) or
#  All geos (main table: every publisher).
#
#  Today this is an ephemeral derived table (the connection has no PDT schema).
#  To move it to Snowflake as cfi_daily, run the same SQL per as_of_date into a
#  table with these columns and point sql_table_name at it: no field changes.
# ============================================================================

view: cfi {
  label: "Creative Fatigue"

  derived_table: {
    sql:
      WITH src AS (
        {% if cfi.geo_level._parameter_value == 'all' %}
        SELECT "Date" AS d, "Client" AS client, "Publisher" AS publisher, "Account_ID" AS account_id,
               "Campaign_ID" AS campaign_id, "Campaign" AS campaign,
               COALESCE(NULLIF("Ad_ID", ''), 'adgroup:' || NULLIF("AdGroup_ID", ''), 'campaign:' || NULLIF("Campaign_ID", '')) AS ad_id,
               "Ad_Name" AS ad_name,
               'All geos' AS geo_value,
               "Cost" AS cost, "Impressions" AS impr, "Clicks" AS clicks, "Total_Conversions" AS conv,
               "Conversion_Type" AS conv_type, "Currency_Status" AS currency_status
        FROM @{creative_table}
        {% else %}
        SELECT "Date" AS d, "Client" AS client, "Publisher" AS publisher, "Account_ID" AS account_id,
               "Campaign_ID" AS campaign_id, "Campaign" AS campaign,
               -- Some platforms report geo per ad group or campaign, not per ad: score those at that grain.
               COALESCE(NULLIF("Ad_ID", ''), 'adgroup:' || NULLIF("AdGroup_ID", ''), 'campaign:' || NULLIF("Campaign_ID", '')) AS ad_id,
               COALESCE(NULLIF("Ad_Name", ''), 'All ads · ' || NULLIF("AdGroup", ''), 'All ads · ' || "Campaign") AS ad_name,
               {% if cfi.geo_level._parameter_value == 'state' %}
               COALESCE(NULLIF(TRIM("State"), '') || ', US', @{country_name})
               {% else %}
               @{country_name}
               {% endif %} AS geo_value,
               "Cost" AS cost, "Impressions" AS impr, "Clicks" AS clicks, "Total_Conversions" AS conv,
               "Conversion_Type" AS conv_type, "Currency_Status" AS currency_status
        FROM @{geo_table}
        {% endif %}
      ),
      anchor AS (
        SELECT COALESCE(CAST({% date_start cfi.as_of_filter %} AS DATE),
                        (SELECT MAX(d) FROM src WHERE COALESCE(impr, 0) > 0)) AS a
      ),
      rows_ AS (
        SELECT s.*, an.a AS as_of_date,
               CASE WHEN s.d >= DATEADD(day, -6, an.a) THEN 'L7' ELSE 'B' END AS win,
               CASE WHEN COALESCE(s.currency_status, 'NOT DESCRIBED') IN (@{usd_statuses}) THEN COALESCE(s.cost, 0) ELSE 0 END AS spend,
               CASE WHEN (s.client || '|' || s.publisher || '|' || s.conv_type) IN (@{primary_conversions}) THEN COALESCE(s.conv, 0) ELSE 0 END AS kpi_conv
        FROM src s CROSS JOIN anchor an
        WHERE s.d BETWEEN DATEADD(day, -34, an.a) AND an.a
          AND s.publisher IN (@{cfi_publishers})
          AND s.ad_id IS NOT NULL
      ),
      ad AS (
        SELECT client, publisher, account_id, campaign_id, ad_id, geo_value,
               MAX(as_of_date) AS as_of_date,
               MAX_BY(campaign, CASE WHEN campaign IS NOT NULL THEN d END) AS campaign,
               MAX_BY(ad_name, CASE WHEN ad_name IS NOT NULL THEN d END) AS ad_name,
               SUM(IFF(win = 'L7', spend, 0)) AS spend_l7,
               SUM(IFF(win = 'B',  spend, 0)) AS spend_b,
               SUM(IFF(win = 'L7', COALESCE(impr, 0), 0)) AS impr_l7,
               SUM(IFF(win = 'B',  COALESCE(impr, 0), 0)) AS impr_b,
               SUM(IFF(win = 'L7', COALESCE(clicks, 0), 0)) AS clicks_l7,
               SUM(IFF(win = 'B',  COALESCE(clicks, 0), 0)) AS clicks_b,
               SUM(IFF(win = 'L7', kpi_conv, 0)) AS conv_l7,
               SUM(IFF(win = 'B',  kpi_conv, 0)) AS conv_b,
               COUNT(DISTINCT IFF(win = 'L7' AND COALESCE(impr, 0) > 0, d, NULL)) AS days_l7,
               COUNT(DISTINCT IFF(win = 'B'  AND COALESCE(impr, 0) > 0, d, NULL)) AS days_b
        FROM rows_
        GROUP BY 1, 2, 3, 4, 5, 6
      ),
      camp AS (
        SELECT client, publisher, campaign_id, geo_value,
               SUM(impr_l7) AS camp_impr_l7, SUM(impr_b) AS camp_impr_b
        FROM ad GROUP BY 1, 2, 3, 4
      ),
      comp AS (
        SELECT ad.*,
               (ad.impr_l7 / 7.0) / NULLIF(ad.impr_b / 28.0, 0) - 1          AS impr_growth,
               (c.camp_impr_l7 / 7.0) / NULLIF(c.camp_impr_b / 28.0, 0) - 1  AS camp_growth,
               (ad.spend_l7 >= @{cfi_min_spend_l7} AND ad.spend_b >= @{cfi_min_spend_b}
                AND ad.impr_l7 >= @{cfi_min_impr_l7} AND ad.impr_b >= @{cfi_min_impr_b}
                AND ad.days_l7 >= @{cfi_min_days_l7} AND ad.days_b >= @{cfi_min_days_b}) AS enough_volume,
               ('@{cfi_freq_mode}' = 'proxy' AND ad.publisher IN (@{cfi_freq_publishers})) AS freq_applicable
        FROM ad
        LEFT JOIN camp c
          ON c.client = ad.client AND c.publisher = ad.publisher
         AND c.campaign_id IS NOT DISTINCT FROM ad.campaign_id AND c.geo_value = ad.geo_value
      ),
      pct AS (
        SELECT comp.*,
               CASE WHEN freq_applicable AND impr_growth IS NOT NULL
                    THEN GREATEST(0, impr_growth) * IFF(COALESCE(camp_growth, 0) <= 0.10, 1.0, 0.5) END AS freq_pct,
               CASE WHEN clicks_l7 >= @{cfi_min_clicks_l7} AND clicks_b >= @{cfi_min_clicks_b} AND impr_l7 > 0 AND impr_b > 0
                    THEN GREATEST(0, 1 - (clicks_l7 / impr_l7) / NULLIF(clicks_b / impr_b, 0)) END AS ctr_pct,
               CASE WHEN impr_l7 > 0 AND impr_b > 0 AND spend_b > 0
                    THEN GREATEST(0, (spend_l7 / impr_l7) / (spend_b / impr_b) - 1) END AS cpm_pct,
               CASE WHEN conv_l7 >= @{cfi_min_conv_l7} AND conv_b >= @{cfi_min_conv_b}
                    THEN GREATEST(0, (spend_l7 / conv_l7) / NULLIF(spend_b / conv_b, 0) - 1) END AS cpa_pct
        FROM comp
      ),
      sc AS (
        SELECT pct.*,
               LEAST(100, 100 * freq_pct / @{cfi_sat_freq}) AS s_freq,
               LEAST(100, 100 * ctr_pct  / @{cfi_sat_ctr})  AS s_ctr,
               LEAST(100, 100 * cpm_pct  / @{cfi_sat_cpm})  AS s_cpm,
               LEAST(100, 100 * cpa_pct  / @{cfi_sat_cpa})  AS s_cpa
        FROM pct
      )
      SELECT sc.*,
             sc.publisher || '|' || sc.account_id || '|' || sc.ad_id AS ad_key,
             CASE WHEN enough_volume THEN
               ( COALESCE(@{cfi_w_freq} * s_freq, 0) + COALESCE(@{cfi_w_ctr} * s_ctr, 0)
               + COALESCE(@{cfi_w_cpm} * s_cpm, 0) + COALESCE(@{cfi_w_cpa} * s_cpa, 0) )
               / NULLIF( IFF(s_freq IS NULL, 0, @{cfi_w_freq}) + IFF(s_ctr IS NULL, 0, @{cfi_w_ctr})
                       + IFF(s_cpm IS NULL, 0, @{cfi_w_cpm}) + IFF(s_cpa IS NULL, 0, @{cfi_w_cpa}), 0)
             END AS cfi_score,
             enough_volume AND ( s_ctr IS NULL OR s_cpm IS NULL OR s_cpa IS NULL
                                 OR (freq_applicable AND s_freq IS NULL) ) AS cfi_partial,
             CASE WHEN freq_applicable THEN 'proxy' ELSE 'not applicable' END AS freq_source,
             CASE WHEN sc.ad_id LIKE 'adgroup:%' THEN 'Ad group' WHEN sc.ad_id LIKE 'campaign:%' THEN 'Campaign' ELSE 'Ad' END AS grain
      FROM sc ;;
  }

  # ---------------------------------------------------------------- controls
  parameter: geo_level {
    label: "CFI Geo Level"
    description: "Country or US state: geo table (no LinkedIn, Reddit). All geos: main table, every publisher."
    type: unquoted
    default_value: "country"
    allowed_value: { label: "Country" value: "country" }
    allowed_value: { label: "US state (else country)" value: "state" }
    allowed_value: { label: "All geos (every publisher)" value: "all" }
  }

  filter: as_of_filter {
    label: "CFI As-of Date"
    description: "Score as of this date (L7D ends on it). Empty = latest date with delivery."
    type: date
  }

  # ---------------------------------------------------------------- keys
  dimension: row_key {
    primary_key: yes
    hidden: yes
    sql: ${TABLE}.client || '|' || ${TABLE}.publisher || '|' || COALESCE(${TABLE}.campaign_id, '') || '|' || ${TABLE}.ad_id || '|' || ${TABLE}.geo_value ;;
  }
  dimension: ad_key { label: "Ad Key" sql: ${TABLE}.ad_key ;; }
  dimension_group: as_of {
    label: "As-of"
    type: time
    timeframes: [date]
    datatype: date
    convert_tz: no
    sql: ${TABLE}.as_of_date ;;
  }
  dimension: client { sql: ${TABLE}.client ;; }
  dimension: publisher { label: "Platform" sql: ${TABLE}.publisher ;; }
  dimension: geo_value { label: "Geo" sql: ${TABLE}.geo_value ;; }
  dimension: campaign_id { label: "Campaign ID" sql: ${TABLE}.campaign_id ;; }
  dimension: campaign { sql: ${TABLE}.campaign ;; }
  dimension: ad_id { label: "Ad ID" sql: ${TABLE}.ad_id ;; }
  dimension: ad_name { label: "Creative / Ad" sql: ${TABLE}.ad_name ;; }

  # ---------------------------------------------------------------- score
  dimension: cfi_score {
    label: "CFI"
    description: "0-100, higher = more fatigued. NULL = insufficient data. * = partial (a component was missing; its weight was spread over the others)."
    type: number
    sql: ${TABLE}.cfi_score ;;
    value_format_name: decimal_0
    html: {% if value == null %}<span style="color:#77726C">Insufficient data</span>{% else %}{{ rendered_value }}{% if cfi.cfi_partial._value == 'Yes' %}*{% endif %}{% endif %} ;;
  }
  dimension: cfi_partial { label: "CFI Partial" type: yesno sql: ${TABLE}.cfi_partial ;; }
  dimension: has_score { label: "Has CFI" type: yesno sql: ${TABLE}.cfi_score IS NOT NULL ;; }

  dimension: fatigue_level {
    label: "Fatigue Level"
    sql: CASE WHEN ${TABLE}.cfi_score IS NULL THEN 'Insufficient data'
              WHEN ${TABLE}.cfi_score >= @{cfi_high} THEN 'High'
              WHEN ${TABLE}.cfi_score >= @{cfi_medium} THEN 'Medium'
              ELSE 'Low' END ;;
    order_by_field: level_rank
    html: {% if value == 'High' %}<span style="background:#FBE3DD;color:#B23A22;font-weight:700;border-radius:10px;padding:1px 8px">High</span>{% elsif value == 'Medium' %}<span style="background:#FCEFD6;color:#9A6512;font-weight:700;border-radius:10px;padding:1px 8px">Medium</span>{% elsif value == 'Low' %}<span style="background:#DDF1E7;color:#1C6E4A;font-weight:700;border-radius:10px;padding:1px 8px">Low</span>{% else %}<span style="color:#77726C">{{ value }}</span>{% endif %} ;;
  }
  dimension: level_rank {
    hidden: yes
    type: number
    sql: CASE WHEN ${TABLE}.cfi_score IS NULL THEN 0 WHEN ${TABLE}.cfi_score >= @{cfi_high} THEN 3 WHEN ${TABLE}.cfi_score >= @{cfi_medium} THEN 2 ELSE 1 END ;;
  }
  dimension: recommended_action {
    label: "Recommended Action"
    sql: CASE WHEN ${TABLE}.cfi_score IS NULL THEN 'Insufficient data'
              WHEN ${TABLE}.cfi_score >= @{cfi_high} THEN 'Refresh required next sprint'
              WHEN ${TABLE}.cfi_score >= @{cfi_medium} THEN 'Add to next creative brief'
              ELSE 'No refresh needed' END ;;
  }
  dimension: main_driver {
    label: "Main Driver"
    description: "The component adding the most weighted points to the CFI."
    sql: CASE WHEN ${TABLE}.cfi_score IS NULL THEN NULL
              WHEN GREATEST(COALESCE(@{cfi_w_freq} * ${TABLE}.s_freq, 0), COALESCE(@{cfi_w_ctr} * ${TABLE}.s_ctr, 0),
                            COALESCE(@{cfi_w_cpm} * ${TABLE}.s_cpm, 0), COALESCE(@{cfi_w_cpa} * ${TABLE}.s_cpa, 0)) = 0 THEN 'None'
              WHEN COALESCE(@{cfi_w_ctr} * ${TABLE}.s_ctr, 0) >= GREATEST(COALESCE(@{cfi_w_freq} * ${TABLE}.s_freq, 0), COALESCE(@{cfi_w_cpm} * ${TABLE}.s_cpm, 0), COALESCE(@{cfi_w_cpa} * ${TABLE}.s_cpa, 0)) THEN 'CTR decline'
              WHEN COALESCE(@{cfi_w_freq} * ${TABLE}.s_freq, 0) >= GREATEST(COALESCE(@{cfi_w_cpm} * ${TABLE}.s_cpm, 0), COALESCE(@{cfi_w_cpa} * ${TABLE}.s_cpa, 0)) THEN 'Frequency (proxy)'
              WHEN COALESCE(@{cfi_w_cpm} * ${TABLE}.s_cpm, 0) >= COALESCE(@{cfi_w_cpa} * ${TABLE}.s_cpa, 0) THEN 'CPM increase'
              ELSE 'CPA increase' END ;;
  }
  dimension: freq_source { label: "Frequency Source" group_label: "Components" sql: ${TABLE}.freq_source ;; }
  dimension: grain {
    label: "Scored At"
    description: "Ad when the source reports geo per ad. Ad group / Campaign when the platform's geo report has no ad (all ads in it scored together)."
    sql: ${TABLE}.grain ;;
  }

  # ---------------------------------------------------------------- components (0-100 and raw %)
  dimension: s_freq { label: "Frequency score" group_label: "Components" type: number sql: ${TABLE}.s_freq ;; value_format_name: decimal_0 }
  dimension: s_ctr  { label: "CTR decline score" group_label: "Components" type: number sql: ${TABLE}.s_ctr ;; value_format_name: decimal_0 }
  dimension: s_cpm  { label: "CPM increase score" group_label: "Components" type: number sql: ${TABLE}.s_cpm ;; value_format_name: decimal_0 }
  dimension: s_cpa  { label: "CPA increase score" group_label: "Components" type: number sql: ${TABLE}.s_cpa ;; value_format_name: decimal_0 }
  dimension: freq_pct { label: "Impressions/day growth (freq. proxy)" group_label: "Components" type: number sql: ${TABLE}.freq_pct ;; value_format_name: percent_0 }
  dimension: ctr_pct  { label: "CTR decline %" group_label: "Components" type: number sql: ${TABLE}.ctr_pct ;; value_format_name: percent_0 }
  dimension: cpm_pct  { label: "CPM increase %" group_label: "Components" type: number sql: ${TABLE}.cpm_pct ;; value_format_name: percent_0 }
  dimension: cpa_pct  { label: "CPA increase %" group_label: "Components" type: number sql: ${TABLE}.cpa_pct ;; value_format_name: percent_0 }

  # ---------------------------------------------------------------- volumes
  dimension: spend_l7_value { label: "Spend L7D (row)" group_label: "Volumes" type: number sql: ${TABLE}.spend_l7 ;; value_format_name: usd_0 }
  dimension: impr_l7 { label: "Impressions L7D" group_label: "Volumes" type: number sql: ${TABLE}.impr_l7 ;; value_format_name: decimal_0 }
  dimension: impr_b  { label: "Impressions baseline" group_label: "Volumes" type: number sql: ${TABLE}.impr_b ;; value_format_name: decimal_0 }
  dimension: days_l7 { label: "Active days L7D" group_label: "Volumes" type: number sql: ${TABLE}.days_l7 ;; }
  dimension: ctr_l7 { label: "CTR L7D" group_label: "Volumes" type: number sql: ${TABLE}.clicks_l7 / NULLIF(${TABLE}.impr_l7, 0) ;; value_format_name: percent_2 }
  dimension: ctr_b  { label: "CTR baseline" group_label: "Volumes" type: number sql: ${TABLE}.clicks_b / NULLIF(${TABLE}.impr_b, 0) ;; value_format_name: percent_2 }

  # ---------------------------------------------------------------- measures
  measure: spend_l7 {
    label: "Spend L7D"
    type: sum
    sql: ${TABLE}.spend_l7 ;;
    value_format_name: usd_0
  }
  measure: cfi_weighted {
    label: "CFI (spend-weighted)"
    description: "Spend-weighted average CFI of scored rows (weight = Spend L7D). Rows without a score are left out."
    type: number
    sql: SUM(IFF(${TABLE}.cfi_score IS NOT NULL, ${TABLE}.cfi_score * ${TABLE}.spend_l7, 0))
         / NULLIF(SUM(IFF(${TABLE}.cfi_score IS NOT NULL, ${TABLE}.spend_l7, 0)), 0) ;;
    value_format_name: decimal_0
    html: {% if value == null %}<span style="color:#77726C">—</span>{% else %}{% if value >= @{cfi_high} %}<span style="color:#B23A22;font-weight:800">{% elsif value >= @{cfi_medium} %}<span style="color:#9A6512;font-weight:800">{% else %}<span style="color:#1C6E4A;font-weight:800">{% endif %}{{ rendered_value }}{% if cfi.any_partial._value > 0 %}*{% endif %}</span>{% endif %} ;;
  }
  measure: any_partial {
    hidden: yes
    type: number
    sql: MAX(IFF(${TABLE}.cfi_partial, 1, 0)) ;;
  }
  measure: scored_creatives { label: "Creatives scored" type: count_distinct sql: IFF(${TABLE}.cfi_score IS NOT NULL, ${row_key}, NULL) ;; }
  measure: high_creatives { label: "High fatigue" type: count_distinct sql: IFF(${TABLE}.cfi_score >= @{cfi_high}, ${row_key}, NULL) ;; }
  measure: medium_creatives { label: "Medium fatigue" type: count_distinct sql: IFF(${TABLE}.cfi_score >= @{cfi_medium} AND ${TABLE}.cfi_score < @{cfi_high}, ${row_key}, NULL) ;; }
  measure: insufficient_creatives { label: "Insufficient data" type: count_distinct sql: IFF(${TABLE}.cfi_score IS NULL, ${row_key}, NULL) ;; }
  measure: spend_l7_high {
    label: "Spend L7D on High fatigue"
    type: sum
    sql: IFF(${TABLE}.cfi_score >= @{cfi_high}, ${TABLE}.spend_l7, 0) ;;
    value_format_name: usd_0
  }
  measure: share_spend_high {
    label: "Share of L7D spend on High fatigue"
    type: number
    sql: ${spend_l7_high} / NULLIF(SUM(IFF(${TABLE}.cfi_score IS NOT NULL, ${TABLE}.spend_l7, 0)), 0) ;;
    value_format_name: percent_0
  }
  measure: share_partial {
    label: "Share of scores partial"
    type: number
    sql: SUM(IFF(${TABLE}.cfi_partial, 1, 0)) / NULLIF(SUM(IFF(${TABLE}.cfi_score IS NOT NULL, 1, 0)), 0) ;;
    value_format_name: percent_0
  }
  measure: avg_s_freq { label: "Avg Frequency score" group_label: "Components" type: average sql: ${TABLE}.s_freq ;; value_format_name: decimal_0 }
  measure: avg_s_ctr  { label: "Avg CTR decline score" group_label: "Components" type: average sql: ${TABLE}.s_ctr ;; value_format_name: decimal_0 }
  measure: avg_s_cpm  { label: "Avg CPM increase score" group_label: "Components" type: average sql: ${TABLE}.s_cpm ;; value_format_name: decimal_0 }
  measure: avg_s_cpa  { label: "Avg CPA increase score" group_label: "Components" type: average sql: ${TABLE}.s_cpa ;; value_format_name: decimal_0 }
}
