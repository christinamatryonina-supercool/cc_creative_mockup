"""Generate views/creative_metrics.view.lkml: the metrics layer on the creative table.

Every metric gets four fields:
    <name>        over whatever rows the query reads (any explore)
    <name>_cur    selected Date Range only           (Explore: Creative Performance)
    <name>_prev   the same number of days just before
    <name>_chg    % change, current vs previous

Run:  python scripts/gen_metrics.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "views" / "creative_metrics.view.lkml"
V = "cross_client_creative_mockup_looker_dtable"

# Raw generated columns analysts should not sum by hand.
HIDE = [
    "click_through_conversions", "clicks", "conversion_value", "cost", "cost_usd_reported", "impressions",
    "measurable_impressions", "total_conversions", "video_completions", "video_starts", "video_views",
    "view_through_conversions", "viewable_impressions", "currency_basis", "granularity", "account_id",
    "ad_group_id", "ad_id", "campaign_id", "client_id", "creative_id", "video_id",
]

# Label overrides / descriptions on generated dimensions.
DIMS = {
    "client": ("Client", "Client name."),
    "publisher": ("Publisher", "Ad platform: Google Ads, Meta, LinkedIn, DV360, The Trade Desk, Microsoft Ads, Reddit."),
    "media_channel": ("Media Channel", "Paid Search, Paid Social, Programmatic, Display & Video."),
    "creative_format": ("Creative Format", "Normalised format: Video, Image / Static, Carousel / Collection, Text / Search, HTML5 / Rich media, Audio, Performance Max (mixed), Other, Unknown."),
    "ad_key": ("Ad Key", "Unique creative key across publishers. The grain of the leaderboard and the creative detail."),
    "ad_name": ("Ad Name", "Creative / ad name as the publisher reports it."),
    "conversion_type": ("Conversion Type (raw)", "Conversion action as the publisher reports it. Delivery rows carry 'Static Metrics'."),
    "currency_status": ("Currency Status", "USD, or NOT DESCRIBED (Meta, Reddit: billed in USD, counted as USD)."),
    "in_client_roster": ("In Client Roster", "Whether the account is on the DEPT client roster."),
}

# name: (label, group, sum expression over row-level dims, value format, description)
SUMS = {
    "total_spend": ("Spend (USD)", "Delivery", "${spend_usd_row}", "usd_0",
              "Cost of USD accounts (Currency Status USD or NOT DESCRIBED). Other currencies are left out and shown on the data-quality strip."),
    "total_impressions": ("Impressions", "Delivery", "${impressions_row}", "decimal_0", "Impressions (delivery rows)."),
    "total_clicks": ("Clicks", "Delivery", "${clicks_row}", "decimal_0", "Clicks (delivery rows)."),
    "total_video_completions": ("Video Completions", "Video", "${video_completions_row}", "decimal_0", "Completed video views."),
    "total_video_base": ("Video Base", "Video", "${video_base_row}", "decimal_0",
                   "Denominator of VCR: video starts where the platform reports them, otherwise impressions, on rows with completions."),
    "selected_conversions": ("Conversions", "Conversions", "${selected_conversions_row}", "decimal_0",
                    "Conversions of the selected Conversion Type, or of each client x publisher's primary conversion when none is picked. Never sums different types."),
    "selected_conversion_value": ("Conversion Value", "Conversions", "${selected_conversion_value_row}", "usd_0",
                         "Conversion value of the selected (or primary) conversion type."),
    "total_all_conversions": ("Conversions (any type)", "Conversions", "${all_conversions_row}", "decimal_0",
                        "Every conversion type added up. Use only grouped by Conversion Type."),
    "total_click_through_conversions": ("Click-through Conversions", "Conversions", "${click_through_row}", "decimal_0",
                                  "Click-through conversions, any type. Group by Conversion Type."),
    "total_view_through_conversions": ("View-through Conversions", "Conversions", "${view_through_row}", "decimal_0",
                                 "View-through conversions, any type. Group by Conversion Type."),
    "total_all_conversion_value": ("Conversion Value (any type)", "Conversions", "${all_conversion_value_row}", "usd_0",
                             "Conversion value, any type. Group by Conversion Type."),
}

# name: (label, group, numerator, denominator, multiplier, format, good direction, description)
RATIOS = {
    "ctr": ("CTR", "Delivery", "total_clicks", "total_impressions", 1, "percent_2", "up", "Clicks / impressions."),
    "cpm": ("CPM", "Delivery", "total_spend", "total_impressions", 1000, "usd", "down", "1,000 x spend / impressions."),
    "cpc": ("CPC", "Delivery", "total_spend", "total_clicks", 1, "usd", "down", "Spend / clicks."),
    "vcr": ("Video Completion Rate", "Video", "total_video_completions", "total_video_base", 1, "percent_1", "up",
            "Video completions / video starts (or impressions where starts are not reported). Video rows only."),
    "cpa": ("CPA", "Conversions", "total_spend", "selected_conversions", 1, "usd", "down",
            "Spend / conversions of the selected (or primary) conversion type."),
    "roas": ("ROAS", "Conversions", "selected_conversion_value", "total_spend", 1, "decimal_2", "up",
             "Conversion value / spend, selected (or primary) conversion type."),
}

SCOPES = {
    "": ("", None),
    "_cur": (" · Current", "Current"),
    "_prev": (" · Previous", "Previous"),
}


def block(kind, name, body):
    lines = [f"  {kind}: {name} {{"] + [f"    {l}" for l in body] + ["  }", ""]
    return "\n".join(lines)


def main():
    out = []
    out.append("""# ============================================================================
