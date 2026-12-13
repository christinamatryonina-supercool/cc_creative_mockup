# One row per creative (Ad Key) from the main table: its latest name, format and
# channel. Joined to the geo table (which has no format or channel columns).
# Ephemeral derived table: the connection has no PDT scratch schema.

view: creative_attributes {
  label: "Creative"

  derived_table: {
    sql:
      SELECT
        t."Ad_Key"                                AS ad_key,
        MAX_BY(t."Ad_Name", t."Date")             AS ad_name,
        MAX_BY(t."Creative_Format", t."Date")     AS creative_format,
        MAX_BY(t."Media_Channel", t."Date")       AS media_channel,
        MIN(t."Date")                             AS first_date
      FROM @{creative_table} t
      WHERE t."Ad_Key" IS NOT NULL
        AND COALESCE(t."Impressions", 0) > 0
      GROUP BY 1 ;;
  }

  dimension: ad_key {
    primary_key: yes
    hidden: yes
    sql: ${TABLE}.ad_key ;;
  }

  dimension: ad_name {
    label: "Creative Name (latest)"
    sql: ${TABLE}.ad_name ;;
  }

  dimension: creative_format {
    label: "Creative Format"
    description: "Creative Format with Unknown and Other folded into 'Other / Unknown'."
    sql: CASE WHEN ${TABLE}.creative_format IS NULL OR ${TABLE}.creative_format IN ('Unknown', 'Other') THEN 'Other / Unknown'
              ELSE ${TABLE}.creative_format END ;;
  }

  dimension: media_channel {
    label: "Media Channel"
    sql: ${TABLE}.media_channel ;;
  }

  dimension_group: first {
    label: "First Live"
    type: time
    timeframes: [date, week, month]
    datatype: date
    convert_tz: no
    sql: ${TABLE}.first_date ;;
  }
}
