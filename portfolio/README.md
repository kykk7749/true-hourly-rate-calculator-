# KYKK Studio — Creative Market application portfolio package

Local, static, $0. No JavaScript, no cookies, no trackers, no external fonts.

## Files

- `index.html` — single-file responsive editorial portfolio page (inline CSS). 12 curated items in a 2-column grid, each linked to its live Payhip listing; `kykk7749@gmail.com` appears in the header, the About panel and the contact footer.
- `images/` — 12 optimized WebP previews (1280×800, 16:10, 47–108 KB each, 953 KB total).
- `application_copy.md` — paste-ready answers for Creative Market's `/sell/apply` form, including the portfolio URL placeholder.
- `README.md` — this file.
- `screenshot_desktop_full.png` (1440×5844) and `screenshot_mobile_full.png` (780×9150 @2x) — Chromium renders of `index.html` used for visual inspection.

## Portfolio URL (live)

`https://kykk7749.github.io/true-hourly-rate-calculator-/portfolio/` — live since 2027-01-01. Published as the `portfolio/` folder of the public, Pages-enabled repository `kykk7749/true-hourly-rate-calculator-` (branch `main`, root). The separate `kykk7749/portfolio` repository could not be created because the connected GitHub integration token lacks repository-creation permission (`Resource not accessible by integration (createRepository)`), so the planned alternative URL is the one in use.

## Curated 12 items (source preview → output)

| # | Product | Payhip | Source preview | Output image |
| --- | --- | --- | --- | --- |
| 1 | 2027 No-Spend Challenge & $1,000 Savings Pack | https://payhip.com/b/mxRZM | `downloads/consumer_v2_redesign_20261231/pin_18_v2_no_spend.png` | `images/01-no-spend-challenge.webp` |
| 2 | 2027 Subscription & Bill Audit Mini Sheet | https://payhip.com/b/6hWS2 | `downloads/consumer_v2_redesign_20261231/pin_19_v2_sub_audit.png` | `images/02-subscription-bill-audit.webp` |
| 3 | 2027 Paycheck & Debt Reset Mini Sheet | https://payhip.com/b/KIrvD | `downloads/consumer_v2_redesign_20261231/pin_20_v2_paycheck_debt.png` | `images/03-paycheck-debt-reset.webp` |
| 4 | Small Business KPI, Budget vs Actual & Cash Flow OS 2027 | https://payhip.com/b/WUayb | `downloads/b2b_kpi_budget_cashflow_os_2027/previews/02_dashboard_preview.png` | `images/04-small-business-kpi-os.webp` |
| 5 | Pro Trading Journal, Risk & Dividend Portfolio OS 2027 | https://payhip.com/b/dASWf | `downloads/trading_dividend_portfolio_os_2027/previews/02_dashboard_preview.png` | `images/05-pro-trading-journal-os.webp` |
| 6 | Airbnb & STR Host Profit, Occupancy & Pricing OS 2027 | https://payhip.com/b/e0amX | `downloads/airbnb_str_profit_os_2027/previews/02_dashboard_preview.png` | `images/06-airbnb-str-host-os.webp` |
| 7 | Etsy & Shopify Seller Profit, Margin & Pricing OS 2027 | https://payhip.com/b/MeukO | `downloads/etsy_shopify_profit_os_2027/previews/02_dashboard_preview.png` | `images/07-etsy-shopify-seller-os.webp` |
| 8 | Freelancer Launch & Profit OS 2027 | https://payhip.com/b/UmrTx | `downloads/freelancer_profit_os_2027/previews/02_invoice_hub_preview.png` | `images/08-freelancer-launch-os.webp` |
| 9 | True Hourly Rate & Client Profitability Calculator | https://payhip.com/b/f3vqT | `downloads/true_hourly_rate_product/previews/01_dashboard_preview.png` | `images/09-true-hourly-rate-calc.webp` |
| 10 | Monthly Budget, Savings & Debt Payoff Planner 2027 | https://payhip.com/b/FRhgI | `downloads/budget_planner_2027_product/previews/01_dashboard_preview.png` | `images/10-monthly-budget-payoff.webp` |
| 11 | Personal Net Worth & Investment Tracker 2027 | https://payhip.com/b/x53EF | `downloads/net_worth_tracker_2027_product/previews/01_dashboard_preview.png` | `images/11-net-worth-tracker.webp` |
| 12 | Complete 2027 Business & Wealth Master Suite | https://payhip.com/b/CL89v | `downloads/ultimate_2027_business_wealth_os/previews/03_master_hub_preview.png` | `images/12-complete-2027-master-suite.webp` |

Image processing: v2 pins and portrait dashboard screenshots were cropped from the top to 16:10; the two 1280×720 dashboards (items 4–5) were extended top/bottom by edge-replicating rows to 16:10; 2000×1250 dashboards were scaled to 1280×800. Build script: `work/cm_portfolio_build/build_images.py`. Screenshot script: `work/cm_portfolio_build/screenshot.py`.