#  DEPT Cross-Client Creative · metrics layer
#  Refines the generated view (cross_client_creative_mockup_looker_dtable.view.lkml),
#  which stays untouched so it can be regenerated from the table at any time.
#
#  Period comparison: pick a Date Range (filter-only field date_filter). The
#  Creative Performance explore reads that window plus the same number of days
#  just before it, and every metric has <m>_cur, <m>_prev and <m>_chg.
#
#  Rules (constants in manifest.lkml):
#    spend ........... USD accounts only (constant usd_statuses)
#    conversions ..... the picked Conversion Type, else each client x publisher's
#                      primary conversion (constant primary_conversions)
#    VCR ............. completions / starts (impressions where starts are missing)
#
#  GENERATED by scripts/gen_metrics.py: edit the script, not this file.
# ============================================================================

include: "/views/cross_client_creative_mockup_looker_dtable.view.lkml"

view: +cross_client_creative_mockup_looker_dtable {
""")
    out.append("  # ---------- raw columns: use the curated measures below")
    for d in HIDE:
        out.append(f"  dimension: {d} {{ hidden: yes }}")
    out.append("")
    out.append("  # ---------- labels on generated dimensions")
    for d, (label, desc) in DIMS.items():
        out.append(f'  dimension: {d} {{ label: "{label}" description: "{desc}" }}')
    out.append("")

    out.append("""  # ---------- filters and parameters

  filter: date_filter {
    label: "Date Range"
    description: "The period to report. The previous period is the same number of days just before it."
    type: date
    datatype: date
    convert_tz: no
  }

  filter: conversion_type_select {
    label: "Conversion Type"
    description: "Pick one conversion type for Conversions / CPA. Leave empty to use each client x publisher's primary conversion (manifest constant primary_conversions)."
    type: string
    suggest_dimension: conversion_type_clean
  }

  parameter: trend_metric {
    label: "Trend Metric"
    description: "Which rate the trend line shows."
    type: unquoted
    default_value: "ctr"
    allowed_value: { label: "CTR" value: "ctr" }
    allowed_value: { label: "CPM" value: "cpm" }
    allowed_value: { label: "Video completion rate" value: "vcr" }
    allowed_value: { label: "CPA" value: "cpa" }
  }

  # ---------- period windows

  dimension: period_start {
    hidden: yes
    type: date
    datatype: date
    convert_tz: no
    sql: COALESCE(CAST({% date_start date_filter %} AS DATE), DATEADD(day, -29, CURRENT_DATE())) ;;
  }

  dimension: period_end {
    hidden: yes
    description: "Exclusive end of the selected period."
    type: date
    datatype: date
    convert_tz: no
    sql: COALESCE(CAST({% date_end date_filter %} AS DATE), DATEADD(day, 1, CURRENT_DATE())) ;;
  }

  dimension: period {
    label: "Period"
    description: "Current = the selected Date Range. Previous = the same number of days just before it."
    type: string
    sql: CASE
           WHEN ${TABLE}."Date" >= ${period_start} AND ${TABLE}."Date" < ${period_end} THEN 'Current'
           WHEN ${TABLE}."Date" >= DATEADD(day, -DATEDIFF(day, ${period_start}, ${period_end}), ${period_start})
            AND ${TABLE}."Date" < ${period_start} THEN 'Previous'
         END ;;
  }

  dimension: days_into_period {
    label: "Day of Period"
    description: "1 = first day of the period. Lines current and previous periods up on one axis."
    type: number
    sql: CASE WHEN ${period} = 'Current' THEN DATEDIFF(day, ${period_start}, ${TABLE}."Date") + 1
              ELSE DATEDIFF(day, DATEADD(day, -DATEDIFF(day, ${period_start}, ${period_end}), ${period_start}), ${TABLE}."Date") + 1 END ;;
  }

  # ---------- creative attributes

  dimension: conversion_type_clean {
    label: "Conversion Type"
    description: "Conversion action, without the 'Static Metrics' placeholder of delivery rows."
    type: string
    sql: NULLIF(${TABLE}."Conversion_Type", 'Static Metrics') ;;
  }

  dimension: is_primary_conversion {
    label: "Is Primary Conversion"
    description: "This row's conversion type is its client x publisher's primary conversion (manifest constant primary_conversions)."
    type: yesno
    sql: (${TABLE}."Client" || '|' || ${TABLE}."Publisher" || '|' || ${TABLE}."Conversion_Type") IN (@{primary_conversions}) ;;
  }

  dimension: is_selected_conversion {
    hidden: yes
    type: yesno
    sql: {% if conversion_type_select._is_filtered %}{% condition conversion_type_select %} ${TABLE}."Conversion_Type" {% endcondition %}{% else %}${is_primary_conversion}{% endif %} ;;
  }

  dimension: is_usd_spend {
    label: "Counts as USD Spend"
    type: yesno
    sql: COALESCE(${TABLE}."Currency_Status", 'NOT DESCRIBED') IN (@{usd_statuses}) ;;
  }

  dimension: creative_format_group {
    label: "Creative Format (grouped)"
    description: "Creative Format with Unknown and Other folded into 'Other / Unknown'."
    type: string
    sql: CASE WHEN ${TABLE}."Creative_Format" IS NULL OR ${TABLE}."Creative_Format" IN ('Unknown', 'Other') THEN 'Other / Unknown'
              ELSE ${TABLE}."Creative_Format" END ;;
  }

  dimension: is_delivery_row {
    label: "Is Delivery Row"
    description: "Static-metrics row (cost, impressions, clicks, video). Conversion rows are No."
    type: yesno
    sql: ${TABLE}."Source" ILIKE '%Static Metrics%' ;;
  }

  dimension: creative_link {
    label: "Creative (link to detail)"
    description: "Ad name, linked to the Creative Detail dashboard."
    type: string
    sql: ${TABLE}."Ad_Name" ;;
    html: <a href="/dashboards/cc_creative_mockup::creative_dashboard?Creative={{ ad_key._value | url_encode }}" style="color:#111;font-weight:600;text-decoration:none;border-bottom:1px solid #FF5A1F">{{ value }}</a> ;;
    required_fields: [ad_key]
  }

  # ---------- row-level building blocks (hidden)

  dimension: spend_usd_row { hidden: yes type: number sql: CASE WHEN ${is_usd_spend} THEN COALESCE(${TABLE}."Cost", 0) ELSE 0 END ;; }
  dimension: impressions_row { hidden: yes type: number sql: COALESCE(${TABLE}."Impressions", 0) ;; }
  dimension: clicks_row { hidden: yes type: number sql: COALESCE(${TABLE}."Clicks", 0) ;; }
  dimension: video_completions_row { hidden: yes type: number sql: COALESCE(${TABLE}."Video_Completions", 0) ;; }
  dimension: video_base_row {
    hidden: yes
    type: number
    sql: CASE WHEN COALESCE(${TABLE}."Video_Completions", 0) > 0
              THEN CASE WHEN COALESCE(${TABLE}."Video_Starts", 0) > 0 THEN ${TABLE}."Video_Starts" ELSE COALESCE(${TABLE}."Impressions", 0) END
              ELSE 0 END ;;
  }
  dimension: selected_conversions_row { hidden: yes type: number sql: CASE WHEN ${is_selected_conversion} THEN COALESCE(${TABLE}."Total_Conversions", 0) ELSE 0 END ;; }
  dimension: selected_conversion_value_row { hidden: yes type: number sql: CASE WHEN ${is_selected_conversion} THEN COALESCE(${TABLE}."Conversion_Value", 0) ELSE 0 END ;; }
  dimension: all_conversions_row { hidden: yes type: number sql: COALESCE(${TABLE}."Total_Conversions", 0) ;; }
  dimension: click_through_row { hidden: yes type: number sql: COALESCE(${TABLE}."Click_Through_Conversions", 0) ;; }
  dimension: view_through_row { hidden: yes type: number sql: COALESCE(${TABLE}."View_Through_Conversions", 0) ;; }
  dimension: all_conversion_value_row { hidden: yes type: number sql: COALESCE(${TABLE}."Conversion_Value", 0) ;; }
""")

    out.append("  # ======================================================================")
    out.append("  #  Measures")
    out.append("  # ======================================================================\n")

    for scope, (suffix, period) in SCOPES.items():
        out.append(f"  # ---------- {('all rows in the query' if not scope else period + ' period')}\n")
        for name, (label, group, expr, fmt, desc) in SUMS.items():
            body = [f'label: "{label}{suffix}"', f'group_label: "{group}"', f'description: "{desc}"',
                    "type: sum", f"sql: {expr} ;;", f"value_format_name: {fmt}"]
            if period:
                body.insert(3, f'filters: [period: "{period}"]')
            out.append(block("measure", f"{name}{scope}", body))
        # active creatives
        body = [f'label: "Active Creatives{suffix}"', 'group_label: "Delivery"',
                'description: "Distinct creatives (Ad Key) with impressions."',
                "type: count_distinct", '''sql: CASE WHEN ${impressions_row} > 0 THEN ${TABLE}."Ad_Key" END ;;''',
                "value_format_name: decimal_0"]
        if period:
            body.insert(3, f'filters: [period: "{period}"]')
        out.append(block("measure", f"active_creatives{scope}", body))
        for name, (label, group, num, den, mult, fmt, good, desc) in RATIOS.items():
            m = "" if mult == 1 else f"{mult} * "
            body = [f'label: "{label}{suffix}"', f'group_label: "{group}"', f'description: "{desc}"',
                    "type: number", f"sql: {m}${{{num}{scope}}} / NULLIF(${{{den}{scope}}}, 0) ;;", f"value_format_name: {fmt}"]
            out.append(block("measure", f"{name}{scope}", body))

    out.append("  # ---------- % change, current vs previous period\n")
    for name, (label, group, *_rest) in SUMS.items():
        out.append(block("measure", f"{name}_chg", [
            f'label: "{label} · % Change"', f'group_label: "{group}"',
            f'description: "Current vs previous period."', "type: number",
            f"sql: ${{{name}_cur}} / NULLIF(${{{name}_prev}}, 0) - 1 ;;", "value_format_name: percent_1"]))
    out.append(block("measure", "active_creatives_chg", [
        'label: "Active Creatives · % Change"', 'group_label: "Delivery"', "type: number",
        "sql: ${active_creatives_cur} / NULLIF(${active_creatives_prev}, 0) - 1 ;;", "value_format_name: percent_1"]))
    for name, (label, group, num, den, mult, fmt, good, desc) in RATIOS.items():
        out.append(block("measure", f"{name}_chg", [
            f'label: "{label} · % Change"', f'group_label: "{group}"',
            f'description: "Current vs previous period ({"higher" if good == "up" else "lower"} is better)."',
            "type: number", f"sql: ${{{name}_cur}} / NULLIF(${{{name}_prev}}, 0) - 1 ;;", "value_format_name: percent_1"]))

    out.append("""  # ---------- trend line driven by the Trend Metric parameter

  measure: trend_value {
    label: "Trend Metric Value"
    group_label: "Trend"
    description: "CTR, CPM, VCR or CPA, picked with the Trend Metric parameter."
    type: number
    sql: {% if trend_metric._parameter_value == 'cpm' %}${cpm}{% elsif trend_metric._parameter_value == 'vcr' %}${vcr}{% elsif trend_metric._parameter_value == 'cpa' %}${cpa}{% else %}${ctr}{% endif %} ;;
    html: {% if trend_metric._parameter_value == 'cpm' or trend_metric._parameter_value == 'cpa' %}&#36;{{ value | round: 2 }}{% else %}{{ value | times: 100 | round: 2 }}%{% endif %} ;;
  }

  # ---------- data quality

  measure: spend_all_currencies {
    label: "Spend (all currencies, raw)"
    group_label: "Data quality"
    description: "Cost of every row, whatever its currency. Reconciliation only: do not add currencies."
    type: sum
    sql: COALESCE(${TABLE}."Cost", 0) ;;
    value_format_name: decimal_0
  }

  measure: share_spend_usd_flagged {
    label: "Share of Spend Flagged USD"
    group_label: "Data quality"
    description: "Share of cost with Currency_Status = USD. The rest is NOT DESCRIBED (counted as USD) or another currency (left out)."
    type: number
    sql: SUM(CASE WHEN ${TABLE}."Currency_Status" = 'USD' THEN COALESCE(${TABLE}."Cost", 0) ELSE 0 END) / NULLIF(SUM(COALESCE(${TABLE}."Cost", 0)), 0) ;;
    value_format_name: percent_1
  }

  measure: share_spend_non_usd {
    label: "Share of Spend in Other Currencies"
    group_label: "Data quality"
    description: "Share of cost left out of Spend (USD) because the account is in another currency."
    type: number
    sql: SUM(CASE WHEN NOT (${is_usd_spend}) THEN COALESCE(${TABLE}."Cost", 0) ELSE 0 END) / NULLIF(SUM(COALESCE(${TABLE}."Cost", 0)), 0) ;;
    value_format_name: percent_1
  }

  measure: share_spend_unknown_format {
    label: "Share of Spend with Unknown Format"
    group_label: "Data quality"
    description: "Share of spend where Creative_Format is Unknown or Other: those creatives cannot be benchmarked by format."
    type: number
    sql: SUM(CASE WHEN ${creative_format_group} = 'Other / Unknown' THEN ${spend_usd_row} ELSE 0 END) / NULLIF(SUM(${spend_usd_row}), 0) ;;
    value_format_name: percent_1
  }

  measure: share_spend_off_roster {
    label: "Share of Spend Not on Client Roster"
    group_label: "Data quality"
    description: "Share of spend where In_Client_Roster is false."
    type: number
    sql: SUM(CASE WHEN NOT COALESCE(${TABLE}."In_Client_Roster", FALSE) THEN ${spend_usd_row} ELSE 0 END) / NULLIF(SUM(${spend_usd_row}), 0) ;;
    value_format_name: percent_1
  }

  measure: data_through {
    label: "Data Through"
    group_label: "Data quality"
    description: "Latest date in the rows read."
    type: date
    sql: MAX(${TABLE}."Date") ;;
    convert_tz: no
  }

  measure: first_date {
    label: "First Date"
    group_label: "Data quality"
    type: date
    sql: MIN(${TABLE}."Date") ;;
    convert_tz: no
  }
}
""")
    OUT.write_text("\n".join(out), encoding="utf-8", newline="\n")
    print(f"wrote {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
