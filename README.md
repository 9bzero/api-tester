# api-tester

![api-tester screenshot](docs/screenshot.png)

<!-- Live demo: add the GitHub Pages link here once Pages is enabled and the deploy workflow has run. -->

Lightweight in-browser HTTP client for quick API checks. Send requests and inspect the response without installing a desktop client.

## Features

- GET, POST, PUT, PATCH, and DELETE requests
- Custom request headers
- Request body editor
- Response status, headers, body, and elapsed time
- JSON response formatting
- Sending a new request aborts the one still in flight
- Copy the current request as a cURL command, with secret headers redacted by default

## Copy as cURL

**Copy as cURL** copies an equivalent shell command (method, URL, headers, and body, with safe shell quoting) for the current request. Values of `Authorization`, `Cookie`, and `X-Api-Key` headers — and secret-looking query parameters such as `api_key` or `token` — are replaced with `<redacted>` by default, so the command is safe to paste into an issue or chat. Tick **Include secret header values in cURL** only when you deliberately want the real values in your clipboard.

## Run

```bash
npm ci
npm run dev
```

## Build

```bash
npm test
npm run build
npm run preview
```

## Notes

Requests run directly from the browser, so target APIs must allow the app's origin through CORS. Header values are kept only in page memory; do not paste production secrets into a shared or untrusted deployment.
