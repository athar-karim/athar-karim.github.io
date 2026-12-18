# Portfolio Measurement

## Analytics Stack

The portfolio uses a layered measurement stack:

1. **Google Search Console**: Indexing, sitemap coverage, search queries, clicks, and average position.
2. **Google Analytics 4 (Opt-In)**: GA4 property: Athar Karim | GitHub Portfolio; web stream: https://athar-karim.github.io/; Measurement ID: G-CX1H0SPCW2. It stays behind the "Optional analytics" consent prompt and never loads until the visitor opts in.
3. **GoatCounter (Cookieless)**: Dashboard https://athar-karim.goatcounter.com/; endpoint https://athar-karim.goatcounter.com/count. No cookies, so no consent prompt is needed.
4. **Cloudflare Web Analytics (Cookieless)**: Beacon loaded from https://static.cloudflareinsights.com/beacon.min.js with the site token. No cookies, so no consent prompt is needed.

## How It Loads

Current public HTML routes share portfolio-analytics.js through site-bar.js; the homepage loads it directly. All scripts run only on the live host (https://athar-karim.github.io) in the top-level window, so local development and embedded frames are not counted. The cookieless trackers are injected once each and guarded against duplicate injection. The Google verification file and the isolated Hisab app iframe are not tracked separately. Its public wrapper is tracked; its content security policy is unchanged. No GA4 data is sent by the site script until the visitor opts in. Page paths contain no query string or fragment, and portfolio_demo_click carries only an allowlisted internal path. Advertising signals are not requested by this implementation. Google stream settings and enhanced measurement remain at their configured defaults.

## Adding Future Routes

For future public routes, use the shared site bar, or include the consent script directly, and extend the reviewed path allowlist in the script. Do not include inputs, email addresses, or data from inside demos in Analytics events.
