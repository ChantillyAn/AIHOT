// Re-checks the underlined phrase (layout.mark) of the frontier items on the site against the current rule,
// from the content understanding the model already wrote (its receipt): no model call, nothing paid.
// Prints what would change; --apply writes it.
//   node --env-file=.env scripts/refresh-marks.ts [--apply]
import { parseArgs } from "node:util";
import { closeDb, sql } from "@aihot/backend/db";
import { checkLayout } from "@aihot/backend/editorial/layout";

const { values } = parseArgs({ options: { apply: { type: "boolean", default: false } } });

const rows = await sql<{ analysis_id: number; title: string; mark: string | null; response: unknown }[]>`
  SELECT an.id AS analysis_id, p.title, an.output->'layout'->>'mark' AS mark, r.response
  FROM publications p
  JOIN LATERAL (SELECT id, output, receipt_ids FROM analyses WHERE article_id = p.article_id ORDER BY id DESC LIMIT 1) an ON true
  JOIN receipts r ON r.id = ANY(an.receipt_ids) AND r.purpose = 'understand_article'
  WHERE p.selected AND p.visibility = 'public' AND p.category = 'frontier' AND an.output ? 'layout'`;

/** The JSON the model answered with, from an OpenAI-style chat completion. */
function draftOf(response: unknown): Record<string, unknown> | null {
  const content = (response as { choices?: Array<{ message?: { content?: unknown } }> })?.choices?.[0]?.message?.content;
  if (typeof content !== "string") return null;
  const text = content.trim().replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, "");
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
}

let changed = 0;
for (const row of rows) {
  const draft = draftOf(row.response);
  if (!draft) continue;
  const mark = checkLayout({ ...draft, section: "frontier" }, row.title, "").mark;
  if (mark === (row.mark ?? "")) continue;
  changed += 1;
  console.log(`${row.title.slice(0, 40)} | model: ${String(draft.mark ?? "")} | was: ${row.mark || "—"} | now: ${mark || "—"}`);
  if (values.apply) await sql`UPDATE analyses SET output = jsonb_set(output, '{layout,mark}', ${sql.json(mark as never)}) WHERE id = ${row.analysis_id}`;
}
console.log(`${rows.length} frontier items checked, ${changed} ${values.apply ? "updated" : "would change (run with --apply to write)"}`);
await closeDb();
