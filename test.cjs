const test = require("node:test"),
  a = require("node:assert/strict"),
  { extract, select, chart } = require("./core");
const item = {
  startedDateTime: "2025-06-03T00:00:00Z",
  time: 610,
  request: {
    url: "https://sensitive.invalid/?q=hidden",
    postData: { text: "private" },
  },
  response: { status: 503 },
  timings: { wait: 501, receive: 500 },
};
const read = (...entries) => extract({ log: { entries } });
test("only fixed numeric keys leave the capture", () => {
  const x = read(item);
  a.deepEqual(x, [
    {
      id: 1,
      group: 1,
      status: 5,
      start: 0,
      total: 610,
      wait: 501,
      receive: 109,
    },
  ]);
  a.doesNotMatch(chart(x, 610), /hidden|private|sensitive|2025/);
});
test("relative time sorted, same origin", () => {
  const r = read({ ...item, startedDateTime: "2025-06-03T00:00:02Z" }, item);
  a.equal(r[1].start, 2000);
  a.equal(r[1].group, 1);
});
test("untrusted values cannot supply markup", () => {
  let x = read({
    ...item,
    response: { status: "<script>" },
    timings: { wait: "attack" },
  });
  a.equal(x[0].status, 0);
  a.equal(x[0].wait, 0);
});
test("empty and broken captures rejected", () => {
  a.throws(() => read());
  a.throws(() => read({ ...item, time: -1 }));
});
test("error and slow filters", () => {
  const r = read(item, { ...item, time: 1, response: { status: 200 } });
  for (let k of ["errors", "slow"]) a.equal(select(r, k).length, 1);
});
