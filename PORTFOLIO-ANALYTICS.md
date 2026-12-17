# Portfolio measurement

GA4 property: Athar Karim | GitHub Portfolio; web stream: https://athar-karim.github.io/; Measurement ID: G-CX1H0SPCW2. Current public HTML routes share portfolio-analytics.js through site-bar.js; the homepage loads it directly. The Google verification file and the isolated Hisab app iframe are not tracked separately. Its public wrapper is tracked; its content security policy is unchanged. No data is sent by the site script until the visitor opts in. Page paths contain no query string or fragment, and portfolio_demo_click carries only an allowlisted internal path. Advertising signals are not requested by this implementation. Google stream settings and enhanced measurement remain at their configured defaults.

For future public routes, use the shared site bar, or include the consent script directly, and extend the reviewed path allowlist in the script. Do not include inputs, email addresses, or data from inside demos in Analytics events.
