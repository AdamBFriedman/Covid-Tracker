# COVID-19 Tracker

The dashboard uses the World Health Organization's public data service for
weekly reported cases and deaths. Reporting varies by country, and confirmed
cases do not represent every infection. A missing weekly value means the
country did not report a number, not that the number was zero. Cumulative
totals may include older reports when a country has stopped reporting.
Recovery totals are not provided in this dataset.

The site requests WHO data directly in the browser; it does not require an API
key or a backend. See the [WHO data notes](https://data.who.int/dashboards/covid19/data)
for details and limitations.

## Development

Use Node.js 22.13 or later in the 22.x line, Node.js 24, or Node.js 26 or later.

```sh
npm ci
npm start
```

Run tests with `npm test`, check lint with `npm run lint`, and build with
`npm run build`. The production site is written to `build/`.
