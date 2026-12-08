# The name of this view in Looker is "Cross Client Creative Mockup Looker Dtable"
view: cross_client_creative_mockup_looker_dtable {
  # The sql_table_name parameter indicates the underlying database table
  # to be used for all fields in this view.
  sql_table_name: "DBO"."CrossClient_Creative_Mockup_Looker_dtable" ;;

  # No primary key is defined for this view. In order to join this view in an Explore,
  # define primary_key: yes on a dimension that has no repeated values.

    # Here's what a typical dimension looks like in LookML.
    # A dimension is a groupable field that can be used to filter query results.
    # This dimension will be called "Account" in Explore.

  dimension: account {
    type: string
    sql: ${TABLE}."Account" ;;
  }

  dimension: account_id {
    type: string
    sql: ${TABLE}."Account_ID" ;;
  }

  dimension: ad_group {
    type: string
    sql: ${TABLE}."AdGroup" ;;
  }

  dimension: ad_group_id {
    type: string
    sql: ${TABLE}."AdGroup_ID" ;;
  }

  dimension: ad_id {
    type: string
    sql: ${TABLE}."Ad_ID" ;;
  }

  dimension: ad_key {
    type: string
    sql: ${TABLE}."Ad_Key" ;;
  }

  dimension: ad_name {
    type: string
    sql: ${TABLE}."Ad_Name" ;;
  }

  dimension: body_text {
    type: string
    sql: ${TABLE}."Body_Text" ;;
  }

  dimension: call_to_action {
    type: string
    sql: ${TABLE}."Call_To_Action" ;;
  }

  dimension: campaign {
    type: string
    sql: ${TABLE}."Campaign" ;;
  }

  dimension: campaign_id {
    type: string
    sql: ${TABLE}."Campaign_ID" ;;
  }

  dimension: channel {
    type: string
    sql: ${TABLE}."Channel" ;;
  }

  dimension: click_through_conversions {
    type: number
    sql: ${TABLE}."Click_Through_Conversions" ;;
  }

  dimension: clicks {
    type: number
    sql: ${TABLE}."Clicks" ;;
  }

  dimension: client {
    type: string
    sql: ${TABLE}."Client" ;;
  }

  dimension: client_id {
    type: string
    sql: ${TABLE}."Client_ID" ;;
  }

  dimension: conversion_type {
    type: string
    sql: ${TABLE}."Conversion_Type" ;;
  }

  dimension: conversion_value {
    type: number
    sql: ${TABLE}."Conversion_Value" ;;
  }

  dimension: cost {
    type: number
    sql: ${TABLE}."Cost" ;;
  }

  dimension: cost_usd_reported {
    type: number
    sql: ${TABLE}."Cost_USD_Reported" ;;
  }

  dimension: creative_format {
    type: string
    sql: ${TABLE}."Creative_Format" ;;
  }

  dimension: creative_id {
    type: string
    sql: ${TABLE}."Creative_ID" ;;
  }

  dimension: creative_type_raw {
    type: string
    sql: ${TABLE}."Creative_Type_Raw" ;;
  }

  dimension: currency_basis {
    type: string
    sql: ${TABLE}."Currency_Basis" ;;
  }

  dimension: currency_code {
    type: string
    sql: ${TABLE}."Currency_Code" ;;
  }

  dimension: currency_status {
    type: string
    sql: ${TABLE}."Currency_Status" ;;
  }
  # Dates and timestamps can be represented in Looker using a dimension group of type: time.
  # Looker converts dates and timestamps to the specified timeframes within the dimension group.

  dimension_group: date {
    type: time
    timeframes: [raw, date, week, month, quarter, year]
    convert_tz: no
    datatype: date
    sql: ${TABLE}."Date" ;;
  }

  dimension: granularity {
    type: string
    sql: ${TABLE}."Granularity" ;;
  }

  dimension: headline {
    type: string
    sql: ${TABLE}."Headline" ;;
  }

  dimension: impressions {
    type: number
    sql: ${TABLE}."Impressions" ;;
  }

  dimension: in_client_roster {
    type: yesno
    sql: ${TABLE}."In_Client_Roster" ;;
  }

  dimension: landing_url {
    type: string
    sql: ${TABLE}."Landing_URL" ;;
  }

  dimension: measurable_impressions {
    type: number
    sql: ${TABLE}."Measurable_Impressions" ;;
  }

  dimension: media_channel {
    type: string
    sql: ${TABLE}."Media_Channel" ;;
  }

  dimension: publisher {
    type: string
    sql: ${TABLE}."Publisher" ;;
  }

  dimension: source {
    type: string
    sql: ${TABLE}."Source" ;;
  }

  dimension: total_conversions {
    type: number
    sql: ${TABLE}."Total_Conversions" ;;
  }

  dimension: video_completions {
    type: number
    sql: ${TABLE}."Video_Completions" ;;
  }

  dimension: video_id {
    type: string
    sql: ${TABLE}."Video_ID" ;;
  }

  dimension: video_starts {
    type: number
    sql: ${TABLE}."Video_Starts" ;;
  }

  dimension: video_views {
    type: number
    sql: ${TABLE}."Video_Views" ;;
  }

  dimension: view_through_conversions {
    type: number
    sql: ${TABLE}."View_Through_Conversions" ;;
  }

  dimension: viewable_impressions {
    type: number
    sql: ${TABLE}."Viewable_Impressions" ;;
  }
  measure: count {
    type: count
    drill_fields: [ad_name]
  }
}
