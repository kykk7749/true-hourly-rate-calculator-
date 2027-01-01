# Airbnb & STR Host Profit Calculator (Free)

[![Open Free Calculator — live demo](https://img.shields.io/badge/Open%20Free%20Calculator-live%20demo-e3ab4b?style=for-the-badge&labelColor=10252a)](https://kykk7749.github.io/true-hourly-rate-calculator-/airbnb-profit/)

A free, browser-only calculator by **KYKK Studio** for Airbnb and short-term rental hosts: type your nightly rate, occupancy and real costs to see your true profit per booked night, what is actually left each month — and how many nights (or how high a rate) you need to hit your goal.

**Live demo:** https://kykk7749.github.io/true-hourly-rate-calculator-/airbnb-profit/ — free, no sign-up, nothing you type is stored or sent.

![Airbnb & STR Host Profit Calculator — you charge $180 a night and keep $41.93 per booked night](og-preview.png)

## What it does

- **Actual monthly net profit** — gross booking revenue minus host fee, cleaning costs, maintenance and tax reserve, and monthly fixed costs (mortgage or rent, utilities and internet, insurance, HOA or other).
- **True profit per booked night** — what one booked night really leaves after every fee and cost, next to your effective hourly rate.
- **Break-even occupancy and break-even nightly rate** — the nights per month (out of a 30-night month) and the rate that leave zero net profit at your current volume.
- **Host fee presets** — Airbnb split-fee (3%), Airbnb host-only (15%), Vrbo host fee (8%), or Custom for your own effective rate.
- **Cleaning and turnover math** — the cleaning fee you charge the guest is revenue, the cleaning cost is paid on every turnover, and turnovers per month = booked nights ÷ average stay length.
- **Target gap** — how many nights or what nightly rate you need to reach your target monthly net profit.
- **Default example** — $180 nightly rate, 18 nights booked, 60% occupancy: $3,690 gross booking revenue, $754.80 net profit a month, $41.93 per booked night (23.3% of the nightly rate). Break-even is 13.2 nights (44.1% occupancy); to reach a $1,500 target you need 22.7 nights or a $225.00 nightly rate.

## How the numbers are calculated

```
gross booking revenue = nightly rate × nights booked + cleaning fee × turnovers
turnovers             = nights booked ÷ average stay length
deductions            = host fee % × gross + cleaning cost × turnovers + reserve % × gross + monthly fixed costs
net profit            = gross − every deduction
break-even nights     = monthly fixed costs ÷ contribution per booked night
break-even occupancy  = break-even nights ÷ 30 nights
```

The break-even nightly rate asks what rate would leave zero net profit at your current booked nights and average stay length.

## Highlights

- **100% static** — plain HTML, CSS and JavaScript, no build step, no third-party requests.
- **Private by design** — every calculation runs in your browser; nothing you type is stored or sent anywhere.
- **Fast and responsive** — works on phones, tablets and desktops, and respects reduced-motion preferences.
- **Accessible** — labelled inputs, keyboard-friendly controls and semantic headings.

## Need the full spreadsheet tracker?

This page checks one listing. The **Airbnb & STR Host Profit OS 2027** is the full Excel & Google Sheets kit built around the same math — every listing, every month of the year: 10-property portfolio, Minimum-Rate & 7×7 Matrix, 12-Month Seasonal Planner, 5 native charts, Schedule E-style tax log, 2027 Fee Reference and a 6-page Quick-Start Playbook (PDF). One-time $19.99 (regular $24.00), instant download, no macros, no subscription.

![Airbnb & STR Host Profit OS 2027 — Excel & Google Sheets dashboard](../assets/preview_airbnb_str_profit_os.png)

[**Get the Profit OS 2027 — $19.99 →**](https://payhip.com/b/e0amX?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=airbnb-profit)

More Excel & Google Sheets templates for freelancers, sellers and hosts: **KYKK Studio store on Payhip** → https://payhip.com/kykkstudio?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=airbnb-profit-store

## More free calculators in this repo

- [True Hourly Rate Calculator](../README.md) — what freelancers, consultants and agencies really keep per hour
- [Discount & Free Shipping Profit Calculator](../discount-margin/README.md) — what is left per order after a promo, for Etsy & Shopify sellers
- [Korean Discount & Free-Shipping Break-Even Calculator](../kr-margin/README.md) — Korean-language page for Korean store owners

## Disclaimer

General information only — not tax, accounting or legal advice. All figures are estimates based on the numbers you enter; income tax, loan principal, guest refunds, damage and seasonal swings are not included. Airbnb and Vrbo are trademarks of their respective owners; KYKK Studio is not affiliated with either.

© 2026 KYKK Studio
