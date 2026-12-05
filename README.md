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

## 文章阅读

从首页、文章列表或搜索结果打开文章时，可以在标题上方和文末返回来源。搜索结果保留关键词、筛选与分页位置；直接打开普通文章地址时，返回入口指向文章列表。
