# True Hourly Rate Calculator (Free)

[![Open Free Calculator — live demo](https://img.shields.io/badge/Open%20Free%20Calculator-live%20demo-e3ab4b?style=for-the-badge&labelColor=10252a)](https://kykk7749.github.io/true-hourly-rate-calculator-/)

A free, single-page web calculator by **KYKK Studio** that shows freelancers, consultants and small agencies what they *really* earn per hour — after non-billable hours, taxes, platform fees and overhead — and what they should actually charge.

**Live demo:** https://kykk7749.github.io/true-hourly-rate-calculator-/ — free, no sign-up, runs entirely in your browser.

![True Hourly Rate Calculator — you quote $120/hr and actually keep $55.15/hr](og-preview.png)

## More free calculators in this repo

Four free tools live in this repository. Each one is a single static page — no sign-up, no tracking, nothing you type leaves your browser.

| Free calculator | Question it answers | Live demo |
| --- | --- | --- |
| **True Hourly Rate Calculator** (this page, English) | You quote $120/hr — what do you really keep per hour after unpaid hours, tax, fees and overhead? | [Open →](https://kykk7749.github.io/true-hourly-rate-calculator-/) |
| **Discount & Free Shipping Profit Calculator** (English) | 20% off + free shipping: what is left per order, and how many more orders do you need to keep the same monthly profit? | [Open →](https://kykk7749.github.io/true-hourly-rate-calculator-/discount-margin/) |
| **Airbnb & STR Host Profit Calculator** (English) | You charge $180/night — what do you really keep per booked night, and what occupancy or rate breaks even? | [Open →](https://kykk7749.github.io/true-hourly-rate-calculator-/airbnb-profit/) |
| **Korean Discount & Free-Shipping Break-Even Calculator** (Korean-language page) | For Korean store owners: after a discount and free shipping, what is the per-unit margin — and how many extra sales keep your monthly profit? | [Open →](https://kykk7749.github.io/true-hourly-rate-calculator-/kr-margin/) |

## What it does

Type your numbers and everything updates instantly:

- **Hourly rate or project fee** — toggle between a quoted `$ /hr` rate and a fixed project fee. Switching converts your number using the billable hours you entered.
- **Billable vs non-billable hours** — the time you invoice next to the admin, emails, revisions and invoice-chasing you don't.
- **What comes off the top** — tax reserve %, platform / payment fee %, monthly overhead & tools, and project length (to share monthly overhead fairly).
- **Target net rate** — what you want to take home per real hour.

The results panel shows:

1. **Quoted rate vs true hourly rate** — big side-by-side numbers, a red / amber / emerald leak badge and the % of your quote that evaporates.
2. **Where your quoted value goes** — a horizontal bar chart splitting your quoted value into take-home pay, tax reserve, platform & payment fees, overhead and unpaid time loss.
3. **Target quote recommendation** — the rate (or project fee) you need to charge to actually take home your target net rate, and how far your current quote is from it.
4. **Show the math** — a line-by-line breakdown of the calculation.

## How the numbers are calculated

```
revenue            = quoted rate × billable hours      (or the project fee)
overhead allocated = overhead per month × weeks ÷ 4.333
platform fee       = revenue × fee %
profit before tax  = revenue − platform fee − overhead allocated
tax reserve        = max(profit before tax, 0) × tax %
take-home          = profit before tax − tax reserve
true hourly rate   = take-home ÷ (billable + non-billable hours)
```

And the recommendation solves the same formula in reverse for your target net rate:

```
required revenue = (target × total hours ÷ (1 − tax %) + overhead allocated) ÷ (1 − fee %)
```

## Highlights

- **100% static** — plain HTML, CSS and JavaScript. No frameworks, no build step, no external requests, no fonts or scripts loaded from third parties.
- **Private by design** — everything runs in your browser. Nothing you type is stored, sent or shared.
- **Fast and responsive** — works on phones, tablets and desktops, and respects reduced-motion preferences.
- **Accessible** — labelled inputs, keyboard-friendly controls, focus styles, semantic headings.
- **SEO ready** — descriptive title and meta description, Open Graph and Twitter card, canonical URL, JSON-LD (`WebApplication` + `FAQPage`), `robots.txt` and `sitemap.xml`.

## Files

```
index.html        this page — markup, SEO meta, structured data
styles.css        design system and layout (single stylesheet)
app.js            calculation engine + live UI (exposes window.__THR for tests)
favicon.svg       site icon
og-preview.png    1200 × 630 social share image
discount-margin/  free discount & free shipping profit calculator (Etsy & Shopify, English)
airbnb-profit/    free Airbnb & STR host profit calculator (English)
kr-margin/        free discount & free-shipping break-even calculator (Korean page)
assets/           preview images embedded in the READMEs
portfolio/        KYKK Studio portfolio page
robots.txt        crawler rules
sitemap.xml       sitemap for the four calculator pages
```

## Run locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

No installation or build is needed.

## Related toolkit

This page is the free single-project check. The full **True Hourly Rate & Client Profitability Calculator** is a 5-tab Excel workbook that also opens in Google Sheets — client leaderboard, minimum-rate finder, quote builder and dashboard:

- Full Excel & Sheets Toolkit — $7.99: https://payhip.com/b/f3vqT
- Free Starter Kit ($0): https://payhip.com/b/MBirU
- All-in-One 6-Template Mega Bundle — $14.99: https://payhip.com/b/z2PaM

Links from the site carry `utm_source=github_pages&utm_medium=free_calculator&utm_campaign=true_hourly_rate` so traffic from this calculator can be measured separately.

## Need the full spreadsheet tracker?

This page is the 2-minute check. When you want the whole year in one workbook — every client, product or listing side by side, with formulas already built in — these Excel & Google Sheets trackers run on the same math:

| You used... | Full spreadsheet tracker | Price |
| --- | --- | --- |
| True Hourly Rate Calculator | [True Hourly Rate & Client Profitability Calculator](https://payhip.com/b/f3vqT?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=true-hourly-rate) — 5 tabs, client leaderboard, minimum-rate finder, quote builder | $7.99 one-time |
| Discount & Free Shipping Profit Calculator | [Etsy & Shopify Seller Profit OS 2027](https://payhip.com/b/MeukO?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=discount-margin) — 50-SKU pricer, discount simulator, monthly break-even tracker | $17.99 one-time |
| Airbnb & STR Host Profit Calculator | [Airbnb & STR Host Profit OS 2027](https://payhip.com/b/e0amX?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=airbnb-profit) — 10-property portfolio, break-even pricing, 12-month seasonal planner | $19.99 one-time |
| Freelancers who want the whole business kit | [Freelancer Launch & Profit OS 2027 — All-in-One Business Kit](https://payhip.com/b/UmrTx?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=freelancer-os) | $19.99 one-time |

![True Hourly Rate & Client Profitability Calculator — Excel & Google Sheets dashboard](assets/preview_true_hourly_rate.png)

Every template is an instant download from the **KYKK Studio store on Payhip**: https://payhip.com/kykkstudio?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=store-home

No macros · One-time purchase · No subscription · Works in Excel and Google Sheets

## Disclaimer

General information only — not tax, legal or financial advice. All figures are estimates based on the numbers you enter. The example values are illustrative.

© 2026 KYKK Studio
