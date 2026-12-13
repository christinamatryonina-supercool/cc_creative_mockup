---
- dashboard: creative_dashboard
  title: "Cross-Client Creative Performance"
  description: "Which creatives earn their spend, on which publishers, in which formats. Tabs: Overview, Creative detail, Benchmarks, Geo, Fatigue."
  layout: newspaper
  preferred_viewer: dashboards-next
  crossfilter_enabled: false
  auto_run: true
  refresh: 12 hours
  tabs:
  - name: "Overview"
    label: "Overview"
  - name: "Creative detail"
    label: "Creative detail"
  - name: "Benchmarks"
    label: "Benchmarks"
  - name: "Geo"
    label: "Geo"
  - name: "Fatigue"
    label: "Fatigue"
  elements:
  - tab_name: "Overview"
    name: "ov_header"
    type: "text"
    title_text: ""
    body_text: "<div style=\"font-family:Inter,system-ui,sans-serif;background:#111111;color:#fff;border-radius:14px;padding:14px 22px;border-left:6px solid #FF5A1F\"><div style=\"font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#FF5A1F;font-weight:800\">Cross-client creative performance</div><div style=\"font-size:26px;font-weight:800;margin-top:4px\">Creative overview</div><div style=\"font-size:14px;color:#D8D5D0;margin-top:4px\">Which creatives earn their spend, on which publishers, in which formats.</div><div style=\"font-size:12px;color:#9A948D;margin-top:8px\">Source: CrossClient_Creative_Mockup_Looker_dtable · refreshed daily · spend in USD (Meta & Reddit counted as USD) · conversions = each client's primary conversion unless you pick a Conversion Type · click a creative, then the <b style=\"color:#fff\">Creative detail</b> tab · <a href=\"/extensions/cc_creative_mockup::dept_creative_pulse/\" style=\"color:#FF5A1F\">Open the Creative Pulse app →</a></div></div>"
    row: 0
    col: 0
    width: 24
    height: 5
  - tab_name: "Overview"
    name: "ov_sec_kpi"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">1</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Headline numbers</span><span style=\"font-size:12.5px;color:#77726C\">Selected period vs the same number of days just before</span></div>"
    row: 5
    col: 0
    width: 24
    height: 2
  - tab_name: "Overview"
    name: "ov_kpi_spend"
    title: "Spend (USD)"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.total_spend_cur", "cross_client_creative_mockup_looker_dtable.total_spend_prev"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 7
    col: 0
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#FF5A1F"
    show_single_value_title: true
    single_value_title: "Spend (USD)"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "SUM(Cost) of USD accounts (Currency Status USD or NOT DESCRIBED)."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs previous period"
    show_comparison_label: true
    comparison_reverse_colors: false
  - tab_name: "Overview"
    name: "ov_kpi_impr"
    title: "Impressions"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.total_impressions_cur", "cross_client_creative_mockup_looker_dtable.total_impressions_prev"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 7
    col: 6
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Impressions"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "SUM(Impressions), delivery rows."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs previous period"
    show_comparison_label: true
    comparison_reverse_colors: false
  - tab_name: "Overview"
    name: "ov_kpi_ctr"
    title: "CTR"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.ctr_cur", "cross_client_creative_mockup_looker_dtable.ctr_prev"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 7
    col: 12
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CTR"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "SUM(Clicks) / SUM(Impressions)."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs previous period"
    show_comparison_label: true
    comparison_reverse_colors: false
  - tab_name: "Overview"
    name: "ov_kpi_cpm"
    title: "CPM"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.cpm_cur", "cross_client_creative_mockup_looker_dtable.cpm_prev"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 7
    col: 18
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CPM"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "1,000 x Spend / Impressions. Lower is better."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs previous period"
    show_comparison_label: true
    comparison_reverse_colors: true
  - tab_name: "Overview"
    name: "ov_kpi_vcr"
    title: "Video completion rate"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.vcr_cur", "cross_client_creative_mockup_looker_dtable.vcr_prev"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 10
    col: 0
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Video completion rate"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "SUM(Video Completions) / SUM(Video Starts, or Impressions where starts are not reported). Video rows only."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs previous period"
    show_comparison_label: true
    comparison_reverse_colors: false
  - tab_name: "Overview"
    name: "ov_kpi_conv"
    title: "Conversions"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.selected_conversions_cur", "cross_client_creative_mockup_looker_dtable.selected_conversions_prev"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 10
    col: 6
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Conversions"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Selected Conversion Type, or each client x publisher's primary conversion. Different types are never added up."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs previous period"
    show_comparison_label: true
    comparison_reverse_colors: false
  - tab_name: "Overview"
    name: "ov_kpi_cpa"
    title: "CPA"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.cpa_cur", "cross_client_creative_mockup_looker_dtable.cpa_prev"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 10
    col: 12
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CPA"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Spend / Conversions, same conversion type only. Lower is better."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs previous period"
    show_comparison_label: true
    comparison_reverse_colors: true
  - tab_name: "Overview"
    name: "ov_kpi_active"
    title: "Active creatives"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.active_creatives_cur", "cross_client_creative_mockup_looker_dtable.active_creatives_prev"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 10
    col: 18
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Active creatives"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Distinct Ad Keys with impressions > 0."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs previous period"
    show_comparison_label: true
    comparison_reverse_colors: false
  - tab_name: "Overview"
    name: "ov_sec_trend"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">2</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Spend and efficiency by week</span><span style=\"font-size:12.5px;color:#77726C\">One colour per publisher · switch the line with the Trend Metric filter</span></div>"
    row: 13
    col: 0
    width: 24
    height: 2
  - tab_name: "Overview"
    name: "ov_spend_by_week"
    title: "Spend by week, per publisher"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "looker_column"
    fields: ["cross_client_creative_mockup_looker_dtable.date_week", "cross_client_creative_mockup_looker_dtable.publisher", "cross_client_creative_mockup_looker_dtable.total_spend"]
    pivots: ["cross_client_creative_mockup_looker_dtable.publisher"]
    fill_fields: ["cross_client_creative_mockup_looker_dtable.date_week"]
    sorts: ["cross_client_creative_mockup_looker_dtable.date_week", "cross_client_creative_mockup_looker_dtable.publisher"]
    filters: {"cross_client_creative_mockup_looker_dtable.period": "Current"}
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    stacking: "normal"
    show_value_labels: false
    legend_position: "center"
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    point_style: "none"
    series_colors: {"Google Ads - cross_client_creative_mockup_looker_dtable.total_spend": "#1E1E1E", "Meta - cross_client_creative_mockup_looker_dtable.total_spend": "#7B5BE3", "LinkedIn - cross_client_creative_mockup_looker_dtable.total_spend": "#3D7BD9", "Microsoft Ads - cross_client_creative_mockup_looker_dtable.total_spend": "#2FB5BA", "DV360 - cross_client_creative_mockup_looker_dtable.total_spend": "#B5C665", "The Trade Desk - cross_client_creative_mockup_looker_dtable.total_spend": "#56BBE5", "Reddit - cross_client_creative_mockup_looker_dtable.total_spend": "#E7A33E"}
    y_axes: [{"label": "Spend (USD)", "orientation": "left", "showLabels": true, "showValues": true, "valueFormat": "$#,##0,\"K\""}]
    x_axis_label: ""
    show_x_axis_label: false
    limit_displayed_rows: false
    column_spacing_ratio: 0.2
    row: 15
    col: 0
    width: 12
    height: 8
  - tab_name: "Overview"
    name: "ov_trend_by_week"
    title: "Trend metric by week, per publisher"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "looker_line"
    fields: ["cross_client_creative_mockup_looker_dtable.date_week", "cross_client_creative_mockup_looker_dtable.publisher", "cross_client_creative_mockup_looker_dtable.trend_value"]
    pivots: ["cross_client_creative_mockup_looker_dtable.publisher"]
    fill_fields: ["cross_client_creative_mockup_looker_dtable.date_week"]
    sorts: ["cross_client_creative_mockup_looker_dtable.date_week", "cross_client_creative_mockup_looker_dtable.publisher"]
    filters: {"cross_client_creative_mockup_looker_dtable.period": "Current"}
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select", "Trend Metric": "cross_client_creative_mockup_looker_dtable.trend_metric"}
    interpolation: "monotone"
    point_style: "circle"
    show_value_labels: false
    legend_position: "center"
    show_view_names: false
    y_axis_gridlines: true
    series_colors: {"Google Ads - cross_client_creative_mockup_looker_dtable.trend_value": "#1E1E1E", "Meta - cross_client_creative_mockup_looker_dtable.trend_value": "#7B5BE3", "LinkedIn - cross_client_creative_mockup_looker_dtable.trend_value": "#3D7BD9", "Microsoft Ads - cross_client_creative_mockup_looker_dtable.trend_value": "#2FB5BA", "DV360 - cross_client_creative_mockup_looker_dtable.trend_value": "#B5C665", "The Trade Desk - cross_client_creative_mockup_looker_dtable.trend_value": "#56BBE5", "Reddit - cross_client_creative_mockup_looker_dtable.trend_value": "#E7A33E"}
    show_null_points: false
    note_display: "hover"
    note_state: "collapsed"
    note_text: "CTR, CPM, VCR or CPA (Trend Metric filter). A publisher without video shows no VCR line."
    row: 15
    col: 12
    width: 12
    height: 8
  - tab_name: "Overview"
    name: "ov_sec_mix"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">3</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Where formats are tested</span><span style=\"font-size:12.5px;color:#77726C\">Spend mix by creative format, per publisher · and what the signals say</span></div>"
    row: 23
    col: 0
    width: 24
    height: 2
  - tab_name: "Overview"
    name: "ov_format_mix"
    title: "Spend mix by creative format"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "looker_bar"
    fields: ["cross_client_creative_mockup_looker_dtable.publisher", "cross_client_creative_mockup_looker_dtable.creative_format_group", "cross_client_creative_mockup_looker_dtable.total_spend"]
    pivots: ["cross_client_creative_mockup_looker_dtable.creative_format_group"]
    sorts: ["cross_client_creative_mockup_looker_dtable.publisher", "cross_client_creative_mockup_looker_dtable.creative_format_group"]
    filters: {"cross_client_creative_mockup_looker_dtable.period": "Current"}
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    stacking: "percent"
    show_value_labels: false
    legend_position: "center"
    show_view_names: false
    series_colors: {"Text / Search - cross_client_creative_mockup_looker_dtable.total_spend": "#1E1E1E", "Video - cross_client_creative_mockup_looker_dtable.total_spend": "#FF5A1F", "Image / Static - cross_client_creative_mockup_looker_dtable.total_spend": "#3D7BD9", "Carousel / Collection - cross_client_creative_mockup_looker_dtable.total_spend": "#7B5BE3", "HTML5 / Rich media - cross_client_creative_mockup_looker_dtable.total_spend": "#2FB5BA", "Audio - cross_client_creative_mockup_looker_dtable.total_spend": "#B5C665", "Performance Max (mixed) - cross_client_creative_mockup_looker_dtable.total_spend": "#8C8681", "Other / Unknown - cross_client_creative_mockup_looker_dtable.total_spend": "#D7D2CE"}
    y_axes: [{"orientation": "bottom", "showLabels": false, "showValues": true, "valueFormat": "0%"}]
    note_display: "hover"
    note_state: "collapsed"
    note_text: "100% stacked spend per publisher. A thin bar = a format that is barely tested there. 'Other / Unknown' = format not mapped yet."
    row: 25
    col: 0
    width: 16
    height: 8
  - tab_name: "Overview"
    name: "ov_sig_scale"
    title: "Creatives to scale"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.scale_creatives"]
    listen: {"Date": "creative_scorecard.date_filter", "Client": "creative_scorecard.client_filter", "Publisher": "creative_scorecard.publisher_filter", "Media Channel": "creative_scorecard.channel_filter", "Creative Format": "creative_scorecard.format_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 25
    col: 16
    width: 4
    height: 4
    custom_color_enabled: true
    custom_color: "#1C8C5E"
    show_single_value_title: true
    single_value_title: "Creatives to scale"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "CTR index >= 120 and spend share below fair share of its peer group."
    show_comparison: false
  - tab_name: "Overview"
    name: "ov_sig_fatigue"
    title: "Fatigued creatives"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.fatigued_creatives"]
    listen: {"Date": "creative_scorecard.date_filter", "Client": "creative_scorecard.client_filter", "Publisher": "creative_scorecard.publisher_filter", "Media Channel": "creative_scorecard.channel_filter", "Creative Format": "creative_scorecard.format_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 25
    col: 20
    width: 4
    height: 4
    custom_color_enabled: true
    custom_color: "#D2452A"
    show_single_value_title: true
    single_value_title: "Fatigued creatives"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "CTR in the last 7 days of the period 30%+ below its first 7 days live."
    show_comparison: false
  - tab_name: "Overview"
    name: "ov_sig_watch"
    title: "Creatives to watch"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.watch_creatives"]
    listen: {"Date": "creative_scorecard.date_filter", "Client": "creative_scorecard.client_filter", "Publisher": "creative_scorecard.publisher_filter", "Media Channel": "creative_scorecard.channel_filter", "Creative Format": "creative_scorecard.format_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 29
    col: 16
    width: 4
    height: 4
    custom_color_enabled: true
    custom_color: "#E7A33E"
    show_single_value_title: true
    single_value_title: "Creatives to watch"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "CTR index below 80 against peers."
    show_comparison: false
  - tab_name: "Overview"
    name: "ov_sig_spend"
    title: "Spend on watch + fatigue"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.spend_on_watch"]
    listen: {"Date": "creative_scorecard.date_filter", "Client": "creative_scorecard.client_filter", "Publisher": "creative_scorecard.publisher_filter", "Media Channel": "creative_scorecard.channel_filter", "Creative Format": "creative_scorecard.format_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 29
    col: 20
    width: 4
    height: 4
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Spend on watch + fatigue"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Spend on creatives flagged Watch or Fatigue: review these first."
    show_comparison: false
  - tab_name: "Overview"
    name: "ov_sec_board"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">4</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Creative leaderboard</span><span style=\"font-size:12.5px;color:#77726C\">Sorted by spend · ranked with ≥ 1,000 impressions · index 100 = peer average (same client × publisher × format) · click a creative for its detail</span></div>"
    row: 33
    col: 0
    width: 24
    height: 2
  - tab_name: "Overview"
    name: "ov_leaderboard"
    title: "Creative leaderboard"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "looker_grid"
    fields: ["creative_scorecard.ad_name", "creative_scorecard.publisher_campaign", "creative_scorecard.client", "creative_scorecard.creative_format", "creative_scorecard.days_live", "creative_scorecard.spend", "creative_scorecard.impressions", "creative_scorecard.ctr", "creative_scorecard.ctr_index", "creative_scorecard.vcr_index", "creative_scorecard.cpa", "creative_scorecard.cpa_index", "creative_scorecard.signal", "creative_scorecard.ad_key"]
    hidden_fields: ["creative_scorecard.ad_key"]
    sorts: ["creative_scorecard.spend desc"]
    limit: 100
    filters: {"creative_scorecard.is_ranked": "Yes"}
    listen: {"Date": "creative_scorecard.date_filter", "Client": "creative_scorecard.client_filter", "Publisher": "creative_scorecard.publisher_filter", "Media Channel": "creative_scorecard.channel_filter", "Creative Format": "creative_scorecard.format_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    show_view_names: false
    show_row_numbers: true
    truncate_column_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    header_text_alignment: "left"
    minimum_column_width: 70
    enable_conditional_formatting: false
    series_labels: {"creative_scorecard.ad_name": "Creative", "creative_scorecard.publisher_campaign": "Publisher · campaign", "creative_scorecard.creative_format": "Format", "creative_scorecard.cpa": "CPA (selected conv.)", "creative_scorecard.cpa_index": "CPA eff. index"}
    series_cell_visualizations: {"creative_scorecard.spend": {"is_active": true, "palette": {"palette_id": "dept-orange", "collection_id": "custom", "custom_colors": ["#FFE2D6", "#FF5A1F"]}}}
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Signal: Scale = CTR index >= 120 and spend share below peers · Fatigue = CTR down 30%+ from its first 7 days · Watch = CTR index < 80 · otherwise Hold."
    row: 35
    col: 0
    width: 24
    height: 13
  - tab_name: "Overview"
    name: "ov_sec_health"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">5</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Data health</span><span style=\"font-size:12.5px;color:#77726C\">What is in, and left out of, the numbers above</span></div>"
    row: 48
    col: 0
    width: 24
    height: 2
  - tab_name: "Overview"
    name: "ov_dq_usd"
    title: "Spend flagged USD"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.share_spend_usd_flagged"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 50
    col: 0
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Spend flagged USD"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Share of cost with Currency_Status = USD. The rest is NOT DESCRIBED (Meta, Reddit: counted as USD) or another currency (left out)."
    show_comparison: false
    filters: {"cross_client_creative_mockup_looker_dtable.period": "Current"}
  - tab_name: "Overview"
    name: "ov_dq_unknown"
    title: "Spend with unknown format"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.share_spend_unknown_format"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 50
    col: 6
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Spend with unknown format"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Share of spend where Creative_Format is Unknown or Other: those creatives cannot be benchmarked by format."
    show_comparison: false
    filters: {"cross_client_creative_mockup_looker_dtable.period": "Current"}
  - tab_name: "Overview"
    name: "ov_dq_roster"
    title: "Spend not on client roster"
    model: "cc_creative_mockup"
    explore: "creative_performance"
    type: "single_value"
    fields: ["cross_client_creative_mockup_looker_dtable.share_spend_off_roster"]
    listen: {"Date": "cross_client_creative_mockup_looker_dtable.date_filter", "Client": "cross_client_creative_mockup_looker_dtable.client", "Publisher": "cross_client_creative_mockup_looker_dtable.publisher", "Media Channel": "cross_client_creative_mockup_looker_dtable.media_channel", "Creative Format": "cross_client_creative_mockup_looker_dtable.creative_format", "Conversion Type": "cross_client_creative_mockup_looker_dtable.conversion_type_select"}
    row: 50
    col: 12
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Spend not on client roster"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Share of spend where In_Client_Roster = false."
    show_comparison: false
    filters: {"cross_client_creative_mockup_looker_dtable.period": "Current"}
  - tab_name: "Overview"
    name: "ov_dq_worst_feed"
    title: "Worst feed, days behind"
    model: "cc_creative_mockup"
    explore: "data_freshness"
    type: "single_value"
    fields: ["data_freshness.stalest_days_behind"]
    row: 50
    col: 18
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Worst feed, days behind"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "MAX(Date) by publisher and source, compared with today."
  - tab_name: "Overview"
    name: "ov_freshness"
    title: "Freshest date per publisher"
    model: "cc_creative_mockup"
    explore: "data_freshness"
    type: "looker_grid"
    fields: ["data_freshness.publisher", "data_freshness.feed_type", "data_freshness.source", "data_freshness.first_date", "data_freshness.max_date", "data_freshness.days_behind", "data_freshness.rows"]
    sorts: ["data_freshness.days_behind desc"]
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    row: 53
    col: 0
    width: 24
    height: 6
  - tab_name: "Creative detail"
    name: "cd_header"
    type: "text"
    title_text: ""
    body_text: "<div style=\"font-family:Inter,system-ui,sans-serif;background:#111111;color:#fff;border-radius:14px;padding:14px 22px;border-left:6px solid #FF5A1F\"><div style=\"font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#FF5A1F;font-weight:800\">Drill-down · one creative (Ad Key)</div><div style=\"font-size:26px;font-weight:800;margin-top:4px\">Creative detail</div><div style=\"font-size:14px;color:#D8D5D0;margin-top:4px\">Is this creative still working, against what, and where does it convert?</div><div style=\"font-size:12px;color:#9A948D;margin-top:8px\">Until you pick a Creative (Ad Key) in the filter above, this tab shows the top-spending creative of the period · click a creative on the Overview leaderboard to open it · same Date and Conversion Type rules</div></div>"
    row: 59
    col: 0
    width: 24
    height: 5
  - tab_name: "Creative detail"
    name: "cd_ad_preview"
    title: "Creative preview"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.ad_preview", "creative_scorecard.publisher", "creative_scorecard.creative_format", "creative_scorecard.headline", "creative_scorecard.landing_url", "creative_scorecard.body_text", "creative_scorecard.call_to_action"]
    hidden_fields: ["creative_scorecard.publisher", "creative_scorecard.creative_format", "creative_scorecard.headline", "creative_scorecard.landing_url", "creative_scorecard.body_text", "creative_scorecard.call_to_action"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    show_single_value_title: false
    show_comparison: false
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Rendered from headline, body text, CTA and landing URL. The table has no image or video URL yet."
    row: 64
    col: 0
    width: 10
    height: 7
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_attributes"
    title: "Creative attributes"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "looker_single_record"
    fields: ["creative_scorecard.ad_name", "creative_scorecard.client", "creative_scorecard.publisher", "creative_scorecard.channel", "creative_scorecard.campaign", "creative_scorecard.ad_group", "creative_scorecard.creative_format", "creative_scorecard.creative_type_raw", "creative_scorecard.live_range", "creative_scorecard.peer_group", "creative_scorecard.peer_creatives", "creative_scorecard.signal"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    show_view_names: false
    row: 64
    col: 10
    width: 14
    height: 7
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_d_spend"
    title: "Spend"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.spend"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 71
    col: 0
    width: 4
    height: 3
    custom_color_enabled: true
    custom_color: "#FF5A1F"
    show_single_value_title: true
    single_value_title: "Spend"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "USD spend in the period (Currency Code shown on the attributes card)."
    show_comparison: false
    value_format: "$#,##0"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_d_impr"
    title: "Impressions"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.impressions"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 71
    col: 4
    width: 4
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Impressions"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Delivery (Static Metrics) rows."
    show_comparison: false
    value_format: "#,##0"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_d_ctr"
    title: "CTR"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.ctr", "creative_scorecard.peer_ctr"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 71
    col: 8
    width: 4
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CTR"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "vs peer-group average (same client × publisher × format)."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs peer average"
    show_comparison_label: true
    comparison_reverse_colors: false
    value_format: "0.00%"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_d_cpm"
    title: "CPM"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.cpm", "creative_scorecard.peer_cpm"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 71
    col: 12
    width: 4
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CPM"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "vs peer-group average. Lower is better."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs peer average"
    show_comparison_label: true
    comparison_reverse_colors: true
    value_format: "$0.00"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_d_vcr"
    title: "VCR"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.vcr", "creative_scorecard.peer_vcr"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 71
    col: 16
    width: 4
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "VCR"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Video formats only. vs peer-group average."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs peer average"
    show_comparison_label: true
    comparison_reverse_colors: false
    value_format: "0.0%"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_d_cpa"
    title: "CPA"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.cpa", "creative_scorecard.peer_cpa"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 71
    col: 20
    width: 4
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CPA"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Selected (or primary) conversion type. vs peer-group average."
    show_comparison: true
    comparison_type: "change"
    comparison_label: "vs peer average"
    show_comparison_label: true
    comparison_reverse_colors: true
    value_format: "$#,##0.00"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_sec_fatigue"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">1</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Fatigue curve</span><span style=\"font-size:12.5px;color:#77726C\">CTR by days since first impression · dashed: 70% of its first-7-day CTR (fatigue line)</span></div>"
    row: 74
    col: 0
    width: 24
    height: 2
  - tab_name: "Creative detail"
    name: "cd_fatigue_curve"
    title: "CTR by days since first impression"
    model: "cc_creative_mockup"
    explore: "creative_history"
    type: "looker_line"
    fields: ["creative_life.days_since_launch", "cross_client_creative_mockup_looker_dtable.ctr", "cross_client_creative_mockup_looker_dtable.total_spend"]
    sorts: ["creative_life.days_since_launch"]
    filters: {"cross_client_creative_mockup_looker_dtable.total_impressions": ">0"}
    dynamic_fields: [{"table_calculation": "launch_ctr", "label": "First 7 days CTR", "expression": "mean(if(${creative_life.days_since_launch} < 7, ${cross_client_creative_mockup_looker_dtable.ctr}, null))", "value_format_name": "percent_2", "_kind_hint": "measure", "_type_hint": "number"}, {"table_calculation": "fatigue_line", "label": "Fatigue line (70% of launch)", "expression": "0.7 * ${launch_ctr}", "value_format_name": "percent_2", "_kind_hint": "measure", "_type_hint": "number"}, {"table_calculation": "ctr_7d", "label": "CTR (7-day rolling)", "expression": "mean(offset_list(${cross_client_creative_mockup_looker_dtable.ctr}, -6, 7))", "value_format_name": "percent_2", "_kind_hint": "measure", "_type_hint": "number"}]
    hidden_fields: ["launch_ctr"]
    listen: {"Creative": "cross_client_creative_mockup_looker_dtable.ad_key"}
    series_types: {"cross_client_creative_mockup_looker_dtable.total_spend": "column"}
    series_colors: {"cross_client_creative_mockup_looker_dtable.ctr": "#D7D2CE", "ctr_7d": "#FF5A1F", "fatigue_line": "#D2452A", "cross_client_creative_mockup_looker_dtable.total_spend": "#ECEBE8"}
    series_point_styles: {"fatigue_line": "none"}
    interpolation: "monotone"
    point_style: "none"
    y_axes: [{"label": "CTR", "orientation": "left", "series": [{"id": "cross_client_creative_mockup_looker_dtable.ctr"}, {"id": "ctr_7d"}, {"id": "fatigue_line"}], "valueFormat": "0.0%"}, {"label": "Daily spend", "orientation": "right", "series": [{"id": "cross_client_creative_mockup_looker_dtable.total_spend"}], "valueFormat": "$#,##0"}]
    x_axis_label: "Days since first impression"
    show_view_names: false
    legend_position: "center"
    row: 76
    col: 0
    width: 16
    height: 9
  - tab_name: "Creative detail"
    name: "cd_i_ctr"
    title: "CTR index"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.ctr_index"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 76
    col: 16
    width: 4
    height: 4
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CTR index"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Creative CTR / peer CTR × 100. 100 = peer average. Shown only with ≥ 1,000 impressions."
    show_comparison: false
    value_format: "0"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_i_cpm"
    title: "CPM efficiency index"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.cpm_index"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 76
    col: 20
    width: 4
    height: 4
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CPM efficiency index"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Peer CPM / creative CPM × 100. Above 100 = cheaper reach. Shown only with ≥ 1,000 impressions."
    show_comparison: false
    value_format: "0"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_i_vcr"
    title: "VCR index"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.vcr_index"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 80
    col: 16
    width: 4
    height: 5
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "VCR index"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Creative VCR / peer VCR × 100. Video only. Shown only with ≥ 1,000 impressions."
    show_comparison: false
    value_format: "0"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_i_cpa"
    title: "CPA efficiency index"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "single_value"
    fields: ["creative_scorecard.cpa_index"]
    listen: {"Creative": "creative_scorecard.ad_key", "Date": "creative_scorecard.date_filter", "Conversion Type": "creative_scorecard.conversion_type_select"}
    row: 80
    col: 20
    width: 4
    height: 5
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CPA efficiency index"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Peer CPA / creative CPA × 100. Above 100 = cheaper conversions. Shown only with ≥ 1,000 impressions."
    show_comparison: false
    value_format: "0"
    sorts: ["creative_scorecard.spend desc"]
    limit: 1
  - tab_name: "Creative detail"
    name: "cd_sec_conv"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">2</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Conversions by conversion type</span><span style=\"font-size:12.5px;color:#77726C\">Every type the platform reports for this ad, never added together · click / view split where the platform gives it</span></div>"
    row: 85
    col: 0
    width: 24
    height: 2
  - tab_name: "Creative detail"
    name: "cd_conversions_by_type"
    title: "Conversions by conversion type"
    model: "cc_creative_mockup"
    explore: "creative_history"
    type: "looker_grid"
    fields: ["cross_client_creative_mockup_looker_dtable.conversion_type_clean", "cross_client_creative_mockup_looker_dtable.is_primary_conversion", "cross_client_creative_mockup_looker_dtable.total_click_through_conversions", "cross_client_creative_mockup_looker_dtable.total_view_through_conversions", "cross_client_creative_mockup_looker_dtable.total_all_conversions", "cross_client_creative_mockup_looker_dtable.total_all_conversion_value", "creative_life.period_spend"]
    filters: {"cross_client_creative_mockup_looker_dtable.period": "Current", "cross_client_creative_mockup_looker_dtable.conversion_type_clean": "-NULL"}
    sorts: ["cross_client_creative_mockup_looker_dtable.total_all_conversions desc"]
    dynamic_fields: [{"table_calculation": "cost_per", "label": "Cost per", "expression": "${creative_life.period_spend} / if(${cross_client_creative_mockup_looker_dtable.total_all_conversions} = 0, null, ${cross_client_creative_mockup_looker_dtable.total_all_conversions})", "value_format": "$#,##0.00", "_kind_hint": "measure", "_type_hint": "number"}]
    hidden_fields: ["creative_life.period_spend"]
    listen: {"Creative": "cross_client_creative_mockup_looker_dtable.ad_key", "Date": "cross_client_creative_mockup_looker_dtable.date_filter"}
    series_labels: {"cross_client_creative_mockup_looker_dtable.conversion_type_clean": "Conversion type", "cross_client_creative_mockup_looker_dtable.is_primary_conversion": "Primary", "cross_client_creative_mockup_looker_dtable.total_click_through_conversions": "Click-through", "cross_client_creative_mockup_looker_dtable.total_view_through_conversions": "View-through", "cross_client_creative_mockup_looker_dtable.total_all_conversions": "Total", "cross_client_creative_mockup_looker_dtable.total_all_conversion_value": "Value"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    row: 87
    col: 0
    width: 24
    height: 7
  - tab_name: "Benchmarks"
    name: "bm_header"
    type: "text"
    title_text: ""
    body_text: "<div style=\"font-family:Inter,system-ui,sans-serif;background:#111111;color:#fff;border-radius:14px;padding:14px 22px;border-left:6px solid #FF5A1F\"><div style=\"font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#FF5A1F;font-weight:800\">Across clients · indexed, not raw</div><div style=\"font-size:26px;font-weight:800;margin-top:4px\">Cross-client benchmarks</div><div style=\"font-size:14px;color:#D8D5D0;margin-top:4px\">Which formats and creative patterns win everywhere? Each format is scored against its own client × publisher × month baseline (100 = that client's average there), so a B2B and a retail client sit on one chart.</div><div style=\"font-size:12px;color:#9A948D;margin-top:8px\">Cells with fewer than 2 clients or 10 creatives are hidden, so no single client can be identified · Unknown / Other / Performance Max formats are left out · window: the Benchmark window filter (default 90 days)</div></div>"
    row: 94
    col: 0
    width: 24
    height: 5
  - tab_name: "Benchmarks"
    name: "bm_sec_heat"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">1</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Format × publisher heatmap</span><span style=\"font-size:12.5px;color:#77726C\">Cell = CTR index (actual vs expected clicks) · darker = stronger · grey = too few clients</span></div>"
    row: 99
    col: 0
    width: 24
    height: 2
  - tab_name: "Benchmarks"
    name: "bm_heatmap"
    title: "Format × publisher · CTR index"
    model: "cc_creative_mockup"
    explore: "format_benchmarks"
    type: "looker_grid"
    fields: ["format_benchmarks.creative_format", "format_benchmarks.publisher", "format_benchmarks.ctr_index", "format_benchmarks.clients"]
    pivots: ["format_benchmarks.publisher"]
    hidden_fields: ["format_benchmarks.clients"]
    filters: {"format_benchmarks.is_known_format": "Yes"}
    sorts: ["format_benchmarks.publisher", "format_benchmarks.creative_format"]
    listen: {"Benchmark window": "format_benchmarks.date_filter", "Client": "format_benchmarks.client_filter", "Media Channel": "format_benchmarks.channel_filter"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "13"
    enable_conditional_formatting: true
    conditional_formatting_include_totals: false
    conditional_formatting_include_nulls: false
    conditional_formatting: [{"type": "along a scale...", "value": null, "background_color": null, "font_color": null, "color_application": {"collection_id": "custom", "custom": {"id": "dept-heat", "label": "DEPT heat", "type": "continuous", "stops": [{"color": "#F4F1EE", "offset": 0}, {"color": "#FFB899", "offset": 50}, {"color": "#FF5A1F", "offset": 100}]}, "options": {"steps": 5, "constraints": {"min": {"type": "number", "value": 60}, "mid": {"type": "number", "value": 100}, "max": {"type": "number", "value": 160}}}}, "bold": false, "italic": false, "strikethrough": false, "fields": ["format_benchmarks.ctr_index"]}]
    note_display: "hover"
    note_state: "collapsed"
    note_text: "100 * clicks / clicks expected at each client × publisher × month CTR. 130 = 30% more clicks than that client's baseline on that publisher."
    row: 101
    col: 0
    width: 24
    height: 8
  - tab_name: "Benchmarks"
    name: "bm_sec_quad"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">2</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Where to move budget</span><span style=\"font-size:12.5px;color:#77726C\">Dot = creative · x = spend share vs fair share of its peer group (100 = even split) · y = CTR index · lines at 100</span></div>"
    row: 109
    col: 0
    width: 24
    height: 2
  - tab_name: "Benchmarks"
    name: "bm_quadrant"
    title: "Budget quadrants"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "looker_scatter"
    fields: ["creative_scorecard.ad_name", "creative_scorecard.avg_spend_share_index_point", "creative_scorecard.avg_ctr_index_point", "creative_scorecard.total_spend"]
    filters: {"creative_scorecard.is_ranked": "Yes", "creative_scorecard.peer_creatives": ">=2", "creative_scorecard.spend": ">0"}
    sorts: ["creative_scorecard.total_spend desc"]
    limit: 500
    size_by_field: "creative_scorecard.total_spend"
    hidden_fields: ["creative_scorecard.ad_name"]
    listen: {"Benchmark window": "creative_scorecard.date_filter", "Client": "creative_scorecard.client_filter", "Media Channel": "creative_scorecard.channel_filter"}
    series_colors: {"creative_scorecard.avg_ctr_index_point": "#FF5A1F"}
    point_style: "circle"
    show_view_names: false
    x_axis_label: "Spend share index (100 = fair share)"
    x_axis_scale: "auto"
    y_axes: [{"label": "CTR index", "orientation": "left", "series": [{"id": "creative_scorecard.avg_ctr_index_point"}], "type": "linear"}]
    reference_lines: [{"reference_type": "line", "line_value": "100", "range_start": "max", "range_end": "min", "margin_top": "deviation", "margin_value": "mean", "margin_bottom": "deviation", "label_position": "right", "color": "#111111", "label": "Peer average"}]
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Top-left: under-funded winners (scale). Top-right: workhorses (protect, watch fatigue). Bottom-left: low-cost tests (let them finish). Bottom-right: budget leaks (refresh or cut)."
    row: 111
    col: 0
    width: 15
    height: 10
  - tab_name: "Benchmarks"
    name: "bm_quadrant_table"
    title: "Quadrant totals"
    model: "cc_creative_mockup"
    explore: "creative_scorecard"
    type: "looker_grid"
    fields: ["creative_scorecard.budget_quadrant", "creative_scorecard.creatives", "creative_scorecard.total_spend", "creative_scorecard.avg_ctr_index"]
    filters: {"creative_scorecard.is_ranked": "Yes", "creative_scorecard.budget_quadrant": "-NULL"}
    sorts: ["creative_scorecard.total_spend desc"]
    listen: {"Benchmark window": "creative_scorecard.date_filter", "Client": "creative_scorecard.client_filter", "Media Channel": "creative_scorecard.channel_filter"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    row: 111
    col: 15
    width: 9
    height: 5
  - tab_name: "Benchmarks"
    name: "bm_quadrant_legend"
    type: "text"
    title_text: ""
    body_text: "<div style=\"font-family:Inter,system-ui,sans-serif;font-size:12.5px;line-height:1.6;color:#3A3A3D;padding:4px 6px\"><div><b style=\"color:#1C8C5E\">Under-funded winners</b> · high index, low spend share → <b>scale</b></div><div><b style=\"color:#111111\">Workhorses</b> · high index, high spend → protect, watch fatigue</div><div><b style=\"color:#77726C\">Low-cost tests</b> · low index, low spend → let tests finish</div><div><b style=\"color:#D2452A\">Budget leaks</b> · low index, high spend → refresh or cut</div></div>"
    row: 116
    col: 15
    width: 9
    height: 5
  - tab_name: "Benchmarks"
    name: "bm_sec_league"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">3</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Format league table</span><span style=\"font-size:12.5px;color:#77726C\">One row per publisher × format · indices are actual vs expected across clients · hidden under 2 clients or 10 creatives</span></div>"
    row: 121
    col: 0
    width: 24
    height: 2
  - tab_name: "Benchmarks"
    name: "bm_league"
    title: "Format league table"
    model: "cc_creative_mockup"
    explore: "format_benchmarks"
    type: "looker_grid"
    fields: ["format_benchmarks.publisher", "format_benchmarks.creative_format", "format_benchmarks.clients", "format_benchmarks.creatives", "format_benchmarks.total_spend", "format_benchmarks.ctr_index", "format_benchmarks.vcr_index", "format_benchmarks.cpm_efficiency"]
    filters: {"format_benchmarks.is_known_format": "Yes", "format_benchmarks.clients": ">=2", "format_benchmarks.creatives": ">=10"}
    sorts: ["format_benchmarks.total_spend desc"]
    listen: {"Benchmark window": "format_benchmarks.date_filter", "Client": "format_benchmarks.client_filter", "Media Channel": "format_benchmarks.channel_filter"}
    dynamic_fields: [{"table_calculation": "spend_share", "label": "Spend share", "expression": "${format_benchmarks.total_spend} / sum(${format_benchmarks.total_spend})", "value_format_name": "percent_1", "_kind_hint": "measure", "_type_hint": "number"}]
    hidden_fields: ["format_benchmarks.total_spend"]
    series_labels: {"format_benchmarks.ctr_index": "CTR index", "format_benchmarks.vcr_index": "VCR index", "format_benchmarks.cpm_efficiency": "CPM efficiency"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    row: 123
    col: 0
    width: 24
    height: 8
  - tab_name: "Geo"
    name: "geo_header"
    type: "text"
    title_text: ""
    body_text: "<div style=\"font-family:Inter,system-ui,sans-serif;background:#111111;color:#fff;border-radius:14px;padding:14px 22px;border-left:6px solid #FF5A1F\"><div style=\"font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#FF5A1F;font-weight:800\">Geo · country and US state</div><div style=\"font-size:26px;font-weight:800;margin-top:4px\">Where creatives deliver</div><div style=\"font-size:14px;color:#D8D5D0;margin-top:4px\">Which countries and states take the spend, and where does each creative work best?</div><div style=\"font-size:12px;color:#9A948D;margin-top:8px\">Source: CrossClient_Geo_Mockup_Looker_dtable · not in this tab: LinkedIn and Reddit (no geo reporting), Microsoft PMax (~14% of Microsoft spend) and ~1% of Google spend · The Trade Desk is indicative · so totals are a little below the Overview tab</div></div>"
    row: 131
    col: 0
    width: 24
    height: 5
  - tab_name: "Geo"
    name: "geo_g_spend"
    title: "Spend with geo"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "single_value"
    fields: ["geo.total_spend"]
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    row: 136
    col: 0
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Spend with geo"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "USD spend in the geo table for the filters. Lower than Overview: see the coverage notes in the header."
    show_comparison: false
  - tab_name: "Geo"
    name: "geo_g_countries"
    title: "Countries with spend"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "single_value"
    fields: ["geo.countries"]
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    row: 136
    col: 6
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Countries with spend"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Distinct countries (Unknown left out)."
    show_comparison: false
  - tab_name: "Geo"
    name: "geo_g_states"
    title: "US states with spend"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "single_value"
    fields: ["geo.us_states"]
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    row: 136
    col: 12
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "US states with spend"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Only publishers that report US states (Google, Meta, DV360, Microsoft, TTD)."
    show_comparison: false
  - tab_name: "Geo"
    name: "geo_g_unknown"
    title: "Spend with unknown country"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "single_value"
    fields: ["geo.share_spend_unknown_country"]
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    row: 136
    col: 18
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "Spend with unknown country"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Share of geo spend the publisher could not place in a country."
    show_comparison: false
  - tab_name: "Geo"
    name: "geo_sec_maps"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">1</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Spend by country and US state</span><span style=\"font-size:12.5px;color:#77726C\">Darker = more spend · hover for CTR and CPA</span></div>"
    row: 139
    col: 0
    width: 24
    height: 2
  - tab_name: "Geo"
    name: "geo_map_country"
    title: "Spend by country"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "looker_geo_choropleth"
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    map_plot_mode: "points"
    heatmap_gridlines: false
    quantize_colors: false
    colors: ["#FFE2D6", "#FFB899", "#FF5A1F", "#B8360A"]
    outer_border_color: "#FFFFFF"
    inner_border_color: "#FFFFFF"
    map: "world"
    fields: ["geo.country", "geo.total_spend", "geo.ctr", "geo.cpa"]
    sorts: ["geo.total_spend desc"]
    limit: 500
    filters: {"geo.country": "-Unknown"}
    row: 141
    col: 0
    width: 12
    height: 9
  - tab_name: "Geo"
    name: "geo_map_state"
    title: "Spend by US state"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "looker_geo_choropleth"
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    map_plot_mode: "points"
    heatmap_gridlines: false
    quantize_colors: false
    colors: ["#FFE2D6", "#FFB899", "#FF5A1F", "#B8360A"]
    outer_border_color: "#FFFFFF"
    inner_border_color: "#FFFFFF"
    map: "usa"
    fields: ["geo.state", "geo.total_spend", "geo.ctr", "geo.cpa"]
    sorts: ["geo.total_spend desc"]
    limit: 60
    filters: {"geo.state": "-NULL"}
    row: 141
    col: 12
    width: 12
    height: 9
  - tab_name: "Geo"
    name: "geo_sec_geo_table"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">2</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Geo league table</span><span style=\"font-size:12.5px;color:#77726C\">One row per country (US split by state where reported) · sorted by spend</span></div>"
    row: 150
    col: 0
    width: 24
    height: 2
  - tab_name: "Geo"
    name: "geo_geo_table"
    title: "Geo league table"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "looker_grid"
    fields: ["geo.geo", "geo.total_spend", "geo.total_impressions", "geo.ctr", "geo.cpm", "geo.conversions", "geo.cpa", "geo.active_creatives"]
    sorts: ["geo.total_spend desc"]
    limit: 100
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    truncate_column_names: false
    series_cell_visualizations: {"geo.total_spend": {"is_active": true, "palette": {"palette_id": "dept-orange", "collection_id": "custom", "custom_colors": ["#FFE2D6", "#FF5A1F"]}}}
    show_row_numbers: true
    row: 152
    col: 0
    width: 14
    height: 10
  - tab_name: "Geo"
    name: "geo_geo_publisher"
    title: "Spend by country × publisher"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "looker_bar"
    fields: ["geo.country", "geo.publisher", "geo.total_spend"]
    pivots: ["geo.publisher"]
    sorts: ["geo.total_spend desc 0", "geo.publisher"]
    limit: 12
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    filters: {"geo.country": "-Unknown"}
    stacking: "normal"
    show_value_labels: false
    series_colors: {"Google Ads - geo.total_spend": "#1E1E1E", "Meta - geo.total_spend": "#7B5BE3", "LinkedIn - geo.total_spend": "#3D7BD9", "Microsoft Ads - geo.total_spend": "#2FB5BA", "DV360 - geo.total_spend": "#B5C665", "The Trade Desk - geo.total_spend": "#56BBE5", "Reddit - geo.total_spend": "#E7A33E"}
    show_view_names: false
    legend_position: "center"
    x_axis_gridlines: false
    y_axis_gridlines: true
    row: 152
    col: 14
    width: 10
    height: 10
  - tab_name: "Geo"
    name: "geo_sec_geo_creatives"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">3</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Best creatives per geo</span><span style=\"font-size:12.5px;color:#77726C\">Each creative's spend, CTR and CPA in each country / state · use it to localise briefs</span></div>"
    row: 162
    col: 0
    width: 24
    height: 2
  - tab_name: "Geo"
    name: "geo_geo_creatives"
    title: "Creatives by geo"
    model: "cc_creative_mockup"
    explore: "creative_geo"
    type: "looker_grid"
    fields: ["geo.geo", "creative_attributes.ad_name", "geo.publisher", "creative_attributes.creative_format", "geo.total_spend", "geo.total_impressions", "geo.ctr", "geo.conversions", "geo.cpa"]
    filters: {"geo.total_impressions": ">=1000"}
    sorts: ["geo.total_spend desc"]
    limit: 200
    listen: {"Date": "geo.date_date", "Client": "geo.client", "Publisher": "geo.publisher", "Conversion Type": "geo.conversion_type_select", "Country": "geo.country", "Location Type": "geo.location_type"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    truncate_column_names: false
    series_labels: {"creative_attributes.ad_name": "Creative", "creative_attributes.creative_format": "Format"}
    series_cell_visualizations: {"geo.total_spend": {"is_active": true, "palette": {"palette_id": "dept-orange", "collection_id": "custom", "custom_colors": ["#FFE2D6", "#FF5A1F"]}}}
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Rows with at least 1,000 impressions. Creative name and format come from the main creative table (same Ad Key)."
    row: 164
    col: 0
    width: 24
    height: 12
  - tab_name: "Fatigue"
    name: "cfi_header"
    type: "text"
    title_text: ""
    body_text: "<div style=\"font-family:Inter,system-ui,sans-serif;background:#111111;color:#fff;border-radius:14px;padding:14px 22px;border-left:6px solid #FF5A1F\"><div style=\"font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#FF5A1F;font-weight:800\">Creative Fatigue Index (CFI) · last 7 days vs days 8-35</div><div style=\"font-size:26px;font-weight:800;margin-top:4px\">Creative fatigue</div><div style=\"font-size:14px;color:#D8D5D0;margin-top:4px\">Which creatives are wearing out, where, and what to do about it?</div><div style=\"font-size:12px;color:#9A948D;margin-top:8px\">CFI = 35% frequency (proxy until reach lands) + 30% CTR decline + 20% CPM increase + 15% CPA increase · 0-100, only the worse direction counts · Low &lt; 40 · Medium 40-70 · High ≥ 70 · <b style=\"color:#fff\">*</b> partial (a component missing) · — no data</div></div>"
    row: 176
    col: 0
    width: 24
    height: 5
  - tab_name: "Fatigue"
    name: "cfi_f_cfi"
    title: "CFI (spend-weighted)"
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    type: "single_value"
    fields: ["cfi.cfi_weighted", "cfi.any_partial"]
    listen: {"CFI Geo Level": "cfi.geo_level", "CFI As-of Date": "cfi.as_of_filter", "Client": "cfi.client", "Publisher": "cfi.publisher", "Fatigue Level": "cfi.fatigue_level", "Recommended Action": "cfi.recommended_action", "Min Spend L7D": "cfi.spend_l7_value", "Geo": "cfi.geo_value"}
    row: 181
    col: 0
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#111111"
    show_single_value_title: true
    single_value_title: "CFI (spend-weighted)"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Average CFI of scored creatives, weighted by Spend L7D."
    show_comparison: false
    hidden_fields: ["cfi.any_partial"]
  - tab_name: "Fatigue"
    name: "cfi_f_high"
    title: "High fatigue creatives"
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    type: "single_value"
    fields: ["cfi.high_creatives"]
    listen: {"CFI Geo Level": "cfi.geo_level", "CFI As-of Date": "cfi.as_of_filter", "Client": "cfi.client", "Publisher": "cfi.publisher", "Fatigue Level": "cfi.fatigue_level", "Recommended Action": "cfi.recommended_action", "Min Spend L7D": "cfi.spend_l7_value", "Geo": "cfi.geo_value"}
    row: 181
    col: 6
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#D2452A"
    show_single_value_title: true
    single_value_title: "High fatigue creatives"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "CFI ≥ 70: refresh required next sprint."
    show_comparison: false
  - tab_name: "Fatigue"
    name: "cfi_f_high_spend"
    title: "Share of L7D spend on High"
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    type: "single_value"
    fields: ["cfi.share_spend_high"]
    listen: {"CFI Geo Level": "cfi.geo_level", "CFI As-of Date": "cfi.as_of_filter", "Client": "cfi.client", "Publisher": "cfi.publisher", "Fatigue Level": "cfi.fatigue_level", "Recommended Action": "cfi.recommended_action", "Min Spend L7D": "cfi.spend_l7_value", "Geo": "cfi.geo_value"}
    row: 181
    col: 12
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#D2452A"
    show_single_value_title: true
    single_value_title: "Share of L7D spend on High"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Share of scored L7D spend sitting on High-fatigue creatives."
    show_comparison: false
  - tab_name: "Fatigue"
    name: "cfi_f_insuff"
    title: "Insufficient data"
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    type: "single_value"
    fields: ["cfi.insufficient_creatives"]
    listen: {"CFI Geo Level": "cfi.geo_level", "CFI As-of Date": "cfi.as_of_filter", "Client": "cfi.client", "Publisher": "cfi.publisher", "Fatigue Level": "cfi.fatigue_level", "Recommended Action": "cfi.recommended_action", "Min Spend L7D": "cfi.spend_l7_value", "Geo": "cfi.geo_value"}
    row: 181
    col: 18
    width: 6
    height: 3
    custom_color_enabled: true
    custom_color: "#77726C"
    show_single_value_title: true
    single_value_title: "Insufficient data"
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Below the volume floor (L7D spend $100 / 5,000 impressions / 4 active days; baseline $400 / 20,000 / 14 days)."
    show_comparison: false
  - tab_name: "Fatigue"
    name: "cfi_sec_matrix"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">1</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Geo × platform fatigue matrix</span><span style=\"font-size:12.5px;color:#77726C\">Cell = spend-weighted CFI · red ≥ 70 · amber 40-70 · green &lt; 40 · * partial · blank = no scored creative</span></div>"
    row: 184
    col: 0
    width: 24
    height: 2
  - tab_name: "Fatigue"
    name: "cfi_matrix"
    title: "Geo × platform fatigue matrix"
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    type: "looker_grid"
    fields: ["cfi.geo_value", "cfi.publisher", "cfi.cfi_weighted", "cfi.any_partial", "cfi.spend_l7"]
    pivots: ["cfi.publisher"]
    hidden_fields: ["cfi.any_partial"]
    filters: {"cfi.spend_l7": ">=50"}
    sorts: ["cfi.spend_l7 desc 0", "cfi.publisher"]
    limit: 50
    column_limit: 10
    listen: {"CFI Geo Level": "cfi.geo_level", "CFI As-of Date": "cfi.as_of_filter", "Client": "cfi.client", "Publisher": "cfi.publisher", "Fatigue Level": "cfi.fatigue_level", "Recommended Action": "cfi.recommended_action", "Min Spend L7D": "cfi.spend_l7_value", "Geo": "cfi.geo_value"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    truncate_column_names: false
    show_totals: true
    show_row_totals: true
    series_labels: {"cfi.geo_value": "Geo", "cfi.cfi_weighted": "CFI", "cfi.spend_l7": "Spend L7D"}
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Rows sorted by L7D spend. Row total column = the geo across all platforms. Spend L7D sits next to each CFI so a red cell with tiny spend reads as low priority."
    row: 186
    col: 0
    width: 24
    height: 9
  - tab_name: "Fatigue"
    name: "cfi_sec_top"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">2</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Top 10 refresh priorities</span><span style=\"font-size:12.5px;color:#77726C\">Sorted by fatigue level, then CFI, then L7D spend · Main driver = the component adding the most points</span></div>"
    row: 195
    col: 0
    width: 24
    height: 2
  - tab_name: "Fatigue"
    name: "cfi_top10"
    title: "Top 10 refresh priorities"
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    type: "looker_grid"
    fields: ["cfi.publisher", "cfi.geo_value", "cfi.campaign", "cfi.ad_name", "cfi.fatigue_level", "cfi.recommended_action", "cfi.cfi_score", "cfi.cfi_partial", "cfi.spend_l7", "cfi.main_driver", "cfi.grain", "cfi.level_rank"]
    hidden_fields: ["cfi.cfi_partial", "cfi.level_rank"]
    filters: {"cfi.has_score": "Yes"}
    sorts: ["cfi.level_rank desc", "cfi.cfi_score desc", "cfi.spend_l7 desc"]
    limit: 10
    listen: {"CFI Geo Level": "cfi.geo_level", "CFI As-of Date": "cfi.as_of_filter", "Client": "cfi.client", "Publisher": "cfi.publisher", "Fatigue Level": "cfi.fatigue_level", "Recommended Action": "cfi.recommended_action", "Min Spend L7D": "cfi.spend_l7_value", "Geo": "cfi.geo_value"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    truncate_column_names: false
    show_row_numbers: true
    series_labels: {"cfi.publisher": "Platform", "cfi.geo_value": "Geo", "cfi.ad_name": "Creative / Ad", "cfi.cfi_score": "CFI", "cfi.spend_l7": "Spend L7D"}
    row: 197
    col: 0
    width: 24
    height: 8
  - tab_name: "Fatigue"
    name: "cfi_sec_why"
    type: "text"
    title_text: ""
    body_text: "<div style=\"display:flex;align-items:baseline;gap:12px;padding:8px 4px 6px;border-bottom:2px solid #111111\"><span style=\"background:#FF5A1F;color:#fff;font-weight:800;border-radius:6px;padding:2px 9px;font-size:13px\">3</span><span style=\"font-size:19px;font-weight:800;color:#111111\">Why they are fatigued</span><span style=\"font-size:12.5px;color:#77726C\">Component scores 0-100 for the 25 most fatigued creatives · raw changes next to them</span></div>"
    row: 205
    col: 0
    width: 24
    height: 2
  - tab_name: "Fatigue"
    name: "cfi_components"
    title: "CFI components"
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    type: "looker_grid"
    fields: ["cfi.ad_name", "cfi.publisher", "cfi.geo_value", "cfi.cfi_score", "cfi.cfi_partial", "cfi.s_freq", "cfi.s_ctr", "cfi.s_cpm", "cfi.s_cpa", "cfi.freq_pct", "cfi.ctr_l7", "cfi.ctr_b", "cfi.cpm_pct", "cfi.cpa_pct", "cfi.freq_source", "cfi.spend_l7"]
    hidden_fields: ["cfi.cfi_partial"]
    filters: {"cfi.has_score": "Yes"}
    sorts: ["cfi.cfi_score desc"]
    limit: 25
    listen: {"CFI Geo Level": "cfi.geo_level", "CFI As-of Date": "cfi.as_of_filter", "Client": "cfi.client", "Publisher": "cfi.publisher", "Fatigue Level": "cfi.fatigue_level", "Recommended Action": "cfi.recommended_action", "Min Spend L7D": "cfi.spend_l7_value", "Geo": "cfi.geo_value"}
    show_view_names: false
    table_theme: "white"
    header_background_color: "#111111"
    header_font_color: "#FFFFFF"
    header_font_size: "12"
    rows_font_size: "12"
    truncate_column_names: false
    series_labels: {"cfi.ad_name": "Creative / Ad", "cfi.cfi_score": "CFI", "cfi.s_freq": "Freq.", "cfi.s_ctr": "CTR ↓", "cfi.s_cpm": "CPM ↑", "cfi.s_cpa": "CPA ↑", "cfi.freq_pct": "Impr/day growth"}
    enable_conditional_formatting: true
    conditional_formatting_include_totals: false
    conditional_formatting_include_nulls: false
    conditional_formatting: [{"type": "along a scale...", "value": null, "background_color": null, "font_color": null, "color_application": {"collection_id": "custom", "custom": {"id": "dept-fatigue", "label": "Fatigue", "type": "continuous", "stops": [{"color": "#FFFFFF", "offset": 0}, {"color": "#FCEFD6", "offset": 50}, {"color": "#F4B4A6", "offset": 100}]}, "options": {"steps": 5, "constraints": {"min": {"type": "number", "value": 0}, "max": {"type": "number", "value": 100}}}}, "bold": false, "italic": false, "strikethrough": false, "fields": ["cfi.s_freq", "cfi.s_ctr", "cfi.s_cpm", "cfi.s_cpa"]}]
    note_display: "hover"
    note_state: "collapsed"
    note_text: "Frequency is a proxy until reach is delivered: growth in the creative's daily impressions while its campaign's delivery is flat (full weight) or growing (half). Search publishers have no frequency component."
    row: 207
    col: 0
    width: 24
    height: 10
  - tab_name: "Fatigue"
    name: "cfi_levels"
    title: "Creatives and L7D spend by fatigue level"
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    type: "looker_bar"
    fields: ["cfi.fatigue_level", "cfi.spend_l7", "cfi.level_rank"]
    hidden_fields: ["cfi.level_rank"]
    sorts: ["cfi.level_rank desc"]
    listen: {"CFI Geo Level": "cfi.geo_level", "CFI As-of Date": "cfi.as_of_filter", "Client": "cfi.client", "Publisher": "cfi.publisher", "Fatigue Level": "cfi.fatigue_level", "Recommended Action": "cfi.recommended_action", "Min Spend L7D": "cfi.spend_l7_value", "Geo": "cfi.geo_value"}
    show_value_labels: true
    label_density: 25
    series_colors: {"cfi.spend_l7": "#FF5A1F"}
    show_view_names: false
    x_axis_gridlines: false
    y_axis_gridlines: false
    row: 217
    col: 0
    width: 12
    height: 6
  - tab_name: "Fatigue"
    name: "cfi_cfi_method"
    type: "text"
    title_text: ""
    body_text: "<div style=\"font-family:Inter,system-ui,sans-serif;font-size:12.5px;line-height:1.6;color:#3A3A3D;padding:6px 8px\"><b>How the CFI is built</b><br>Each creative × platform × geo is compared with itself: last 7 days vs days 8-35. Only the worse direction counts. A 50% worse frequency, CTR or CPM (100% for CPA) scores 100.<br>Missing component (too few clicks or conversions): its weight is spread over the others and the score gets a *.<br>Below the volume floor: Insufficient data, never 0.<br><b style=\"color:#D2452A\">High ≥ 70</b> refresh required next sprint · <b style=\"color:#9A6512\">Medium 40-70</b> add to next creative brief · <b style=\"color:#1C8C5E\">Low &lt; 40</b> no refresh needed.<br>Geo level: Country / US state use the geo table (no LinkedIn, Reddit); All geos uses the main table.</div>"
    row: 217
    col: 12
    width: 12
    height: 6
  filters:
  - name: "Date"
    title: "Date"
    type: "field_filter"
    default_value: "30 days"
    allow_multiple_values: true
    required: false
    ui_config: {"type": "relative_timeframes", "display": "inline", "options": []}
    model: "cc_creative_mockup"
    explore: "creative_performance"
    field: "cross_client_creative_mockup_looker_dtable.date_filter"
  - name: "Client"
    title: "Client"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "tag_list", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_performance"
    field: "cross_client_creative_mockup_looker_dtable.client"
  - name: "Publisher"
    title: "Publisher"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "tag_list", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_performance"
    field: "cross_client_creative_mockup_looker_dtable.publisher"
  - name: "Media Channel"
    title: "Media channel"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "tag_list", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_performance"
    field: "cross_client_creative_mockup_looker_dtable.media_channel"
  - name: "Creative Format"
    title: "Creative format"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "tag_list", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_performance"
    field: "cross_client_creative_mockup_looker_dtable.creative_format"
  - name: "Conversion Type"
    title: "Conversion type (empty = primary)"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: false
    required: false
    ui_config: {"type": "dropdown_menu", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_performance"
    field: "cross_client_creative_mockup_looker_dtable.conversion_type_select"
  - name: "Trend Metric"
    title: "Trend metric"
    type: "field_filter"
    default_value: "ctr"
    allow_multiple_values: false
    required: false
    ui_config: {"type": "button_toggles", "display": "inline"}
    model: "cc_creative_mockup"
    explore: "creative_performance"
    field: "cross_client_creative_mockup_looker_dtable.trend_metric"
  - name: "Creative"
    title: "Creative (Ad Key)"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: false
    required: false
    ui_config: {"type": "advanced", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_history"
    field: "cross_client_creative_mockup_looker_dtable.ad_key"
  - name: "Benchmark window"
    title: "Benchmark window"
    type: "field_filter"
    default_value: "90 days"
    allow_multiple_values: true
    required: false
    ui_config: {"type": "relative_timeframes", "display": "inline", "options": []}
    model: "cc_creative_mockup"
    explore: "format_benchmarks"
    field: "format_benchmarks.date_filter"
  - name: "Country"
    title: "Country"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "tag_list", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_geo"
    field: "geo.country"
  - name: "Location Type"
    title: "Location type (Google)"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: false
    required: false
    ui_config: {"type": "dropdown_menu", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_geo"
    field: "geo.location_type"
  - name: "CFI Geo Level"
    title: "CFI geo level"
    type: "field_filter"
    default_value: "country"
    allow_multiple_values: false
    required: false
    ui_config: {"type": "button_toggles", "display": "inline"}
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    field: "cfi.geo_level"
  - name: "CFI As-of Date"
    title: "CFI as-of date (empty = latest)"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: false
    required: false
    ui_config: {"type": "day_picker", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    field: "cfi.as_of_filter"
  - name: "Geo"
    title: "Geo"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "tag_list", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    field: "cfi.geo_value"
  - name: "Fatigue Level"
    title: "Fatigue level"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "checkboxes", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    field: "cfi.fatigue_level"
  - name: "Recommended Action"
    title: "Recommended action"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "tag_list", "display": "popover"}
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    field: "cfi.recommended_action"
  - name: "Min Spend L7D"
    title: "Min spend L7D"
    type: "field_filter"
    default_value: ""
    allow_multiple_values: true
    required: false
    ui_config: {"type": "range_slider", "display": "popover", "options": {"min": 0, "max": 10000}}
    model: "cc_creative_mockup"
    explore: "creative_fatigue"
    field: "cfi.spend_l7_value"
