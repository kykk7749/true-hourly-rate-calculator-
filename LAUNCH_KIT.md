# Launch Kit — True Hourly Rate Calculator (Free Web Tool)

Drafts for introducing the free calculator on Product Hunt, Reddit and similar communities.
Goal: share a genuinely useful free tool first, with no hype and no hard sell. The live page
handles the optional toolkit link on its own, so these posts can stay link-light.

Useful links:

- Live tool: https://kykk7749.github.io/true-hourly-rate-calculator-/
- Source: https://github.com/kykk7749/true-hourly-rate-calculator-
- Optional primary link if a post needs one: the live tool (not the paid toolkit)

Tone rules for all three posts:

- No capital-letter shouting, no "revolutionary", no fake urgency.
- Lead with the problem and the free tool. Don't paste checkout links into the post.
- Be honest that it covers one estimate, and reply to comments with real numbers.
- Skip posting if the account is brand new or the subreddit rules require flair/mod approval — read the rules first.

---

## 1. Product Hunt

**Name:** True Hourly Rate Calculator

**Tagline (58 chars):** See what you really earn per hour as a freelancer

**Short description:**
A free, no-sign-up calculator that turns your quoted rate into your true hourly rate — after
unbilled hours, taxes, platform fees and overhead — and tells you what you should charge.

**Topics:** Freelance, Productivity, Finance, Web App, No-Code

**Pricing:** Free

**Description (for the body field):**

You quote $120/hr. Then come the kick-off call, the "quick" extra revision, the emails,
the invoice you have to chase, the marketplace fee and the tax you set aside. By the time
you actually get paid, that $120 hour was worth about $55.

True Hourly Rate Calculator is a single free page that shows the gap in about 30 seconds:

- Toggle between an hourly rate or a fixed project fee
- Enter billable hours and the hidden non-billable hours
- Add tax reserve, platform/payment fee, monthly overhead and project length
- See your quoted rate next to your true hourly rate, with a clear leak badge
- See where your quoted value goes (take-home, tax, fees, overhead, unpaid time)
- Get the rate you should actually charge to hit your target take-home per hour

No account, no email, no data leaves your browser — it is plain HTML/CSS/JS.

It is a quick single-project check. If you want to compare every client, track retainers and
see a year of profit leakage, the page links to a $7.99 Excel/Google Sheets toolkit — but the
free calculator is complete on its own and you don't need the paid version to use it.

Feedback very welcome: what should the calculator measure next?

**First comment (maker comment):**

Hi! I built this because I kept seeing friends quote a nice-looking rate and then wonder why
their monthly take-home felt so low. Everything on the page runs locally in your browser.
If there's a number you'd want to see included (per-client view, retainer math, quarterly tax),
let me know in the comments and I'll see what I can do.

**Assets to upload:** `og-preview.png` (1200×630), plus 2–3 screenshots of the calculator
with an example filled in.

---

## 2. Reddit — r/freelance

**Title:** I made a free calculator that shows what your quoted rate really is per hour (hidden hours, fees, tax, overhead)

**Body:**

Sharing a small tool I built — it's free and there's no sign-up.

The idea is simple: most of us quote a rate based on billable hours only. Then the real
project includes the kick-off calls, the extra revision, the admin, the invoice chase, the
platform fee and the tax you need to set aside. The calculator puts all of that in one
place and shows:

- Your quoted rate vs. what you actually keep per hour of real work
- The % of your quote that's leaking
- A simple bar breakdown: take-home / tax reserve / fees / overhead / unpaid time
- The rate you'd need to charge to hit a target take-home rate

Example: $120/hr, 30 billable + 14 unbilled hours, 25% tax reserve, 5% fee, $200/mo
overhead → about $55/hr actually kept.

Link: https://kykk7749.github.io/true-hourly-rate-calculator-/

It's a one-project check, not a business dashboard. Would love feedback from anyone who
does project or retainer work — what did I miss? Does the non-billable number match what
you see in practice?

*(Note before posting: check the subreddit rules and self-promotion limits first. If link
posts are restricted, post the full text without the link and add it in a comment only if
someone asks.)*

---

## 3. Reddit — r/webdev

**Title:** Built a free freelance rate calculator as plain HTML/CSS/JS — no frameworks, no tracking, one page

**Body:**

Sharing a small side project: a free "true hourly rate" calculator for freelancers.

What's inside, technically:

- Plain `index.html` + one `styles.css` + one `app.js` — no build step, no dependencies
- All math client-side; nothing typed leaves the browser (no analytics, no fonts or scripts from third parties)
- Live updates on `input`, clamped/sanitized fields, pure calculation function exposed on `window.__THR` for tests
- Responsive layout, labelled inputs, visible focus states, `prefers-reduced-motion` support
- SEO extras: Open Graph image, `WebApplication` + `FAQPage` JSON-LD, sitemap and robots.txt
- Hosted for free on GitHub Pages

Demo: https://kykk7749.github.io/true-hourly-rate-calculator-/
Source: https://github.com/kykk7749/true-hourly-rate-calculator-

The calculation: revenue − platform fee − allocated overhead → tax reserve on profit →
divide by billable + non-billable hours. The recommendation solves the same formula backwards
for a target net rate.

Happy to hear code/layout/accessibility critiques — I'm sure there are edge cases I've
missed (e.g., what should happen when fees plus overhead exceed revenue).

---

## Short versions (X / Threads / Indie Hackers / Mastodon)

**Post A:**

What do you really earn per hour?

Type your quote, hidden hours, tax, fees and overhead into this free calculator and see the gap.
No sign-up, runs in your browser.

https://kykk7749.github.io/true-hourly-rate-calculator-/

**Post B:**

A $120/hr quote with 14 unbilled hours, 25% tax reserve, 5% fees and $200/mo overhead
is really about $55/hr.

Free 30-second check: https://kykk7749.github.io/true-hourly-rate-calculator-/

---

## Posting checklist

1. Open the live URL on desktop and phone once more before posting.
2. Add flair if the subreddit requires it; read rule 1–5 first.
3. For r/freelance and r/webdev: comment on other threads too — don't drop the link and leave.
4. Reply to feedback with concrete numbers; note genuinely useful requests for a next version.
5. Measure: links carry `utm_source=github_pages&utm_medium=free_calculator&utm_campaign=true_hourly_rate`;
   check Payhip's referrer stats after 48–72 hours before deciding whether to repost.
