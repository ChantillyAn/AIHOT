// A site that collects once a day (industry/features.ts COLLECTION.dailyAt): a feed is due again at the
// next daily time whenever it was read, a failed read is retried the same day, and the nightly interval
// adjustment leaves it alone.
import { tag } from "./setup.ts";
import assert from "node:assert/strict";
import http from "node:http";
import { after, test } from "node:test";
import { COLLECTION } from "@aihot/industry/features";
import { config } from "@aihot/backend/config";
import { closeDb, sql } from "@aihot/backend/db";
import { stopBoss } from "@aihot/backend/jobs/queue";
import { adaptIntervals, collectSource, nextDailyRun } from "@aihot/backend/sources/collect";

const T = tag();
const SOURCE = `test-daily-${T}`;
let broken = false;
const server = http.createServer((_req, res) => {
  res.writeHead(200, { "content-type": "application/rss+xml" });
  res.end(broken ? "<not-feed/>" : `<rss version="2.0"><channel><title>Feed</title><item><title>Daily ${T}</title><link>https://example.org/daily-${T}/1</link><pubDate>${new Date().toUTCString()}</pubDate></item></channel></rss>`);
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
config.allowPrivateNetworkFetch = true;

after(async () => {
  await sql`DELETE FROM articles WHERE source_id = ${SOURCE}`;
  await sql`DELETE FROM sources WHERE id = ${SOURCE}`;
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await stopBoss();
  await closeDb();
});

const at = (beijing: string) => Date.parse(`${beijing}+08:00`);

test("the next daily run is the first such Beijing time after now", () => {
  assert.equal(nextDailyRun("06:00", at("2026-12-13T05:59:00")).getTime(), at("2026-12-13T06:00:00"));
  assert.equal(nextDailyRun("06:00", at("2026-12-13T06:00:00")).getTime(), at("2026-12-14T06:00:00"), "a run on the minute is due tomorrow, not again now");
  assert.equal(nextDailyRun("06:00", at("2026-12-13T23:30:00")).getTime(), at("2026-12-14T06:00:00"));
  assert.equal(nextDailyRun("0:05", at("2026-12-31T00:05:01")).getTime(), at("2027-01-01T00:05:00"));
  assert.throws(() => nextDailyRun("24:00"), /dailyAt/);
  assert.throws(() => nextDailyRun("6am"), /dailyAt/);
});

test("a feed collected daily is due at the daily time, retries a failure the same day and keeps its interval", { skip: COLLECTION.dailyAt === null }, async () => {
  await sql`INSERT INTO sources (id, name, kind, config, tier, participation_mode, interval_minutes, cursor, next_fetch_at)
            VALUES (${SOURCE}, 'Test daily', 'rss', ${sql.json({ feedUrl: `${base}/feed.xml` })}, 'T1', 'editorial', 30, ${sql.json({ initializedAt: new Date().toISOString() })}, now())`;
  const row = async () =>
    (await sql<{ next: Date; interval: number; retry: number; health: string }[]>`
      SELECT next_fetch_at AS next, interval_minutes AS interval, round(extract(epoch FROM next_fetch_at - now()) / 60)::int AS retry, health
      FROM sources WHERE id = ${SOURCE}`)[0]!;

  const before = nextDailyRun(COLLECTION.dailyAt!);
  assert.equal((await collectSource(SOURCE)).created, 1);
  let r = await row();
  // The daily time may pass between the two lines above: either side of it is right.
  assert.ok([before.getTime(), nextDailyRun(COLLECTION.dailyAt!).getTime()].includes(r.next.getTime()), "due at the next daily time, not half an hour later");
  assert.equal(r.interval, 1440, "the admin and the health checks see a daily source");

  broken = true;
  assert.equal((await collectSource(SOURCE)).status, "failed");
  r = await row();
  assert.deepEqual([r.retry, r.health], [120, "degraded"], "the first retry comes two hours later, not tomorrow");
  assert.equal((await collectSource(SOURCE)).status, "failed");
  assert.equal((await row()).retry, 180);

  broken = false;
  assert.equal((await collectSource(SOURCE)).status, "ok");
  r = await row();
  assert.ok(r.next.getTime() - Date.now() <= 86_400_000 && r.next.getTime() > Date.now(), "after a late success the source is back on the daily time");
  assert.equal(r.health, "ok");

  await adaptIntervals();
  assert.equal((await row()).interval, 1440, "the nightly adjustment does not put it back on an hourly interval");
});
