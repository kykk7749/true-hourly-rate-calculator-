# Korean Discount & Free-Shipping Break-Even Calculator (Free)

[![Open Free Calculator — live demo](https://img.shields.io/badge/Open%20Free%20Calculator-live%20demo-e3ab4b?style=for-the-badge&labelColor=10252a)](https://kykk7749.github.io/true-hourly-rate-calculator-/kr-margin/)

A free, browser-only calculator by **KYKK Studio** for Korean online store owners (Naver Smart Store, Coupang, own-brand shops): enter your regular price, unit cost and fee rate, then see how much per-unit margin a discount and free shipping burn — and how many extra sales you need to keep the same monthly profit. The calculator page itself is in Korean.

**Live demo:** https://kykk7749.github.io/true-hourly-rate-calculator-/kr-margin/ — free, no sign-up, nothing you type is stored or sent.

![Korean discount & free-shipping break-even calculator — regular net margin 8,225 KRW drops to 2,420 KRW after a 20% discount and free shipping](../assets/preview_kr_margin_calculator.png)

## What it does

- **Regular net margin per unit** — price − unit cost − packaging and supplies − (price × fee %).
- **Margin after the promo** — discounted price − unit cost − packaging and supplies − (discounted price × fee %) − the free-shipping cost you absorb. Fees are charged on the discounted price the customer actually pays.
- **Monthly profit and extra volume needed** — regular monthly profit ÷ promo margin per unit gives the monthly units required to match your current profit, plus the extra % and units compared with your current volume. If promo margin is zero or negative, no order volume makes it back.
- **Discount and free-shipping controls** — a 0–50% discount slider and a free-shipping cost field (presets at 0, 2,000, 3,000 and 3,500 KRW, or your own amount).
- **Where the price goes** — a bar comparison of unit cost, packaging, fees, shipping cost and net margin, regular price vs promo price.
- **Default example** — 15,000 KRW price, 5,000 KRW unit cost, 800 KRW packaging, 6.5% fee, 200 units a month, 20% off with 3,000 KRW free shipping: regular net margin 8,225 KRW (54.8% of price) drops to 2,420 KRW (20.2%), so you need +239.9% more units (+480 extra a month, 680 units in total) to keep the same monthly profit.

## How the numbers are calculated

```
regular net margin / unit = price − unit cost − packaging − (price × fee %)
promo net margin / unit   = price × (1 − discount) − unit cost − packaging − (promo price × fee %) − shipping cost absorbed
units needed              = regular monthly profit ÷ promo net margin per unit
```

## Highlights

- **100% static** — plain HTML, CSS and JavaScript, no build step, no third-party requests.
- **Private by design** — every calculation runs in your browser; nothing you type is stored or sent anywhere.
- **Fast and responsive** — works on phones, tablets and desktops, and respects reduced-motion preferences.
- **Accessible** — labelled inputs, keyboard-friendly controls and semantic headings.

## Need the full spreadsheet tracker?

This page checks one promo on one product. For the English edition of the same seller math, the **Etsy & Shopify Seller Profit OS 2027** is the full Excel & Google Sheets kit — 50-SKU Product Pricer, Discount Simulator (10%–50% off + free shipping with extra-volume warnings), Monthly Break-Even Tracker ($2K / $5K / $10K targets), 2027 Fee Reference, dashboard charts and a 6-page Quick-Start Playbook (PDF). One-time $17.99 (regular $19.00), instant download, no macros, no subscription.

![Etsy & Shopify Seller Profit OS 2027 — Excel & Google Sheets dashboard](../assets/preview_etsy_shopify_profit_os.png)

[**Get the Profit OS 2027 — $17.99 →**](https://payhip.com/b/MeukO?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=kr-margin)

- Korean edition (30-product sales margin, break-even and discount simulator workbook, 25,000 KRW): the creator's expert page at https://kmong.com/@kykkstudio — also linked from the calculator page itself.
- Every Excel & Google Sheets template from the studio: **KYKK Studio store on Payhip** → https://payhip.com/kykkstudio?utm_source=github&utm_medium=readme&utm_campaign=true-hourly-rate-calculator-&utm_content=kr-margin-store

## More free calculators in this repo

- [True Hourly Rate Calculator](../README.md) — what freelancers, consultants and agencies really keep per hour
- [Discount & Free Shipping Profit Calculator](../discount-margin/README.md) — the English version of this promo math, for Etsy & Shopify sellers
- [Airbnb & STR Host Profit Calculator](../airbnb-profit/README.md) — what short-term rental hosts keep per booked night

## Disclaimer

General information only — not tax, accounting or legal advice. All figures are estimates based on the numbers you enter; returns, ad spend, VAT, rent and labour are not included. Etsy, Shopify, Naver Smart Store and Coupang are trademarks of their respective owners; KYKK Studio is not affiliated with any of them.

© 2026 KYKK Studio
