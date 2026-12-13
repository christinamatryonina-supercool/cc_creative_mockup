view: cross_client_geo_mockup_looker_dtable {
  sql_table_name: "DBO"."CrossClient_Geo_Mockup_Looker_dtable" ;;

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
  dimension: ad_name {
    type: string
    sql: ${TABLE}."Ad_Name" ;;
  }
  dimension: campaign {
    type: string
    sql: ${TABLE}."Campaign" ;;
  }
  dimension: campaign_id {
    type: string
    sql: ${TABLE}."Campaign_ID" ;;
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
  dimension: country {
    type: string
    map_layer_name: countries
    sql: ${TABLE}."Country" ;;
  }
  dimension: country_raw {
    type: string
    sql: ${TABLE}."Country_Raw" ;;
  }
  dimension: currency_code {
    type: string
    sql: ${TABLE}."Currency_Code" ;;
  }
  dimension: currency_status {
    type: string
    sql: ${TABLE}."Currency_Status" ;;
  }
  dimension_group: date {
    type: time
    timeframes: [raw, date, week, month, quarter, year]
    convert_tz: no
    datatype: date
    sql: ${TABLE}."Date" ;;
  }
  dimension: geo_level {
    type: string
    sql: ${TABLE}."Geo_Level" ;;
  }
  dimension: granularity {
    type: string
    sql: ${TABLE}."Granularity" ;;
  }
  dimension: impressions {
    type: number
    sql: ${TABLE}."Impressions" ;;
  }
  dimension: in_client_roster {
    type: yesno
    sql: ${TABLE}."In_Client_Roster" ;;
  }
  dimension: location_type {
    type: string
    sql: ${TABLE}."Location_Type" ;;
  }
  dimension: publisher {
    type: string
    sql: ${TABLE}."Publisher" ;;
  }
  dimension: region_raw {
    type: string
    sql: ${TABLE}."Region_Raw" ;;
  }
  dimension: source {
    type: string
    sql: ${TABLE}."Source" ;;
  }
  dimension: state {
    type: string
    sql: ${TABLE}."State" ;;
  }
  dimension: total_conversions {
    type: number
    sql: ${TABLE}."Total_Conversions" ;;
  }
  dimension: video_completions {
    type: number
    sql: ${TABLE}."Video_Completions" ;;
  }
  dimension: video_starts {
    type: number
    sql: ${TABLE}."Video_Starts" ;;
  }
  dimension: view_through_conversions {
    type: number
    sql: ${TABLE}."View_Through_Conversions" ;;
  }
  measure: count {
    type: count
    drill_fields: [ad_name]
  }
}
