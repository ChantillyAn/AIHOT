// 可选模块。它们只对 AI 行业有意义：做别的行业时两项都设为 false，或者按 docs/customize.md 整块删掉。
// 关掉以后：导航里不再出现入口，对应的定时任务不再运行，页面与接口返回 404。

export const FEATURES = {
  /** 模型榜：汇总公开评测，按公开方法 v15 计算共识排名（/leaderboard）。每天抓 4 次评测来源。 */
  leaderboard: false,
  /** Codex 重置监控：盯 OpenAI Codex 负责人在 X 上的额度重置公告（/codex-reset）。需要 SocialData。 */
  codexResetMonitor: false,
} as const;

/**
 * 采集节奏。`dailyAt` 填北京时间 "HH:MM"：RSS、网页列表、JSON 接口这三类信源每天只在这个时刻抓一次，
 * 不再按产出自动调间隔，后台信源页里的“频率”也不再起作用（抓取失败照旧过一阵重试，手动“抓一次”不受影响）。
 * 设为 null 回到框架原来的做法：每个信源按自己的间隔抓，每天 04:20 自动调整（docs/sources.md）。
 * X 账号和公众号按次计费，走各自的节奏，不看这一项。
 */
export const COLLECTION = {
  dailyAt: "06:00" as string | null,
} as const;
