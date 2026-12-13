let rows = [],
  page = 0,
  visible = [],
  drawing = "",
  epoch = 0;
function load(source, mode) {
  rows = extract(source);
  $("mode").textContent = mode;
  $("filter").value = "all";
  $("sort").selectedIndex = 0;
  render(0);
  message();
}
function render(index) {
  visible = select(rows, $("filter").value, $("sort").selectedIndex);
  const count = visible.length,
    pages = Math.ceil(count / 30);
  page = Math.max(0, Math.min(index, pages - 1));
  const span = visible.reduce((m, r) => Math.max(m, r.start + r.total), 0);
  const durations = visible.map((r) => r.total).sort((a, b) => a - b);
  $("stats").innerHTML = stats({
    Requests: count,
    "Origins / groups": new Set(visible.map((r) => r.group)).size,
    "P95 duration": count
      ? durations[Math.ceil(count * 0.95) - 1] + " ms"
      : "—",
    "HTTP errors": visible.filter((r) => r.status >= 4).length,
  });
  drawing = chart(visible.slice(page * 30, page * 30 + 30), span);
  $("chart").innerHTML = count ? drawing : "No matching requests.";
  $("page").textContent = count ? `Page ${page + 1} of ${pages}` : "";
  $("prev").disabled = !page;
  $("next").disabled = page + 1 >= pages;
  $("svg").disabled = $("json").disabled = !count;
}
$("sample").onclick = () => {
  epoch++;
  load(
    {
      log: {
        entries: Array.from({ length: 16 }, (_, i) => ({
          startedDateTime: new Date(10000 + i * 58).toISOString(),
          time: 200 + ((i * 113) % 740),
          request: { url: "https://s" + (i % 3) + ".example.org" },
          response: { status: i === 6 ? 503 : 200 },
          timings: {
            wait: 110 + ((i * 67) % 350),
            receive: 70 + ((i * 29) % 110),
          },
        })),
      },
    },
    "Example",
  );
};
$("pick").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = "";
  const version = ++epoch;
  rows = [];
  render(0);
  $("mode").textContent = "Reading";
  try {
    if (f.size > 32 * 1024 ** 2) throw Error();
    const raw = await f.text();
    if (version === epoch) load(JSON.parse(raw), "Local HAR");
  } catch {
    if (version === epoch) {
      $("mode").textContent = "No data";
      message(
        "Could not read this capture. Check HAR JSON, timestamps and durations. Limit 32 MiB and 50,000 requests.",
      );
    }
  }
};
$("sort").onchange = $("filter").onchange = () => render(0);
$("prev").onclick = () => render(page - 1);
$("next").onclick = () => render(page + 1);
$("svg").onclick = () => save("timings.svg", drawing, "image/svg+xml");
$("json").onclick = () =>
  save("timings.json", JSON.stringify(visible, null, 2), "application/json");
$("sample").click();
