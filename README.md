# lantern

RayChi 的公开阅读站，使用 Next.js 展示已发布的文章、帖子和站点内容。内容由 [wellspring](https://github.com/raychi-space/wellspring) 提供。

## 本地开发

使用 Node.js 26，并先本地启动 wellspring。

```bash
npm ci
npm run dev
```

开发站点默认在 `http://127.0.0.1:3000`。如需连接其他本地后端，设置 `RAYCHI_API_URL`，默认值是 `http://127.0.0.1:8080`。

## 验证

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

## 主题切换

右上角的主题按钮会记住本站的配色偏好。切到深蓝时，主题帘从页顶落下；切回米白时向上收起。浏览器未提供视图过渡或系统启用减少动态效果时，按钮直接换色。

## 拾阅

`/reading` 的热榜、最新和周期汇总都来自 AIHOT。上游短暂中断时显示可用缓存；没有缓存时显示重试入口。首页继续按实际拾阅内容选择摘要。

## 文章阅读

从首页、文章列表、帖子时间线、回顾或搜索打开内容，可返回原结果，恢复筛选、分页与键盘焦点。文章的返回入口位于标题上方及文末，帖子的入口位于时间线上方。直接访问详情时返回相应总表。

RSS 订阅地址为 `/feed.xml`。旧「更多」页面地址 `/more` 返回站内 404。

搜索可以切换全部、文章和帖子。本页结果数随类型变化，切换类型保留关键词并回到第一页。拾阅和搜索暂时不可用时，可按原条件重试。
