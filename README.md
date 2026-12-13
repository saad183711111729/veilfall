# Veilfall

Turn a sensitive HAR into a shareable performance waterfall with opaque groups, relative timings and no copied request text.

![Veilfall running with sample data](preview.png)

## Start in a minute

Download the source ZIP from **Code → Download ZIP**, extract it and open `index.html` in a current desktop Chrome or Edge browser. Keep the files together. No account, build step, package install or server required. Refreshing clears your session.

## Send a timing diagram with a bug report

1. In DevTools → Network, record the slow interaction and export a HAR. Treat even a sanitized capture as sensitive.
2. Choose **Open HAR**. Choose **500 ms or longer** or **HTTP errors** and sort by duration. Hover over a segment to see milliseconds.
3. **Save SVG** captures the current page of 30 rows. **Save JSON** writes all matching rows in the selected order. Neither is a HAR. Do not attach the source capture.

### What survives

A new object per request contains only integer fields. `id` is the one-based original position, `group` numbers origins by first encounter, `status` is the HTTP hundreds digit (0 for unknown). Entries without a usable origin share a fallback group. `start` is relative to the first request. `total`, `wait` and `receive` are rounded milliseconds. The gray remainder includes all other time. Wait and receive are capped at the available time, missing phases count as zero. P95 is nearest rank over the filtered set.

Supports 1–50,000 entries in UTF-8 HAR JSON up to 32 MiB, with valid timestamps and durations of at most a day. This is a deliberately lossy performance view. It cannot replay a session or guarantee anonymity.

## Verify or contribute

With Node.js 22 or 24, run `node --test test.cjs` and `node scan.cjs` in the extracted directory. The checks use built-in modules. To host a copy, serve this directory as static files over HTTPS. No server-side code or environment variables are needed.

See [Contributing](CONTRIBUTING.md), [security and privacy](SECURITY.md), [licenses](DEPENDENCIES.md) and the [change log](CHANGELOG.md).

Foldframe is the project label. Development included AI assistance. Released under the [MIT license](LICENSE).
