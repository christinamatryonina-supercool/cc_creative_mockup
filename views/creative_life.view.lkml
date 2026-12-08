# One row per creative: when it went live, and its spend in the selected period.
# Joined into the Creative History explore for the fatigue curve (x = days since
# first impression) and for cost per conversion type (spend sits on delivery rows,
# conversions on conversion rows, so the table needs the creative's spend apart).
# Ephemeral: snowflake-dwh has no PDT scratch schema.

view: creative_life {
  derived_table: {
    sql:
      SELECT t."Ad_Key" AS ad_key,
             MIN(CASE WHEN COALESCE(t."Impressions", 0) > 0 THEN t."Date" END) AS first_active,
             MAX(CASE WHEN COALESCE(t."Impressions", 0) > 0 THEN t."Date" END) AS last_active,
             SUM(CASE WHEN COALESCE(t."Currency_Status", 'NOT DESCRIBED') IN (@{usd_statuses})
                       AND t."Date" >= COALESCE(CAST({% date_start cross_client_creative_mockup_looker_dtable.date_filter %} AS DATE), DATEADD(day, -29, CURRENT_DATE()))
                       AND t."Date" <  COALESCE(CAST({% date_end cross_client_creative_mockup_looker_dtable.date_filter %} AS DATE), DATEADD(day, 1, CURRENT_DATE()))
                      THEN COALESCE(t."Cost", 0) ELSE 0 END) AS period_spend,
             SUM(CASE WHEN COALESCE(t."Currency_Status", 'NOT DESCRIBED') IN (@{usd_statuses}) THEN COALESCE(t."Cost", 0) ELSE 0 END) AS lifetime_spend
      FROM @{creative_table} t
      WHERE {% condition cross_client_creative_mockup_looker_dtable.ad_key %} t."Ad_Key" {% endcondition %}
      GROUP BY 1 ;;
  }

  dimension: ad_key {
    primary_key: yes
    hidden: yes
    sql: ${TABLE}.ad_key ;;
  }

  dimension: first_active {
    label: "First Active"
    type: date
    datatype: date
    convert_tz: no
    sql: ${TABLE}.first_active ;;
  }

  dimension: last_active {
    label: "Last Active"
    type: date
    datatype: date
    convert_tz: no
    sql: ${TABLE}.last_active ;;
  }

  dimension: days_since_launch {
    label: "Days Since First Impression"
    description: "Date - first day with impressions. 0 = launch day."
    type: number
    sql: DATEDIFF(day, ${TABLE}.first_active, ${cross_client_creative_mockup_looker_dtable.date_raw}) ;;
  }

  dimension: is_launch_week {
    label: "In First 7 Days Live"
    type: yesno
    sql: ${days_since_launch} BETWEEN 0 AND 6 ;;
  }

  measure: period_spend {
    label: "Creative Spend (period)"
    description: "The creative's USD spend in the Date Range, whatever row the query groups by. Use for cost per conversion type."
    type: max
    sql: ${TABLE}.period_spend ;;
    value_format_name: usd_0
  }

  measure: lifetime_spend {
    label: "Creative Spend (lifetime)"
    type: max
    sql: ${TABLE}.lifetime_spend ;;
    value_format_name: usd_0
  }
}
