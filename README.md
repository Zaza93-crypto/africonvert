# AfriConvert

AfriConvert is a mobile-friendly static web application for African currency conversion and stock/ETF investment calculations.

## Included in this release
- Currency converter for selected African and major global currencies.
- Public reference FX feed from ExchangeRate-API's open endpoint (`open.er-api.com`).
- Displays the provider's last-update timestamp when available.
- African exchange directory: LuSE, JSE, NGX, NSE Kenya, GSE Ghana, BSE Botswana and ZSE.
- Manual stock quote entry, investment sizing, fees and dividend estimate calculator.
- Local-device conversion history using browser `localStorage`.
- GitHub Pages deployment workflow.

## Important data limitations
**Currency rates:** the public endpoint is a reference-rate service, not a bank or broker executable quote. Its rates are periodically refreshed; they are not guaranteed to be tick-by-tick live.

**Stock prices:** no live stock market data provider is configured. The exchange directory is not a live quote feed. Enter a price verified with your broker or exchange. Do not treat the example default calculator price as a current market quote.

To connect genuine live stock data, choose a provider with explicit coverage and redistribution rights for the target exchanges, then implement a server-side proxy. Do not put private provider API keys in this static GitHub Pages code: visitors can inspect browser JavaScript and network requests.

## Deploy on GitHub Pages
1. Create a GitHub repository named `africonvert` (public if using GitHub Free).
2. Upload the contents of this folder to the repository root. Ensure `index.html` is at the root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **GitHub Actions** as the source.
5. The included workflow `.github/workflows/pages.yml` publishes the site on pushes to `main`.
6. Wait for the workflow to finish, then open the Pages URL shown in repository Settings → Pages.

GitHub Pages serves static files only. No server-side secret storage or private API proxy is available in Pages itself.

## Local testing
Open `index.html` in a browser. For best results, use a local static server or publish to GitHub Pages because browser network and local-file restrictions can vary.

## Files
- `index.html` — application layout
- `styles.css` — responsive styling
- `app.js` — conversion, calculator and history logic
- `.github/workflows/pages.yml` — deployment workflow
- `.nojekyll` — disables Jekyll processing

## Disclaimer
AfriConvert is an educational calculation tool, not an investment adviser, broker or trading platform. Calculations exclude market-specific minimums and fees unless entered by the user. Verify prices, FX rates, taxes and distributions with authoritative providers before making decisions.
