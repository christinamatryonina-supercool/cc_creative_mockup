# Latest date per publisher and source: flags a broken feed.
# Ephemeral: snowflake-dwh has no PDT scratch schema (one cheap GROUP BY).

view: data_freshness {
  derived_table: {
    sql:
      SELECT t."Publisher" AS publisher,
             t."Source"    AS source,
             MIN(t."Date") AS first_date,
             MAX(t."Date") AS max_date,
             COUNT(*)      AS row_count
      FROM @{creative_table} t
      GROUP BY 1, 2 ;;
  }

  dimension: pk {
    primary_key: yes
    hidden: yes
    sql: ${TABLE}.publisher || '|' || ${TABLE}.source ;;
  }

  dimension: publisher { type: string sql: ${TABLE}.publisher ;; }
  dimension: source { type: string sql: ${TABLE}.source ;; }

  dimension: feed_type {
    label: "Feed"
    type: string
    sql: CASE WHEN ${TABLE}.source ILIKE '%Conversion%' THEN 'Conversions' ELSE 'Delivery' END ;;
  }

  dimension: first_date {
    label: "First Date"
    type: date
    datatype: date
    convert_tz: no
    sql: ${TABLE}.first_date ;;
  }

  dimension: max_date {
    label: "Freshest Date"
    type: date
    datatype: date
    convert_tz: no
    sql: ${TABLE}.max_date ;;
  }

  dimension: days_behind {
    label: "Days Behind"
    type: number
    sql: DATEDIFF(day, ${TABLE}.max_date, CURRENT_DATE()) ;;
    html: {% if value <= 2 %}<span style="color:#1C8C5E;font-weight:700">● {{ value }}d</span>{% elsif value <= 7 %}<span style="color:#A86B12;font-weight:700">● {{ value }}d</span>{% else %}<span style="color:#D2452A;font-weight:700">● {{ value }}d</span>{% endif %} ;;
  }

  measure: freshest_date {
    label: "Freshest Date"
    type: date
    sql: MAX(${TABLE}.max_date) ;;
    convert_tz: no
  }

  measure: stalest_days_behind {
    label: "Days Behind (worst feed)"
    type: max
    sql: DATEDIFF(day, ${TABLE}.max_date, CURRENT_DATE()) ;;
  }

  measure: rows {
    label: "Rows"
    type: sum
    sql: ${TABLE}.row_count ;;
    value_format_name: decimal_0
  }
}
