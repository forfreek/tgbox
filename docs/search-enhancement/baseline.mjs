// Local SQLite reproduction of access.ts search SQL, not a D1 integration test.

import { writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec(
  "CREATE VIRTUAL TABLE entries_fts USING fts5(title, username, tag_names, tokenize='trigram')",
);
const topics = [
  [
    "软件资源分享频道",
    "software_demo",
    "软件 工具",
    "軟體資源分享頻道",
    "软件 频道",
    "software",
    "找免费电脑工具",
  ],
  [
    "人工智能资讯频道",
    "ainews_demo",
    "人工智能 AI",
    "人工智能資訊頻道",
    "人工智能 频道",
    "AI news",
    "每天看大模型行业动态",
  ],
  [
    "Python编程学习群",
    "python_demo",
    "Python 编程",
    "Python編程學習群",
    "Python 学习",
    "Python",
    "想学蟒蛇语言开发",
  ],
  [
    "电子书阅读频道",
    "ebooks_demo",
    "电子书 阅读",
    "電子書閱讀頻道",
    "电子书 频道",
    "ebooks",
    "寻找数字图书资源",
  ],
  [
    "PDF文件处理机器人",
    "pdf_demo",
    "PDF 文档",
    "PDF文件處理機器人",
    "PDF 机器人",
    "PDF",
    "合并拆分文档工具",
  ],
  [
    "英语口语学习群",
    "english_demo",
    "英语 口语",
    "英語口語學習群",
    "英语 学习",
    "English",
    "练习外语会话",
  ],
  [
    "开源项目分享频道",
    "opensource_demo",
    "开源 GitHub",
    "開源項目分享頻道",
    "开源 频道",
    "open source",
    "发现代码仓库",
  ],
  [
    "摄影作品交流群",
    "photo_demo",
    "摄影 相机",
    "攝影作品交流群",
    "摄影 群",
    "photography",
    "交流拍照技巧",
  ],
  [
    "电影资讯频道",
    "movies_demo",
    "电影 影视",
    "電影資訊頻道",
    "电影 频道",
    "movies",
    "关注新片上映消息",
  ],
  [
    "音乐欣赏交流群",
    "music_demo",
    "音乐 歌曲",
    "音樂欣賞交流群",
    "音乐 群",
    "music",
    "分享好听的曲子",
  ],
];
const insert = db.prepare(
  "INSERT INTO entries_fts(rowid,title,username,tag_names) VALUES(?,?,?,?)",
);
const cases = [];
for (const [i, t] of topics.entries()) {
  const [title, username, tags, traditional, multi, english, intent] = t;
  insert.run(i + 1, title, username, tags);
  for (const [category, query] of [
    ["title", title],
    ["username", username],
    ["handle", `@${username}`],
    ["url", `https://t.me/${username}`],
    ["traditional", traditional],
    ["multiword", multi],
    ["english", english],
    ["intent", intent],
    ["short", title.slice(0, 2)],
    ["case", username.toUpperCase()],
  ])
    cases.push({ id: cases.length + 1, category, query, expected: i + 1 });
}
const match = db.prepare(
  "SELECT rowid AS id FROM entries_fts WHERE entries_fts MATCH ? ORDER BY rank LIMIT 20",
);
const like = db.prepare(
  "SELECT rowid AS id FROM entries_fts WHERE title LIKE ? ESCAPE '\\' OR username LIKE ? ESCAPE '\\' OR tag_names LIKE ? ESCAPE '\\' LIMIT 20",
);
const results = cases.map((c) => {
  const q = c.query.trim();
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const rows =
    [...q].length >= 3
      ? match.all(`"${q.replaceAll('"', '""')}"`)
      : like.all(pattern, pattern, pattern);
  const rank = rows.findIndex((r) => r.id === c.expected) + 1;
  return { ...c, returned: rows.map((r) => r.id), rank: rank || null };
});
const categories = Object.fromEntries(
  [...new Set(cases.map((c) => c.category))].map((k) => {
    const group = results.filter((r) => r.category === k);
    return [k, { cases: group.length, hitAt3: group.filter((r) => r.rank && r.rank <= 3).length }];
  }),
);
const report = {
  scope:
    "Synthetic single-target Bot SQL reproduction; not production accuracy or Pagefind coverage",
  node: process.version,
  sqlite: db.prepare("select sqlite_version() as v").get().v,
  count: results.length,
  hitAt3: results.filter((r) => r.rank && r.rank <= 3).length,
  categories,
  results,
};
writeFileSync(new URL("./BASELINE.json", import.meta.url), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ count: report.count, hitAt3: report.hitAt3, categories }, null, 2));
db.close();
