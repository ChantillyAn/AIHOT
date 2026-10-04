import assert from "node:assert/strict";
import test from "node:test";
import { checkLayout, displayWidth, numbersSupported } from "../packages/backend/src/editorial/layout.ts";

const TITLE = "昆虫大小的飞行机器人，用 AI 控制后速度提高约 450%";
const SRC = "MIT researchers ... 450% faster ... 10 flips in 11 seconds ... may one day aid search and rescue.";

test("frontier: keeps a mark that is in the title, drops practice fields", () => {
  const l = checkLayout({ section: "frontier", mark: "「速度提高约 450%」", take: "掌心大小，11 秒内连翻 10 个跟头。", nameZh: "x", lineZh: "y", keywords: ["机器人", "机器人", "robotics"] }, TITLE, SRC);
  assert.equal(l.mark, "速度提高约 450%");
  assert.equal(l.take, "掌心大小，11 秒内连翻 10 个跟头。");
  assert.equal(l.nameZh, "");
  assert.equal(l.lineZh, "");
  assert.deepEqual(l.keywords, ["机器人", "robotics"]);
});

test("frontier: a mark not in the title, or a take with an invented number, is dropped", () => {
  const l = checkLayout({ section: "frontier", mark: "飞得更远五倍", take: "速度提高了 500%，但只在实验室测过。" }, TITLE, SRC);
  assert.equal(l.mark, "");
  assert.equal(l.take, "");
});

test("practice: a name wider than 12 is dropped, mark and take are cleared", () => {
  const l = checkLayout({ section: "practice", mark: "飞行机器人", take: "t", nameZh: "一个非常非常长的工具名字超过十二个字", lineZh: "MIT 斯隆：先说清用了什么工具。" }, TITLE, SRC);
  assert.equal(l.nameZh, "");
  assert.equal(l.mark, "");
  assert.equal(l.take, "");
  assert.equal(l.lineZh, "MIT 斯隆：先说清用了什么工具。");
});

test("widths and numbers", () => {
  assert.equal(displayWidth("NotebookLM"), 5);
  assert.equal(displayWidth("定制 GPT"), 4);
  assert.ok(numbersSupported("约 1,000 人", "about 1000 people"));
  assert.ok(!numbersSupported("约 2000 人", "about 1000 people"));
});

test("take: states the limit itself, never what the source left out", async () => {
  const { plainTake } = await import("../packages/backend/src/editorial/layout.ts");
  assert.equal(plainTake("构建验证契约并演化互补启发式，但原文未说明具体基准测试表现。"), "构建验证契约并演化互补启发式。");
  assert.equal(plainTake("解码精度大幅提升，但原文指出仍需更多数据。"), "解码精度大幅提升，但仍需更多数据。");
  assert.equal(plainTake("能提前半小时预警，但尚需电力公司验证。"), "能提前半小时预警，但尚需电力公司验证。");
  assert.equal(plainTake("原文未提及任何限制。"), "");
});

test("frontier: a mark worded its own way falls back to the stretch it shares with the title", async () => {
  const { sharedStretch } = await import("../packages/backend/src/editorial/layout.ts");
  const t = "AI助复原前罗马时代伊特鲁里亚墓葬感官体验";
  assert.equal(sharedStretch("沉浸式感官体验", t), "感官体验");
  assert.equal(sharedStretch("50 个高难度问题", "数学家列出 50 个高难度可验证数学问题"), "50 个高难度");
  assert.equal(sharedStretch("可迁移预测保留时间", "Nature：两步法实现小分子色谱保留时间可迁移预测"), "可迁移预测");
  assert.equal(sharedStretch("构建证据显式表征", "Nature MI：DeepEvidence 从知识检索转向证据综合"), "", "two shared characters are not the phrase");
  assert.equal(sharedStretch("词准确率达 61%", "Meta 发布 Brain2Qwerty v2：非侵入式脑信号实时解码文本"), "");
  assert.equal(checkLayout({ section: "frontier", mark: "沉浸式感官体验", take: "" }, t, t).mark, "感官体验");
});
