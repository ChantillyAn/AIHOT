// 站点身份和读者看得到的文案。换成你的行业时，先改这个文件。
// 网页和后端都读它；改完重新构建（docker compose up --build）即可生效。
// 域名不在这里：部署时用环境变量 SITE_URL 设置。

export const SITE = {
  /** 站名：导航、页面标题、分享图、RSS、MCP、后台都用它。 */
  name: "广艺 AI 学术站",
  /**
   * 行业词：拼进默认说法里，比如“AI 日报”“AI 动态”。
   * 改成“法律”“HR”“黄金”之类，页面上就会变成“法律日报”“法律动态”。
   */
  subject: "AI",
  /** 首页的完整标题（浏览器标签、搜索结果）。 */
  homeTitle: "广艺 AI 学术站 · AI 学术前沿与学术实践",
  /** 一句话介绍：搜索引擎、分享卡片、RSS、llms.txt 会用。 */
  description: "AI 推动的科学发现和研究进展，以及老师和科研人员用 AI 的方法、工具和案例。全自动收录，每条附原文链接。",
  /** 首页左上角和侧边栏下面的一行小字。 */
  tagline: "AI 学术前沿与学术实践",
  /** 界面语言（HTML lang、og:locale）。 */
  locale: "zh-CN",
  /** 默认域名，只在没设置 SITE_URL 时使用。 */
  defaultUrl: "http://localhost:3000",
  /**
   * MCP 工具名的前缀（小写字母、数字、下划线），工具会叫 myhot_get_latest、myhot_search……
   * 已经有人接入后就不要再改。
   */
  mcpPrefix: "guangyi_sci",
  /** 对外联系邮箱（选填）：使用规则、llms.txt、响应头里会写。 */
  contactEmail: null as string | null,
  /** 页脚的一行小字（选填）。 */
  footerNote: "由 AIHOT 开源框架驱动",
  /** 中国大陆网站的 ICP 备案号（选填），填了就显示在页脚并链接到工信部备案系统。 */
  icp: null as string | null,
  /** 结构化数据里的网站运营者（搜索引擎用）。 */
  organization: {
    name: "广艺 AI 学术站",
    /** 创始人（选填）：{ name, url, description }。 */
    founder: null as null | { name: string; url?: string; description?: string },
  },
  /** 抓取信源时报上的名字（User-Agent 里用），不要冒用别的站。 */
  crawlerName: "GuangyiSciBot",
} as const;

/** 关于页的文案。数字（信源数、收录数、精选数、日报期数）来自站内实时统计，不用写在这里。 */
export const ABOUT = {
  kicker: `关于 ${SITE.name}`,
  /** 大标题：第一行正常颜色，第二行强调色。 */
  headline: ["AI 在科研和教学里做了什么，", "每条都能查到原文。"] as [string, string],
  /** 标题下面的一段话。{sources} 会换成实时的信源数。 */
  lead: `${SITE.name} 每天从 {sources} 个信源里挑选 AI 参与的科研进展，以及老师和科研人员用 AI 的方法和案例，写成中文摘要，每条附原文链接。每天早上 8 点出一份日报。免费，不用注册。`,
  /** 信源河动画下面的四个环节。 */
  steps: {
    collect: "AI 实验室的博客、科学期刊和科学媒体、预印本、数学家和科学家的个人博客、高校和教师的公开分享；每天北京时间 06:00 统一抓一次。",
    store: "抓到的都存下来；同一件事的多篇报道归到一起，事件页按时间排出它后来的进展。",
    select: "模型先看是不是 AI 参与的学术内容、有没有实际信息，再写中文标题、摘要和推荐理由；营销稿和重复转发进不来。",
    publish: "每天 08:00 出日报，周一出周报，每月 1 日出月报。",
  },
  /**
   * 作者块（选填），null 就不显示。
   * avatarSourceId：一个 X 账号信源的 id，头像取它的（选填）。
   * 二维码在后台“设置”里上传，或者放进 industry/brand/contact/；没有二维码就不显示那张卡片。
   */
  maker: null as null | {
    name: string;
    greeting: string[];
    avatarSourceId?: string | null;
    wechat?: { title: string; note: string };
    feishu?: { title: string; note: string };
  },
  /** 页面底部的版权与下架说明（结尾会接“反馈页”的链接）。 */
  copyright: `${SITE.name} 是聚合摘要和阅读索引，原文版权归各来源所有。如果你是来源方，希望更正、下架或调整展示方式，可以通过`,
} as const;

/**
 * 主题页（/topics）的文案和分组。分组的 key 只能是 company、field、genre（topics.json 里每个主题的 group），
 * 这里定它们的显示名、说明和在页面上的先后。
 */
export const TOPICS_PAGE = {
  title: "按主题看 AI 学术",
  /** {count} 会换成主题数。 */
  lead: "按学科、研究与教学、机构浏览 {count} 个主题，持续汇集相关精选。",
  description: "按学科（数学、生物医学、物理……）、研究与教学（科学发现、质疑与复核、论文写作、教学与课堂……）和机构浏览 AI 学术进展。",
  groups: [
    { key: "field", name: "学科", blurb: "按学科看 AI 参与的研究" },
    { key: "genre", name: "研究与教学", blurb: "按事情看：发现、复核、工具、写作、教学……" },
    { key: "company", name: "机构", blurb: "按机构看：谁做了什么、被怎样检验" },
  ],
} as const;

/** “AI 日报”这类说法：行业词和名词之间，英文词加空格，中文词不加。 */
export function withSubject(noun: string): string {
  return /[A-Za-z0-9]$/.test(SITE.subject) ? `${SITE.subject} ${noun}` : `${SITE.subject}${noun}`;
}
