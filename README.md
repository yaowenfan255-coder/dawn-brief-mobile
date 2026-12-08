# 晨读 · 手机端

由 GitHub Actions 每 20 分钟抓取全球 50 余家媒体的 RSS，聚类、翻译后生成静态 JSON，通过 GitHub Pages 托管。

- 手机浏览器打开 Pages 地址即可阅读，可“添加到主屏幕”
- 电脑关机也能用
- 阅读状态/收藏保存在手机本地

数据来源见 `lib/feeds.js`。构建：`node scripts/collect.mjs`，输出 `public/data/latest.json`。
