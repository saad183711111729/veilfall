"use strict";
const ms = (n) =>
  Number.isFinite(n) && n >= 0 && n <= 86400000 ? Math.round(n) : 0;
function extract(har) {
  const src = har?.log?.entries;
  if (!Array.isArray(src) || !src.length || src.length > 50000)
    throw Error("Expected 1–50,000 HAR entries.");
  const groups = new Map();
  const rows = src.map((e, i) => {
    const t = Date.parse(e?.startedDateTime);
    if (
      !Number.isFinite(t) ||
      typeof e.startedDateTime !== "string" ||
      !Number.isFinite(e.time) ||
      e.time < 0 ||
      e.time > 86400000
    )
      throw Error("Invalid timestamp or duration in entry " + (i + 1));
    let origin = "unknown";
    try {
      origin = new URL(e.request.url).origin;
    } catch {}
    if (!groups.has(origin)) groups.set(origin, groups.size + 1);
    const total = ms(e.time),
      wait = Math.min(total, ms(e.timings?.wait)),
      receive = Math.min(total - wait, ms(e.timings?.receive));
    const code = e.response?.status;
    return {
      id: i + 1,
      group: groups.get(origin),
      start: t,
      total,
      wait,
      receive,
      status:
        Number.isInteger(code) && code >= 100 && code < 600
          ? Math.floor(code / 100)
          : 0,
    };
  });
  rows.sort((a, b) => a.start - b.start);
  const start = rows[0].start;
  return rows.map((r) => ({ ...r, start: r.start - start }));
}
function select(rows, filter, longest) {
  return rows
    .filter((r) =>
      filter === "errors"
        ? r.status >= 4
        : filter === "slow"
          ? r.total >= 500
          : true,
    )
    .sort((a, b) => (longest ? b.total - a.total : a.start - b.start));
}
function chart(rows, span) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Relative network timings in milliseconds" width="1040" height="${rows.length * 34 + 80}" viewBox="0 0 1040 ${rows.length * 34 + 80}" font-family="monospace" font-size="13" fill="#123645"><rect width="100%" height="100%" fill="#fff"/><text x="12" y="19">VEILFALL   /   Setup (gray) · Wait (green) · Receive (blue)</text><text x="12" y="48">ID    Group  HTTP</text><text x="952" y="48">Total</text>`;
  const scale = 710 / Math.max(span, 1);
  for (let i = 0; i <= 4; i++)
    s += `<path d="M${192 + i * 177.5} 57v${rows.length * 34}" stroke="#dae3ea"/><text text-anchor="middle" x="${192 + i * 177.5}" y="48">${Math.round((i * span) / 4)}ms</text>`;
  rows.forEach((r, i) => {
    const y = 69 + i * 34;
    s += `<text x="12" y="${y + 8}">${r.id}</text><text x="68" y="${y + 8}">G${r.group}</text><text x="123" y="${y + 8}">${r.status ? r.status + "xx" : "—"}</text><text x="952" y="${y + 8}">${r.total} ms</text>`;
    let x = 192 + r.start * scale;
    for (const [n, c] of [
      [r.total - r.wait - r.receive, "#95acba"],
      [r.wait, "#008778"],
      [r.receive, "#596cdb"],
    ]) {
      if (n)
        s += `<rect x="${x}" y="${y - 6}" width="${Math.max(0.8, n * scale)}" height="17" rx="3" fill="${c}"><title>${n} ms</title></rect>`;
      x += n * scale;
    }
  });
  return s + "</svg>";
}
if (typeof module !== "undefined") module.exports = { extract, chart, select };
