# Creative Fatigue Index (CFI)

How the CFI is built in this project, and how to move it into its own Snowflake table later.

## Where it lives

| Piece | File |
|---|---|
| Config (weights, saturations, thresholds, floors, publishers, frequency mode) | `manifest.lkml`, section "Creative Fatigue Index" |
| Calculation (an ephemeral derived table, read-only on the sources) | `views/cfi.view.lkml` |
| Explore | `creative_fatigue` in `models/cc_creative_mockup.model.lkml` |
| Dashboard | **Fatigue** tab of *Cross-Client Creative Performance* |
| Apps | **Fatigue** tab of Creative Pulse and Reporting Suite · Creative; the question-led app |

The CFI never writes to the main or geo tables. It joins to the rest only in the reporting layer.

## Grain and join keys (keep these stable)

One row per **client × publisher × geo_value × campaign_id × ad**, as of one date.

| Key | Meaning |
|---|---|
| `as_of_date` | Last day of the L7D window |
| `publisher` | Platform (Google Ads, Meta, …) |
| `geo_value` | Country, `State, US`, or `All geos`, depending on the CFI Geo Level parameter |
| `campaign_id` | Platform campaign ID |
| `ad_key` | `Publisher|Account_ID|Ad_ID`, the same key as the main creative table |

Analysts' ML outputs can join on these keys.

## Windows

- **L7D:** `as_of_date - 6` to `as_of_date`
- **Baseline:** `as_of_date - 34` to `as_of_date - 7` (28 days)
- **`as_of_date`:** the CFI As-of Date filter, or the latest date with delivery if the filter is empty

## Formula

```
CFI = 0.35 × Frequency + 0.30 × CTR decline + 0.20 × CPM increase + 0.15 × CPA increase
```

How each component is scored:

| Component | Raw change (worse direction only, better = 0) | Scores 100 at |
|---|---|---|
| Frequency (proxy) | impressions/day L7D ÷ baseline − 1 (see below) | +50% |
| CTR decline | 1 − CTR L7D ÷ CTR baseline | −50% |
| CPM increase | CPM L7D ÷ CPM baseline − 1 | +50% |
| CPA increase | CPA L7D ÷ CPA baseline − 1 (primary conversion per client × publisher) | +100% |

Score per component: `min(100, 100 × change ÷ saturation)`.

### Missing components

A component is missing when its floor is not met:
- **CTR:** fewer than 50 clicks in L7D or 200 in the baseline
- **CPA:** fewer than 5 conversions in L7D or 20 in the baseline

When a component is missing, its weight is spread over the components that remain, and `cfi_partial = TRUE`. The UI shows this as `*`.

Search publishers (Google Ads, Microsoft Ads) have no frequency component by design. That alone does **not** make the score partial.

### Volume floor

The CFI is NULL ("Insufficient data", never 0) unless **all** of these hold:

| Window | Spend | Impressions | Active days |
|---|---|---|---|
| L7D | ≥ $100 | ≥ 5,000 | ≥ 4 |
| Baseline | ≥ $400 | ≥ 20,000 | ≥ 14 |

### Levels and actions

| CFI | Level | Recommended action |
|---|---|---|
| < 40 | Low | No refresh needed |
| 40 – 70 | Medium | Add to next creative brief |
| ≥ 70 | High | Refresh required next sprint |

### Rollups

Rollups are spend-weighted: `Σ(CFI × Spend L7D) ÷ Σ(Spend L7D)` over rows that have a score.

## Frequency: the proxy

There is no usable reach yet. Meta reach is empty in the main table because the source splits each ad by platform × device, so reach can't be summed. Until it is fixed, frequency is estimated from the creative's own delivery:

- `impr_growth`: the creative's daily impressions in L7D compared with its baseline
- **Full weight** when its campaign's delivery in the same geo is flat or shrinking (≤ +10%). Likely the same people, served more often.
- **Half weight** when the campaign grows. Likely new reach.

`freq_source = 'proxy'` on those rows.

Config options:
- `cfi_freq_mode = "off"` drops the component. Weights then re-spread to 46/31/23%.
- When real window reach arrives, set `freq_pct = frequency L7D ÷ frequency baseline − 1` and `freq_source = 'reach'` for that publisher.

**Reach must be unique reach for the window**, as the platform reports it. Daily reach can't be summed.

## Geo

- **Country / US state:** reads `DBO.CrossClient_Geo_Mockup_Looker_dtable`.
  - LinkedIn and Reddit aren't in it, because those platforms don't report geo.
  - Microsoft PMax and ~1% of Google spend have no geo.
  - The Trade Desk is indicative only.
  - Both Google Location Types are summed.
- **All geos:** reads the main table, every publisher, one row per creative.

## Moving it to Snowflake (`cfi_daily`)

1. Take the SQL in `views/cfi.view.lkml` (the `derived_table`).
2. Replace the Liquid with values, and run it for each `as_of_date` into `cfi_daily`.
3. Keep the column names.
4. In `views/cfi.view.lkml`, replace `derived_table` with `sql_table_name: "DBO"."cfi_daily" ;;`.
5. Add a filter on `as_of_date` and `geo_level` columns, so the parameter and filter still work.

No dashboard or app change is needed.
