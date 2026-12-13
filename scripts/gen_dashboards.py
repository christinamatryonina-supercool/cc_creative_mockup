"""Generate the LookML dashboards in dashboards/.

    creative_dashboard     one dashboard, five tabs:
                             Overview         KPIs, trends, format mix, leaderboard, data health
                             Creative detail  one creative: preview, peer indices, fatigue curve, conversions by type
                             Benchmarks       format x publisher heatmap, budget quadrants, format league table
                             Geo              spend maps (country, US state), geo league table, creatives by geo
                             Fatigue          CFI: geo x platform matrix, top 10 refresh priorities, components
    creative_pulse         the DEPT Creative Pulse app in one full-width extension tile
    reporting_suite_creative  the Reporting Suite · Creative Data App in one full-width extension tile
    creative_compass     the DEPT · Creative Compass app (question-led, Cross-Client Pulse look) in one tile

Run:  python scripts/gen_dashboards.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dashboards"
MODEL = "cc_creative_mockup"
B = "cross_client_creative_mockup_looker_dtable"   # base view
S = "creative_scorecard"
FB = "format_benchmarks"

ORANGE, INK, MUTED, LINE, CARD = "#FF5A1F", "#111111", "#77726C", "#DEDBD6", "#FBFBFA"
GOOD, BAD, WARN = "#1C8C5E", "#D2452A", "#E7A33E"
PUBLISHERS = {
    "Google Ads": "#1E1E1E", "Meta": "#7B5BE3", "LinkedIn": "#3D7BD9", "Microsoft Ads": "#2FB5BA",
    "DV360": "#B5C665", "The Trade Desk": "#56BBE5", "Reddit": "#E7A33E",
}
FORMATS = {
    "Text / Search": "#1E1E1E", "Video": ORANGE, "Image / Static": "#3D7BD9", "Carousel / Collection": "#7B5BE3",
    "HTML5 / Rich media": "#2FB5BA", "Audio": "#B5C665", "Performance Max (mixed)": "#8C8681", "Other / Unknown": "#D7D2CE",
}

b = lambda n: f"{B}.{n}"
s = lambda n: f"{S}.{n}"
fb = lambda n: f"{FB}.{n}"
g = lambda n: f"geo.{n}"
c = lambda n: f"cfi.{n}"


# ---------------------------------------------------------------- helpers

def text(name, html, row, col=0, width=24, height=2):
    return {"name": name, "type": "text", "title_text": "", "body_text": html,
            "row": row, "col": col, "width": width, "height": height}


def section(name, num, title, sub, row):
    return text(name, (
        f'<div style="display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid {INK}">'
        f'<span style="background:{ORANGE};color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px">{num}</span>'
        f'<span style="font-size:19px;font-weight:800;color:{INK}">{title}</span>'
        f'<span style="font-size:12.5px;color:{MUTED}">{sub}</span></div>'), row)


def header(title, kicker, question, source_line, row=0, links=""):
    return text("header", (
        f'<div style="font-family:Inter,system-ui,sans-serif;background:{INK};color:#fff;border-radius:14px;padding:14px 22px;border-left:6px solid {ORANGE}">'
        f'<div style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:{ORANGE};font-weight:800">{kicker}</div>'
        f'<div style="font-size:26px;font-weight:800;margin-top:4px">{title}</div>'
        f'<div style="font-size:14px;color:#D8D5D0;margin-top:4px">{question}</div>'
        f'<div style="font-size:12px;color:#9A948D;margin-top:8px">{source_line}{links}</div></div>'), row, height=5)


def kpi(name, title, fields, listen, row, col, note, explore="creative_performance", width=6, height=3,
        reverse=False, comparison=True, comparison_label="vs previous period", color=INK, value_format=None, filters=None):
    e = {"name": name, "title": title, "model": MODEL, "explore": explore, "type": "single_value",
         "fields": fields, "listen": listen, "row": row, "col": col, "width": width, "height": height,
         "custom_color_enabled": True, "custom_color": color, "show_single_value_title": True,
         "single_value_title": title, "note_display": "hover", "note_state": "collapsed", "note_text": note}
    if comparison and len(fields) > 1:
        e.update({"show_comparison": True, "comparison_type": "change", "comparison_label": comparison_label,
                  "show_comparison_label": True, "comparison_reverse_colors": reverse})
    else:
        e["show_comparison"] = False
    if value_format:
        e["value_format"] = value_format
    if filters:
        e["filters"] = filters
    return e


def series(colors, measure):
    return {f"{k} - {measure}": v for k, v in colors.items()}


def write(name, title, description, filters, elements, tabs=None):
    lines = ["---", f"- dashboard: {name}", f"  title: {json.dumps(title, ensure_ascii=False)}", f"  description: {json.dumps(description, ensure_ascii=False)}",
             "  layout: newspaper", "  preferred_viewer: dashboards-next", "  crossfilter_enabled: false",
             "  auto_run: true", "  refresh: 12 hours"]
    if tabs:
        lines.append("  tabs:")
        for t in tabs:
            lines += [f"  - name: {json.dumps(t)}", f"    label: {json.dumps(t)}"]
    lines.append("  elements:")
    for e in elements:
        first = True
        for k, v in e.items():
            lines.append(f"  {'- ' if first else '  '}{k}: {json.dumps(v, ensure_ascii=False)}")
            first = False
    if filters:
        lines.append("  filters:")
        for f in filters:
            first = True
            for k, v in f.items():
                lines.append(f"  {'- ' if first else '  '}{k}: {json.dumps(v, ensure_ascii=False)}")
                first = False
    path = OUT / f"{name}.dashboard.lookml"
    path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(f"wrote {path.relative_to(ROOT)}  ({len(elements)} elements)")


def dim_filter(name, title, explore, field, default="", ui="tag_list", allow_multiple=True, required=False):
    return {"name": name, "title": title, "type": "field_filter", "default_value": default,
            "allow_multiple_values": allow_multiple, "required": required,
            "ui_config": {"type": ui, "display": "popover"}, "model": MODEL, "explore": explore, "field": field}


# ======================================================================== 1. Overview

def overview():
    L = {"Date": b("date_filter"), "Client": b("client"), "Publisher": b("publisher"),
         "Media Channel": b("media_channel"), "Creative Format": b("creative_format"),
         "Conversion Type": b("conversion_type_select")}
    LS = {"Date": s("date_filter"), "Client": s("client_filter"), "Publisher": s("publisher_filter"),
          "Media Channel": s("channel_filter"), "Creative Format": s("format_filter"),
          "Conversion Type": s("conversion_type_select")}
    E = []
    E.append(header("Creative overview", "Cross-client creative performance",
                    "Which creatives earn their spend, on which publishers, in which formats.",
                    "Source: CrossClient_Creative_Mockup_Looker_dtable · refreshed daily · spend in USD (Meta & Reddit counted as USD) · "
                    "conversions = each client's primary conversion unless you pick a Conversion Type",
                    links=f' · click a creative, then the <b style="color:#fff">Creative detail</b> tab'
                          f' · <a href="/extensions/{MODEL}::dept_creative_pulse/" style="color:{ORANGE}">Open the Creative Pulse app →</a>'))
    r = 5
    E.append(section("sec_kpi", 1, "Headline numbers", "Selected period vs the same number of days just before", r)); r += 2
    K = [
        ("kpi_spend", "Spend (USD)", "total_spend", False, "SUM(Cost) of USD accounts (Currency Status USD or NOT DESCRIBED)."),
        ("kpi_impr", "Impressions", "total_impressions", False, "SUM(Impressions), delivery rows."),
        ("kpi_ctr", "CTR", "ctr", False, "SUM(Clicks) / SUM(Impressions)."),
        ("kpi_cpm", "CPM", "cpm", True, "1,000 x Spend / Impressions. Lower is better."),
        ("kpi_vcr", "Video completion rate", "vcr", False, "SUM(Video Completions) / SUM(Video Starts, or Impressions where starts are not reported). Video rows only."),
        ("kpi_conv", "Conversions", "selected_conversions", False, "Selected Conversion Type, or each client x publisher's primary conversion. Different types are never added up."),
        ("kpi_cpa", "CPA", "cpa", True, "Spend / Conversions, same conversion type only. Lower is better."),
        ("kpi_active", "Active creatives", "active_creatives", False, "Distinct Ad Keys with impressions > 0."),
    ]
    for i, (n, t, m, rev, note) in enumerate(K):
        E.append(kpi(n, t, [b(f"{m}_cur"), b(f"{m}_prev")], L, r + 3 * (i // 4), 6 * (i % 4), note, reverse=rev,
                     color=ORANGE if i == 0 else INK))
    r += 6
    E.append(section("sec_trend", 2, "Spend and efficiency by week", "One colour per publisher · switch the line with the Trend Metric filter", r)); r += 2
    E.append({
        "name": "spend_by_week", "title": "Spend by week, per publisher", "model": MODEL, "explore": "creative_performance",
        "type": "looker_column", "fields": [b("date_week"), b("publisher"), b("total_spend")], "pivots": [b("publisher")],
        "fill_fields": [b("date_week")], "sorts": [b("date_week"), b("publisher")], "filters": {b("period"): "Current"},
        "listen": L, "stacking": "normal", "show_value_labels": False, "legend_position": "center", "x_axis_gridlines": False,
        "y_axis_gridlines": True, "show_view_names": False, "point_style": "none", "series_colors": series(PUBLISHERS, b("total_spend")),
        "y_axes": [{"label": "Spend (USD)", "orientation": "left", "showLabels": True, "showValues": True, "valueFormat": "$#,##0,\"K\""}],
        "x_axis_label": "", "show_x_axis_label": False, "limit_displayed_rows": False, "column_spacing_ratio": 0.2,
        "row": r, "col": 0, "width": 12, "height": 8})
    E.append({
        "name": "trend_by_week", "title": "Trend metric by week, per publisher", "model": MODEL, "explore": "creative_performance",
        "type": "looker_line", "fields": [b("date_week"), b("publisher"), b("trend_value")], "pivots": [b("publisher")],
        "fill_fields": [b("date_week")], "sorts": [b("date_week"), b("publisher")], "filters": {b("period"): "Current"},
        "listen": {**L, "Trend Metric": b("trend_metric")}, "interpolation": "monotone", "point_style": "circle",
        "show_value_labels": False, "legend_position": "center", "show_view_names": False, "y_axis_gridlines": True,
        "series_colors": series(PUBLISHERS, b("trend_value")), "show_null_points": False,
        "note_display": "hover", "note_state": "collapsed", "note_text": "CTR, CPM, VCR or CPA (Trend Metric filter). A publisher without video shows no VCR line.",
        "row": r, "col": 12, "width": 12, "height": 8})
    r += 8
    E.append(section("sec_mix", 3, "Where formats are tested", "Spend mix by creative format, per publisher · and what the signals say", r)); r += 2
    E.append({
        "name": "format_mix", "title": "Spend mix by creative format", "model": MODEL, "explore": "creative_performance",
        "type": "looker_bar", "fields": [b("publisher"), b("creative_format_group"), b("total_spend")],
        "pivots": [b("creative_format_group")], "sorts": [b("publisher"), b("creative_format_group")],
        "filters": {b("period"): "Current"}, "listen": L, "stacking": "percent", "show_value_labels": False,
        "legend_position": "center", "show_view_names": False, "series_colors": series(FORMATS, b("total_spend")),
        "y_axes": [{"orientation": "bottom", "showLabels": False, "showValues": True, "valueFormat": "0%"}],
        "note_display": "hover", "note_state": "collapsed",
        "note_text": "100% stacked spend per publisher. A thin bar = a format that is barely tested there. 'Other / Unknown' = format not mapped yet.",
        "row": r, "col": 0, "width": 16, "height": 8})
    sig = [("sig_scale", "Creatives to scale", "scale_creatives", GOOD, "CTR index >= 120 and spend share below fair share of its peer group."),
           ("sig_fatigue", "Fatigued creatives", "fatigued_creatives", BAD, "CTR in the last 7 days of the period 30%+ below its first 7 days live."),
           ("sig_watch", "Creatives to watch", "watch_creatives", WARN, "CTR index below 80 against peers."),
           ("sig_spend", "Spend on watch + fatigue", "spend_on_watch", INK, "Spend on creatives flagged Watch or Fatigue: review these first.")]
    for i, (n, t, m, c, note) in enumerate(sig):
        E.append(kpi(n, t, [s(m)], LS, r + 4 * (i // 2), 16 + 4 * (i % 2), note, explore=S, width=4, height=4,
                     comparison=False, color=c))
    r += 8
    E.append(section("sec_board", 4, "Creative leaderboard",
                     "Sorted by spend · ranked with ≥ 1,000 impressions · index 100 = peer average (same client × publisher × format) · click a creative for its detail", r)); r += 2
    E.append({
        "name": "leaderboard", "title": "Creative leaderboard", "model": MODEL, "explore": S, "type": "looker_grid",
        "fields": [s("ad_name"), s("publisher_campaign"), s("client"), s("creative_format"), s("days_live"), s("spend"),
                   s("impressions"), s("ctr"), s("ctr_index"), s("vcr_index"), s("cpa"), s("cpa_index"), s("signal"), s("ad_key")],
        "hidden_fields": [s("ad_key")], "sorts": [s("spend") + " desc"], "limit": 100,
        "filters": {s("is_ranked"): "Yes"}, "listen": LS,
        "show_view_names": False, "show_row_numbers": True, "truncate_column_names": False, "table_theme": "white",
        "header_background_color": INK, "header_font_color": "#FFFFFF", "header_font_size": "12", "rows_font_size": "12",
        "header_text_alignment": "left", "minimum_column_width": 70, "enable_conditional_formatting": False,
        "series_labels": {s("ad_name"): "Creative", s("publisher_campaign"): "Publisher · campaign", s("creative_format"): "Format",
                          s("cpa"): "CPA (selected conv.)", s("cpa_index"): "CPA eff. index"},
        "series_cell_visualizations": {s("spend"): {"is_active": True, "palette": {"palette_id": "dept-orange", "collection_id": "custom",
                                                                                     "custom_colors": ["#FFE2D6", ORANGE]}}},
        "note_display": "hover", "note_state": "collapsed",
        "note_text": "Signal: Scale = CTR index >= 120 and spend share below peers · Fatigue = CTR down 30%+ from its first 7 days · Watch = CTR index < 80 · otherwise Hold.",
        "row": r, "col": 0, "width": 24, "height": 13})
    r += 13
    E.append(section("sec_health", 5, "Data health", "What is in, and left out of, the numbers above", r)); r += 2
    DQ = [("dq_usd", "Spend flagged USD", "share_spend_usd_flagged", "Share of cost with Currency_Status = USD. The rest is NOT DESCRIBED (Meta, Reddit: counted as USD) or another currency (left out)."),
          ("dq_unknown", "Spend with unknown format", "share_spend_unknown_format", "Share of spend where Creative_Format is Unknown or Other: those creatives cannot be benchmarked by format."),
          ("dq_roster", "Spend not on client roster", "share_spend_off_roster", "Share of spend where In_Client_Roster = false.")]
    for i, (n, t, m, note) in enumerate(DQ):
        E.append(kpi(n, t, [b(m)], L, r, 6 * i, note, comparison=False, filters={b("period"): "Current"}))
    E.append({"name": "dq_worst_feed", "title": "Worst feed, days behind", "model": MODEL, "explore": "data_freshness",
              "type": "single_value", "fields": ["data_freshness.stalest_days_behind"], "row": r, "col": 18, "width": 6, "height": 3,
              "custom_color_enabled": True, "custom_color": INK, "show_single_value_title": True, "single_value_title": "Worst feed, days behind",
              "note_display": "hover", "note_state": "collapsed", "note_text": "MAX(Date) by publisher and source, compared with today."})
    r += 3
    E.append({"name": "freshness", "title": "Freshest date per publisher", "model": MODEL, "explore": "data_freshness", "type": "looker_grid",
              "fields": ["data_freshness.publisher", "data_freshness.feed_type", "data_freshness.source", "data_freshness.first_date",
                         "data_freshness.max_date", "data_freshness.days_behind", "data_freshness.rows"],
              "sorts": ["data_freshness.days_behind desc"], "show_view_names": False, "table_theme": "white",
              "header_background_color": INK, "header_font_color": "#FFFFFF", "header_font_size": "12", "rows_font_size": "12",
              "row": r, "col": 0, "width": 24, "height": 6})
    F = [
        {"name": "Date", "title": "Date", "type": "field_filter", "default_value": "30 days", "allow_multiple_values": True, "required": False,
         "ui_config": {"type": "relative_timeframes", "display": "inline", "options": []},
         "model": MODEL, "explore": "creative_performance", "field": b("date_filter")},
        dim_filter("Client", "Client", "creative_performance", b("client")),
        dim_filter("Publisher", "Publisher", "creative_performance", b("publisher")),
        dim_filter("Media Channel", "Media channel", "creative_performance", b("media_channel")),
        dim_filter("Creative Format", "Creative format", "creative_performance", b("creative_format")),
        dim_filter("Conversion Type", "Conversion type (empty = primary)", "creative_performance", b("conversion_type_select"),
                   ui="dropdown_menu", allow_multiple=False),
        {"name": "Trend Metric", "title": "Trend metric", "type": "field_filter", "default_value": "ctr", "allow_multiple_values": False,
         "required": False, "ui_config": {"type": "button_toggles", "display": "inline"},
         "model": MODEL, "explore": "creative_performance", "field": b("trend_metric")},
    ]
    return F, E


# ======================================================================== 2. Creative detail

def detail():
    LS = {"Creative": s("ad_key"), "Date": s("date_filter"), "Conversion Type": s("conversion_type_select")}
    LH = {"Creative": b("ad_key"), "Date": b("date_filter")}
    E = []
    E.append(header("Creative detail", "Drill-down · one creative (Ad Key)",
                    "Is this creative still working, against what, and where does it convert?",
                    "Until you pick a Creative (Ad Key) in the filter above, this tab shows the top-spending creative of the period · click a creative on the Overview leaderboard to open it · same Date and Conversion Type rules"))
    r = 5
    E.append({"name": "ad_preview", "title": "Creative preview", "model": MODEL, "explore": S, "type": "single_value",
              "fields": [s("ad_preview"), s("publisher"), s("creative_format"), s("headline"), s("landing_url"), s("body_text"), s("call_to_action")],
              "hidden_fields": [s("publisher"), s("creative_format"), s("headline"), s("landing_url"), s("body_text"), s("call_to_action")],
              "listen": LS, "show_single_value_title": False, "show_comparison": False,
              "note_display": "hover", "note_state": "collapsed",
              "note_text": "Rendered from headline, body text, CTA and landing URL. The table has no image or video URL yet.",
              "row": r, "col": 0, "width": 10, "height": 7})
    E.append({"name": "attributes", "title": "Creative attributes", "model": MODEL, "explore": S, "type": "looker_single_record",
              "fields": [s("ad_name"), s("client"), s("publisher"), s("channel"), s("campaign"), s("ad_group"), s("creative_format"),
                         s("creative_type_raw"), s("live_range"), s("peer_group"), s("peer_creatives"), s("signal")],
              "listen": LS, "show_view_names": False, "row": r, "col": 10, "width": 14, "height": 7})
    r += 7
    K = [("d_spend", "Spend", [s("spend")], False, "USD spend in the period (Currency Code shown on the attributes card).", "$#,##0"),
         ("d_impr", "Impressions", [s("impressions")], False, "Delivery (Static Metrics) rows.", "#,##0"),
         ("d_ctr", "CTR", [s("ctr"), s("peer_ctr")], False, "vs peer-group average (same client × publisher × format).", "0.00%"),
         ("d_cpm", "CPM", [s("cpm"), s("peer_cpm")], True, "vs peer-group average. Lower is better.", "$0.00"),
         ("d_vcr", "VCR", [s("vcr"), s("peer_vcr")], False, "Video formats only. vs peer-group average.", "0.0%"),
         ("d_cpa", "CPA", [s("cpa"), s("peer_cpa")], True, "Selected (or primary) conversion type. vs peer-group average.", "$#,##0.00")]
    for i, (n, t, f, rev, note, vf) in enumerate(K):
        E.append(kpi(n, t, f, LS, r, 4 * i, note, explore=S, width=4, height=3, reverse=rev,
                     comparison_label="vs peer average", value_format=vf, color=ORANGE if i == 0 else INK))
    r += 3
    E.append(section("sec_fatigue", 1, "Fatigue curve", "CTR by days since first impression · dashed: 70% of its first-7-day CTR (fatigue line)", r)); r += 2
    E.append({"name": "fatigue_curve", "title": "CTR by days since first impression", "model": MODEL, "explore": "creative_history",
              "type": "looker_line", "fields": ["creative_life.days_since_launch", b("ctr"), b("total_spend")],
              "sorts": ["creative_life.days_since_launch"], "filters": {b("total_impressions"): ">0"},
              "dynamic_fields": [
                  {"table_calculation": "launch_ctr", "label": "First 7 days CTR",
                   "expression": f"mean(if(${{creative_life.days_since_launch}} < 7, ${{{b('ctr')}}}, null))", "value_format_name": "percent_2",
                   "_kind_hint": "measure", "_type_hint": "number"},
                  {"table_calculation": "fatigue_line", "label": "Fatigue line (70% of launch)",
                   "expression": "0.7 * ${launch_ctr}", "value_format_name": "percent_2", "_kind_hint": "measure", "_type_hint": "number"},
                  {"table_calculation": "ctr_7d", "label": "CTR (7-day rolling)",
                   "expression": f"mean(offset_list(${{{b('ctr')}}}, -6, 7))", "value_format_name": "percent_2",
                   "_kind_hint": "measure", "_type_hint": "number"}],
              "hidden_fields": ["launch_ctr"],
              "listen": {"Creative": b("ad_key")},
              "series_types": {b("total_spend"): "column"},
              "series_colors": {b("ctr"): "#D7D2CE", "ctr_7d": ORANGE, "fatigue_line": BAD, b("total_spend"): "#ECEBE8"},
              "series_point_styles": {"fatigue_line": "none"}, "interpolation": "monotone", "point_style": "none",
              "y_axes": [{"label": "CTR", "orientation": "left", "series": [{"id": b("ctr")}, {"id": "ctr_7d"}, {"id": "fatigue_line"}], "valueFormat": "0.0%"},
                         {"label": "Daily spend", "orientation": "right", "series": [{"id": b("total_spend")}], "valueFormat": "$#,##0"}],
              "x_axis_label": "Days since first impression", "show_view_names": False, "legend_position": "center",
              "row": r, "col": 0, "width": 16, "height": 9})
    I = [("i_ctr", "CTR index", "ctr_index", "Creative CTR / peer CTR × 100. 100 = peer average."),
         ("i_cpm", "CPM efficiency index", "cpm_index", "Peer CPM / creative CPM × 100. Above 100 = cheaper reach."),
         ("i_vcr", "VCR index", "vcr_index", "Creative VCR / peer VCR × 100. Video only."),
         ("i_cpa", "CPA efficiency index", "cpa_index", "Peer CPA / creative CPA × 100. Above 100 = cheaper conversions.")]
    for i, (n, t, m, note) in enumerate(I):
        E.append(kpi(n, t, [s(m)], LS, r + 4 * (i // 2) + (1 if i >= 2 else 0) * 0, 16 + 4 * (i % 2), note + " Shown only with ≥ 1,000 impressions.",
                     explore=S, width=4, height=4 if i < 2 else 5, comparison=False, value_format="0"))
    r += 9
    E.append(section("sec_conv", 2, "Conversions by conversion type",
                     "Every type the platform reports for this ad, never added together · click / view split where the platform gives it", r)); r += 2
    E.append({"name": "conversions_by_type", "title": "Conversions by conversion type", "model": MODEL, "explore": "creative_history",
              "type": "looker_grid",
              "fields": [b("conversion_type_clean"), b("is_primary_conversion"), b("total_click_through_conversions"),
                         b("total_view_through_conversions"), b("total_all_conversions"), b("total_all_conversion_value"), "creative_life.period_spend"],
              "filters": {b("period"): "Current", b("conversion_type_clean"): "-NULL"},
              "sorts": [b("total_all_conversions") + " desc"],
              "dynamic_fields": [{"table_calculation": "cost_per", "label": "Cost per",
                                  "expression": f"${{creative_life.period_spend}} / if(${{{b('total_all_conversions')}}} = 0, null, ${{{b('total_all_conversions')}}})",
                                  "value_format": "$#,##0.00", "_kind_hint": "measure", "_type_hint": "number"}],
              "hidden_fields": ["creative_life.period_spend"], "listen": LH,
              "series_labels": {b("conversion_type_clean"): "Conversion type", b("is_primary_conversion"): "Primary",
                                b("total_click_through_conversions"): "Click-through", b("total_view_through_conversions"): "View-through",
                                b("total_all_conversions"): "Total", b("total_all_conversion_value"): "Value"},
              "show_view_names": False, "table_theme": "white", "header_background_color": INK, "header_font_color": "#FFFFFF",
              "header_font_size": "12", "rows_font_size": "12",
              "row": r, "col": 0, "width": 24, "height": 7})
    for e in E:
        if e.get("explore") == S:
            e["sorts"] = [s("spend") + " desc"]
            e["limit"] = 1
    F = [
        {"name": "Creative", "title": "Creative (Ad Key)", "type": "field_filter", "default_value": "", "allow_multiple_values": False,
         "required": False, "ui_config": {"type": "advanced", "display": "popover"},
         "model": MODEL, "explore": "creative_history", "field": b("ad_key")},
        {"name": "Date", "title": "Date", "type": "field_filter", "default_value": "30 days", "allow_multiple_values": True, "required": False,
         "ui_config": {"type": "relative_timeframes", "display": "inline", "options": []},
         "model": MODEL, "explore": "creative_scorecard", "field": s("date_filter")},
        dim_filter("Conversion Type", "Conversion type (empty = primary)", "creative_performance", b("conversion_type_select"),
                   ui="dropdown_menu", allow_multiple=False),
    ]
    return F, E


# ======================================================================== 3. Benchmarks

def benchmarks():
    LB = {"Benchmark window": fb("date_filter"), "Client": fb("client_filter"), "Media Channel": fb("channel_filter")}
    LS = {"Benchmark window": s("date_filter"), "Client": s("client_filter"), "Media Channel": s("channel_filter")}
    E = []
    E.append(header("Cross-client benchmarks", "Across clients · indexed, not raw",
                    "Which formats and creative patterns win everywhere? Each format is scored against its own client × publisher × month "
                    "baseline (100 = that client's average there), so a B2B and a retail client sit on one chart.",
                    "Cells with fewer than 2 clients or 10 creatives are hidden, so no single client can be identified · "
                    "Unknown / Other / Performance Max formats are left out · window: the Benchmark window filter (default 90 days)"))
    r = 5
    E.append(section("sec_heat", 1, "Format × publisher heatmap", "Cell = CTR index (actual vs expected clicks) · darker = stronger · grey = too few clients", r)); r += 2
    E.append({"name": "heatmap", "title": "Format × publisher · CTR index", "model": MODEL, "explore": FB, "type": "looker_grid",
              "fields": [fb("creative_format"), fb("publisher"), fb("ctr_index"), fb("clients")], "pivots": [fb("publisher")],
              "hidden_fields": [fb("clients")], "filters": {fb("is_known_format"): "Yes"},
              "sorts": [fb("publisher"), fb("creative_format")], "listen": LB,
              "show_view_names": False, "table_theme": "white", "header_background_color": INK, "header_font_color": "#FFFFFF",
              "header_font_size": "12", "rows_font_size": "13", "enable_conditional_formatting": True,
              "conditional_formatting_include_totals": False, "conditional_formatting_include_nulls": False,
              "conditional_formatting": [{"type": "along a scale...", "value": None, "background_color": None, "font_color": None,
                                          "color_application": {"collection_id": "custom", "custom": {"id": "dept-heat", "label": "DEPT heat",
                                              "type": "continuous", "stops": [{"color": "#F4F1EE", "offset": 0}, {"color": "#FFB899", "offset": 50},
                                                                               {"color": ORANGE, "offset": 100}]},
                                                                "options": {"steps": 5, "constraints": {"min": {"type": "number", "value": 60},
                                                                                                         "mid": {"type": "number", "value": 100},
                                                                                                         "max": {"type": "number", "value": 160}}}},
                                          "bold": False, "italic": False, "strikethrough": False, "fields": [fb("ctr_index")]}],
              "note_display": "hover", "note_state": "collapsed",
              "note_text": "100 * clicks / clicks expected at each client × publisher × month CTR. 130 = 30% more clicks than that client's baseline on that publisher.",
              "row": r, "col": 0, "width": 24, "height": 8})
    r += 8
    E.append(section("sec_quad", 2, "Where to move budget",
                     "Dot = creative · x = spend share vs fair share of its peer group (100 = even split) · y = CTR index · lines at 100", r)); r += 2
    E.append({"name": "quadrant", "title": "Budget quadrants", "model": MODEL, "explore": S, "type": "looker_scatter",
              "fields": [s("ad_name"), s("avg_spend_share_index_point"), s("avg_ctr_index_point"), s("total_spend")],
              "filters": {s("is_ranked"): "Yes", s("peer_creatives"): ">=2", s("spend"): ">0"}, "sorts": [s("total_spend") + " desc"], "limit": 500,
              "size_by_field": s("total_spend"), "hidden_fields": [s("ad_name")], "listen": LS,
              "series_colors": {s("avg_ctr_index_point"): ORANGE}, "point_style": "circle", "show_view_names": False,
              "x_axis_label": "Spend share index (100 = fair share)", "x_axis_scale": "auto",
              "y_axes": [{"label": "CTR index", "orientation": "left", "series": [{"id": s("avg_ctr_index_point")}], "type": "linear"}],
              "reference_lines": [{"reference_type": "line", "line_value": "100", "range_start": "max", "range_end": "min",
                                   "margin_top": "deviation", "margin_value": "mean", "margin_bottom": "deviation",
                                   "label_position": "right", "color": INK, "label": "Peer average"}],
              "note_display": "hover", "note_state": "collapsed",
              "note_text": "Top-left: under-funded winners (scale). Top-right: workhorses (protect, watch fatigue). Bottom-left: low-cost tests (let them finish). Bottom-right: budget leaks (refresh or cut).",
              "row": r, "col": 0, "width": 15, "height": 10})
    E.append({"name": "quadrant_table", "title": "Quadrant totals", "model": MODEL, "explore": S, "type": "looker_grid",
              "fields": [s("budget_quadrant"), s("creatives"), s("total_spend"), s("avg_ctr_index")],
              "filters": {s("is_ranked"): "Yes", s("budget_quadrant"): "-NULL"}, "sorts": [s("total_spend") + " desc"], "listen": LS,
              "show_view_names": False, "table_theme": "white", "header_background_color": INK, "header_font_color": "#FFFFFF",
              "header_font_size": "12", "rows_font_size": "12",
              "row": r, "col": 15, "width": 9, "height": 5})
    E.append(text("quadrant_legend", (
        '<div style="font-family:Inter,system-ui,sans-serif;font-size:12.5px;line-height:1.6;color:#3A3A3D;padding:4px 6px">'
        f'<div><b style="color:{GOOD}">Under-funded winners</b> · high index, low spend share → <b>scale</b></div>'
        f'<div><b style="color:{INK}">Workhorses</b> · high index, high spend → protect, watch fatigue</div>'
        f'<div><b style="color:{MUTED}">Low-cost tests</b> · low index, low spend → let tests finish</div>'
        f'<div><b style="color:{BAD}">Budget leaks</b> · low index, high spend → refresh or cut</div></div>'), r + 5, 15, 9, 5))
    r += 10
    E.append(section("sec_league", 3, "Format league table",
                     "One row per publisher × format · indices are actual vs expected across clients · hidden under 2 clients or 10 creatives", r)); r += 2
    E.append({"name": "league", "title": "Format league table", "model": MODEL, "explore": FB, "type": "looker_grid",
              "fields": [fb("publisher"), fb("creative_format"), fb("clients"), fb("creatives"), fb("total_spend"),
                         fb("ctr_index"), fb("vcr_index"), fb("cpm_efficiency")],
              "filters": {fb("is_known_format"): "Yes", fb("clients"): ">=2", fb("creatives"): ">=10"},
              "sorts": [fb("total_spend") + " desc"], "listen": LB,
              "dynamic_fields": [{"table_calculation": "spend_share", "label": "Spend share",
                                  "expression": f"${{{fb('total_spend')}}} / sum(${{{fb('total_spend')}}})", "value_format_name": "percent_1",
                                  "_kind_hint": "measure", "_type_hint": "number"}],
              "hidden_fields": [fb("total_spend")],
              "series_labels": {fb("ctr_index"): "CTR index", fb("vcr_index"): "VCR index", fb("cpm_efficiency"): "CPM efficiency"},
              "show_view_names": False, "table_theme": "white", "header_background_color": INK, "header_font_color": "#FFFFFF",
              "header_font_size": "12", "rows_font_size": "12",
              "row": r, "col": 0, "width": 24, "height": 8})
    F = [
        {"name": "Benchmark window", "title": "Benchmark window", "type": "field_filter", "default_value": "90 days", "allow_multiple_values": True, "required": False,
         "ui_config": {"type": "relative_timeframes", "display": "inline", "options": []},
         "model": MODEL, "explore": FB, "field": fb("date_filter")},
        dim_filter("Client", "Client", "creative_performance", b("client")),
        dim_filter("Media Channel", "Media channel", "creative_performance", b("media_channel")),
    ]
    return F, E


# ======================================================================== 4. Geo

def geo():
    L = {"Date": g("date_date"), "Client": g("client"), "Publisher": g("publisher"),
         "Conversion Type": g("conversion_type_select"), "Country": g("country"), "Location Type": g("location_type")}
    GRID = {"show_view_names": False, "table_theme": "white", "header_background_color": INK, "header_font_color": "#FFFFFF",
            "header_font_size": "12", "rows_font_size": "12", "truncate_column_names": False}
    SPEND_BAR = {g("total_spend"): {"is_active": True, "palette": {"palette_id": "dept-orange", "collection_id": "custom",
                                                                    "custom_colors": ["#FFE2D6", ORANGE]}}}
    E = []
    E.append(header("Where creatives deliver", "Geo · country and US state",
                    "Which countries and states take the spend, and where does each creative work best?",
                    "Source: CrossClient_Geo_Mockup_Looker_dtable · not in this tab: LinkedIn and Reddit (no geo reporting), "
                    "Microsoft PMax (~14% of Microsoft spend) and ~1% of Google spend · The Trade Desk is indicative · "
                    "so totals are a little below the Overview tab"))
    r = 5
    K = [("g_spend", "Spend with geo", "total_spend", "USD spend in the geo table for the filters. Lower than Overview: see the coverage notes in the header."),
         ("g_countries", "Countries with spend", "countries", "Distinct countries (Unknown left out)."),
         ("g_states", "US states with spend", "us_states", "Only publishers that report US states (Google, Meta, DV360, Microsoft, TTD)."),
         ("g_unknown", "Spend with unknown country", "share_spend_unknown_country", "Share of geo spend the publisher could not place in a country.")]
    for i, (n, t, m, note) in enumerate(K):
        E.append(kpi(n, t, [g(m)], L, r, 6 * i, note, explore="creative_geo", comparison=False))
    r += 3
    E.append(section("sec_maps", 1, "Spend by country and US state", "Darker = more spend · hover for CTR and CPA", r)); r += 2
    mapbase = {"model": MODEL, "explore": "creative_geo", "type": "looker_geo_choropleth", "listen": L,
               "map_plot_mode": "points", "heatmap_gridlines": False, "quantize_colors": False,
               "colors": ["#FFE2D6", "#FFB899", ORANGE, "#B8360A"], "outer_border_color": "#FFFFFF", "inner_border_color": "#FFFFFF"}
    E.append({"name": "map_country", "title": "Spend by country", **mapbase, "map": "world",
              "fields": [g("country"), g("total_spend"), g("ctr"), g("cpa")], "sorts": [g("total_spend") + " desc"], "limit": 500,
              "filters": {g("country"): "-Unknown"}, "row": r, "col": 0, "width": 12, "height": 9})
    E.append({"name": "map_state", "title": "Spend by US state", **mapbase, "map": "usa",
              "fields": [g("state"), g("total_spend"), g("ctr"), g("cpa")], "sorts": [g("total_spend") + " desc"], "limit": 60,
              "filters": {g("state"): "-NULL"}, "row": r, "col": 12, "width": 12, "height": 9})
    r += 9
    E.append(section("sec_geo_table", 2, "Geo league table",
                     "One row per country (US split by state where reported) · sorted by spend", r)); r += 2
    E.append({"name": "geo_table", "title": "Geo league table", "model": MODEL, "explore": "creative_geo", "type": "looker_grid",
              "fields": [g("geo"), g("total_spend"), g("total_impressions"), g("ctr"), g("cpm"), g("conversions"), g("cpa"),
                         g("active_creatives")],
              "sorts": [g("total_spend") + " desc"], "limit": 100, "listen": L, **GRID,
              "series_cell_visualizations": SPEND_BAR, "show_row_numbers": True,
              "row": r, "col": 0, "width": 14, "height": 10})
    E.append({"name": "geo_publisher", "title": "Spend by country × publisher", "model": MODEL, "explore": "creative_geo",
              "type": "looker_bar", "fields": [g("country"), g("publisher"), g("total_spend")], "pivots": [g("publisher")],
              "sorts": [g("total_spend") + " desc 0", g("publisher")], "limit": 12, "listen": L,
              "filters": {g("country"): "-Unknown"}, "stacking": "normal", "show_value_labels": False,
              "series_colors": series(PUBLISHERS, g("total_spend")), "show_view_names": False, "legend_position": "center",
              "x_axis_gridlines": False, "y_axis_gridlines": True,
              "row": r, "col": 14, "width": 10, "height": 10})
    r += 10
    E.append(section("sec_geo_creatives", 3, "Best creatives per geo",
                     "Each creative's spend, CTR and CPA in each country / state · use it to localise briefs", r)); r += 2
    E.append({"name": "geo_creatives", "title": "Creatives by geo", "model": MODEL, "explore": "creative_geo", "type": "looker_grid",
              "fields": [g("geo"), "creative_attributes.ad_name", g("publisher"), "creative_attributes.creative_format",
                         g("total_spend"), g("total_impressions"), g("ctr"), g("conversions"), g("cpa")],
              "filters": {g("total_impressions"): ">=1000"},
              "sorts": [g("total_spend") + " desc"], "limit": 200, "listen": L, **GRID,
              "series_labels": {"creative_attributes.ad_name": "Creative", "creative_attributes.creative_format": "Format"},
              "series_cell_visualizations": SPEND_BAR,
              "note_display": "hover", "note_state": "collapsed",
              "note_text": "Rows with at least 1,000 impressions. Creative name and format come from the main creative table (same Ad Key).",
              "row": r, "col": 0, "width": 24, "height": 12})
    F = [
        dim_filter("Country", "Country", "creative_geo", g("country")),
        dim_filter("Location Type", "Location type (Google)", "creative_geo", g("location_type"), ui="dropdown_menu", allow_multiple=False),
    ]
    return F, E


# ======================================================================== 5. Fatigue (CFI)

def fatigue():
    L = {"CFI Geo Level": c("geo_level"), "CFI As-of Date": c("as_of_filter"), "Client": c("client"), "Publisher": c("publisher"),
         "Fatigue Level": c("fatigue_level"), "Recommended Action": c("recommended_action"), "Min Spend L7D": c("spend_l7_value"),
         "Geo": c("geo_value")}
    GRID = {"show_view_names": False, "table_theme": "white", "header_background_color": INK, "header_font_color": "#FFFFFF",
            "header_font_size": "12", "rows_font_size": "12", "truncate_column_names": False}
    E = []
    E.append(header("Creative fatigue", "Creative Fatigue Index (CFI) · last 7 days vs days 8-35",
                    "Which creatives are wearing out, where, and what to do about it?",
                    "CFI = 35% frequency (proxy until reach lands) + 30% CTR decline + 20% CPM increase + 15% CPA increase · "
                    "0-100, only the worse direction counts · Low &lt; 40 · Medium 40-70 · High ≥ 70 · "
                    "<b style=\"color:#fff\">*</b> partial (a component missing) · — no data"))
    r = 5
    K = [("f_cfi", "CFI (spend-weighted)", "cfi_weighted", INK, "Average CFI of scored creatives, weighted by Spend L7D."),
         ("f_high", "High fatigue creatives", "high_creatives", BAD, "CFI ≥ 70: refresh required next sprint."),
         ("f_high_spend", "Share of L7D spend on High", "share_spend_high", BAD, "Share of scored L7D spend sitting on High-fatigue creatives."),
         ("f_insuff", "Insufficient data", "insufficient_creatives", MUTED, "Below the volume floor (L7D spend $100 / 5,000 impressions / 4 active days; baseline $400 / 20,000 / 14 days).")]
    for i, (n, t, m, col, note) in enumerate(K):
        e = kpi(n, t, [c(m)], L, r, 6 * i, note, explore="creative_fatigue", comparison=False, color=col)
        if m == "cfi_weighted":
            e["fields"] = [c("cfi_weighted"), c("any_partial")]
            e["hidden_fields"] = [c("any_partial")]
        E.append(e)
    r += 3
    E.append(section("sec_matrix", 1, "Geo × platform fatigue matrix",
                     "Cell = spend-weighted CFI · red ≥ 70 · amber 40-70 · green &lt; 40 · * partial · blank = no scored creative", r)); r += 2
    E.append({"name": "matrix", "title": "Geo × platform fatigue matrix", "model": MODEL, "explore": "creative_fatigue", "type": "looker_grid",
              "fields": [c("geo_value"), c("publisher"), c("cfi_weighted"), c("any_partial"), c("spend_l7")],
              "pivots": [c("publisher")], "hidden_fields": [c("any_partial")], "filters": {c("spend_l7"): ">=50"},
              "sorts": [c("spend_l7") + " desc 0", c("publisher")], "limit": 50, "column_limit": 10, "listen": L, **GRID,
              "show_totals": True, "show_row_totals": True,
              "series_labels": {c("geo_value"): "Geo", c("cfi_weighted"): "CFI", c("spend_l7"): "Spend L7D"},
              "note_display": "hover", "note_state": "collapsed",
              "note_text": "Rows sorted by L7D spend. Row total column = the geo across all platforms. Spend L7D sits next to each CFI so a red cell with tiny spend reads as low priority.",
              "row": r, "col": 0, "width": 24, "height": 9})
    r += 9
    E.append(section("sec_top", 2, "Top 10 refresh priorities",
                     "Sorted by fatigue level, then CFI, then L7D spend · Main driver = the component adding the most points", r)); r += 2
    E.append({"name": "top10", "title": "Top 10 refresh priorities", "model": MODEL, "explore": "creative_fatigue", "type": "looker_grid",
              "fields": [c("publisher"), c("geo_value"), c("campaign"), c("ad_name"), c("fatigue_level"), c("recommended_action"),
                         c("cfi_score"), c("cfi_partial"), c("spend_l7"), c("main_driver"), c("grain"), c("level_rank")],
              "hidden_fields": [c("cfi_partial"), c("level_rank")],
              "filters": {c("has_score"): "Yes"},
              "sorts": [c("level_rank") + " desc", c("cfi_score") + " desc", c("spend_l7") + " desc"], "limit": 10, "listen": L, **GRID,
              "show_row_numbers": True,
              "series_labels": {c("publisher"): "Platform", c("geo_value"): "Geo", c("ad_name"): "Creative / Ad", c("cfi_score"): "CFI",
                                c("spend_l7"): "Spend L7D"},
              "row": r, "col": 0, "width": 24, "height": 8})
    r += 8
    E.append(section("sec_why", 3, "Why they are fatigued",
                     "Component scores 0-100 for the 25 most fatigued creatives · raw changes next to them", r)); r += 2
    E.append({"name": "components", "title": "CFI components", "model": MODEL, "explore": "creative_fatigue", "type": "looker_grid",
              "fields": [c("ad_name"), c("publisher"), c("geo_value"), c("cfi_score"), c("cfi_partial"), c("s_freq"), c("s_ctr"), c("s_cpm"), c("s_cpa"),
                         c("freq_pct"), c("ctr_l7"), c("ctr_b"), c("cpm_pct"), c("cpa_pct"), c("freq_source"), c("spend_l7")],
              "hidden_fields": [c("cfi_partial")],
              "filters": {c("has_score"): "Yes"}, "sorts": [c("cfi_score") + " desc"], "limit": 25, "listen": L, **GRID,
              "series_labels": {c("ad_name"): "Creative / Ad", c("cfi_score"): "CFI", c("s_freq"): "Freq.", c("s_ctr"): "CTR ↓",
                                c("s_cpm"): "CPM ↑", c("s_cpa"): "CPA ↑", c("freq_pct"): "Impr/day growth"},
              "enable_conditional_formatting": True, "conditional_formatting_include_totals": False, "conditional_formatting_include_nulls": False,
              "conditional_formatting": [{"type": "along a scale...", "value": None, "background_color": None, "font_color": None,
                                          "color_application": {"collection_id": "custom", "custom": {"id": "dept-fatigue", "label": "Fatigue",
                                              "type": "continuous", "stops": [{"color": "#FFFFFF", "offset": 0}, {"color": "#FCEFD6", "offset": 50},
                                                                               {"color": "#F4B4A6", "offset": 100}]},
                                                                "options": {"steps": 5, "constraints": {"min": {"type": "number", "value": 0},
                                                                                                         "max": {"type": "number", "value": 100}}}},
                                          "bold": False, "italic": False, "strikethrough": False,
                                          "fields": [c("s_freq"), c("s_ctr"), c("s_cpm"), c("s_cpa")]}],
              "note_display": "hover", "note_state": "collapsed",
              "note_text": "Frequency is a proxy until reach is delivered: growth in the creative's daily impressions while its campaign's delivery is flat (full weight) or growing (half). Search publishers have no frequency component.",
              "row": r, "col": 0, "width": 24, "height": 10})
    r += 10
    E.append({"name": "levels", "title": "Creatives and L7D spend by fatigue level", "model": MODEL, "explore": "creative_fatigue",
              "type": "looker_bar", "fields": [c("fatigue_level"), c("spend_l7"), c("level_rank")], "hidden_fields": [c("level_rank")],
              "sorts": [c("level_rank") + " desc"], "listen": L, "show_value_labels": True, "label_density": 25,
              "series_colors": {c("spend_l7"): ORANGE}, "show_view_names": False, "x_axis_gridlines": False, "y_axis_gridlines": False,
              "row": r, "col": 0, "width": 12, "height": 6})
    E.append(text("cfi_method", (
        '<div style="font-family:Inter,system-ui,sans-serif;font-size:12.5px;line-height:1.6;color:#3A3A3D;padding:6px 8px">'
        '<b>How the CFI is built</b><br>'
        'Each creative × platform × geo is compared with itself: last 7 days vs days 8-35. Only the worse direction counts. '
        'A 50% worse frequency, CTR or CPM (100% for CPA) scores 100.<br>'
        'Missing component (too few clicks or conversions): its weight is spread over the others and the score gets a *.<br>'
        'Below the volume floor: Insufficient data, never 0.<br>'
        f'<b style="color:{BAD}">High ≥ 70</b> refresh required next sprint · <b style="color:#9A6512">Medium 40-70</b> add to next creative brief · '
        f'<b style="color:{GOOD}">Low &lt; 40</b> no refresh needed.<br>'
        'Geo level: Country / US state use the geo table (no LinkedIn, Reddit); All geos uses the main table.</div>'), r, 12, 12, 6))
    F = [
        {"name": "CFI Geo Level", "title": "CFI geo level", "type": "field_filter", "default_value": "country", "allow_multiple_values": False,
         "required": False, "ui_config": {"type": "button_toggles", "display": "inline"},
         "model": MODEL, "explore": "creative_fatigue", "field": c("geo_level")},
        {"name": "CFI As-of Date", "title": "CFI as-of date (empty = latest)", "type": "field_filter", "default_value": "", "allow_multiple_values": False,
         "required": False, "ui_config": {"type": "day_picker", "display": "popover"},
         "model": MODEL, "explore": "creative_fatigue", "field": c("as_of_filter")},
        dim_filter("Geo", "Geo", "creative_fatigue", c("geo_value")),
        dim_filter("Fatigue Level", "Fatigue level", "creative_fatigue", c("fatigue_level"), ui="checkboxes"),
        dim_filter("Recommended Action", "Recommended action", "creative_fatigue", c("recommended_action")),
        {"name": "Min Spend L7D", "title": "Min spend L7D", "type": "field_filter", "default_value": "", "allow_multiple_values": True,
         "required": False, "ui_config": {"type": "range_slider", "display": "popover", "options": {"min": 0, "max": 10000}},
         "model": MODEL, "explore": "creative_fatigue", "field": c("spend_l7_value")},
    ]
    return F, E


# ======================================================================== 6. App

def app():
    E = [{"name": "creative_pulse_app", "title": "DEPT Creative Pulse", "title_hidden": True, "type": "extension",
          "extension_id": f"{MODEL}::dept_creative_pulse", "row": 0, "col": 0, "width": 24, "height": 64}]
    write("creative_pulse", "DEPT · Creative Pulse",
          "The Creative Pulse data app (Looker extension) in one tile: overview, creative detail and cross-client benchmarks.", [], E)
    E = [{"name": "reporting_suite_creative_app", "title": "Reporting Suite · Creative", "title_hidden": True, "type": "extension",
          "extension_id": f"{MODEL}::reporting_suite_creative", "row": 0, "col": 0, "width": 24, "height": 64}]
    write("reporting_suite_creative", "Reporting Suite · Creative",
          "The Reporting Suite · Creative Data App (Checkr Reporting Suite look) in one tile: overview, leaderboard, creative detail, benchmarks, data health.", [], E)
    E = [{"name": "creative_compass_app", "title": "DEPT · Creative Compass", "title_hidden": True, "type": "extension",
          "extension_id": f"{MODEL}::dept_creative_compass", "row": 0, "col": 0, "width": 24, "height": 64}]
    write("creative_compass", "DEPT · Creative Compass",
          "Question-led creative app (DEPT Cross-Client Pulse look): are creatives earning their spend, winners and leaks, fatigue, where, pipeline and data health.", [], E)


def dashboard():
    """One dashboard, five tabs (Looker 26.4+, newspaper layout).

    Rows are kept globally increasing across tabs, so the layout is valid whether
    Looker positions tiles per tab or across the whole dashboard (tiles float up).
    Filters that reach no tile on a tab are hidden there by Looker, so the Creative
    picker only shows on Creative detail and the Benchmark window only on Benchmarks.
    """
    tabs = [("Overview", "ov", overview), ("Creative detail", "cd", detail), ("Benchmarks", "bm", benchmarks), ("Geo", "geo", geo), ("Fatigue", "cfi", fatigue)]
    filters, elements, offset = [], [], 0
    for tab, prefix, build in tabs:
        F, E = build()
        bottom = 0
        for e in E:
            e = dict(e)
            e["name"] = f"{prefix}_{e['name']}"
            e["row"] = e["row"] + offset
            bottom = max(bottom, e["row"] + e["height"])
            elements.append({"tab_name": tab, **e})
        offset = bottom
        for f in F:
            if f["name"] not in [x["name"] for x in filters]:
                filters.append(f)
    write("creative_dashboard", "Cross-Client Creative Performance",
          "Which creatives earn their spend, on which publishers, in which formats. Tabs: Overview, Creative detail, Benchmarks, Geo, Fatigue.",
          filters, elements, tabs=[t[0] for t in tabs])


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for old in ("creative_overview", "creative_detail", "creative_benchmarks"):
        (OUT / f"{old}.dashboard.lookml").unlink(missing_ok=True)
    dashboard()
    app()
