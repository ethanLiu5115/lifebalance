# LifeBalance 部署指南

**版本**：v1.0.0  
**更新时间**：2026-06-28

---

## 🚀 快速部署方案

### 方案1：Vercel（推荐，最简单）

**优势**：
- ✅ 零配置，自动部署
- ✅ 支持 Git 自动更新
- ✅ 全球 CDN
- ✅ 免费额度足够个人使用

**步骤**：

1. **准备代码库**
```bash
cd /Users/liuyifei/PycharmProjects/LifeBalance
git init
git add .
git commit -m "Initial commit - LifeBalance v1.0.0"
git remote add origin https://github.com/YOUR_USERNAME/lifebalance.git
git push -u origin main
```

2. **安装 Vercel CLI**
```bash
npm install -g vercel
```

3. **部署**
```bash
vercel login      # 登录（用 GitHub 账号）
vercel            # 首次部署，按提示操作
```

4. **后续更新**
```bash
vercel --prod     # 部署到生产环境
```

---

### 方案2：Netlify

**步骤**：

1. **构建项目**
```bash
npm run build
```

2. **上传 dist 目录**
- 访问 https://app.netlify.com/drop
- 拖拽 `dist/` 文件夹到页面

或者使用 CLI：
```bash
npm install -g netlify-cli
netlify-cli deploy --prod --dir=dist
```

---

### 方案3：GitHub Pages

**步骤**：

1. **修改 vite.config.ts**
```typescript
export default defineConfig({
  base: '/lifebalance/',  // 添加仓库名称
  // ... 其他配置
})
```

2. **安装 gh-pages**
```bash
npm install -D gh-pages
```

3. **添加部署脚本到 package.json**
```json
{
  "scripts": {
    "deploy": "gh-pages -d dist"
  }
}
```

4. **部署**
```bash
npm run build
npm run deploy
```

访问：https://YOUR_USERNAME.github.io/lifebalance/

---

### 方案4：静态服务器（最灵活）

**步骤**：

1. **构建**
```bash
npm run build
```

2. **上传 dist/ 目录到任何静态托管服务**：
   - AWS S3 + CloudFront
   - 阿里云 OSS
   - 腾讯云 COS
   - Cloudflare Pages

---

## ⚡ 快速测试（本地模拟生产环境）

```bash
# 预览生产构建
npm run preview

# 访问 http://localhost:4173/
```

---

## 📦 当前构建产物

```
dist/
├── index.html                    (0.53 kB)
└── assets/
    ├── index.css                 (21.19 kB)
    └── index.js                  (218.04 kB)
```

---

## 🔧 生产环境优化建议

### 1. 启用 Gzip/Brotli 压缩

Vite 默认已启用 gzip。如需 Brotli：
```bash
npm install -D vite-plugin-compression
```

### 2. 配置 HTTPS

所有推荐方案（Vercel/Netlify/GitHub Pages）都自动启用 HTTPS。

### 3. 添加自定义域名

在托管平台配置自定义域名即可。

---

## 📝 部署前检查清单

- [ ] TypeScript 编译通过
- [ ] Vite 构建成功
- [ ] 测试功能正常
- [ ] LocalStorage 数据正常
- [ ] 无控制台错误

---

## 🐛 常见问题

### Q: 部署后刷新 404？
**A**: 需要配置 SPA 回退。Vercel/Netlify 自动配置，GitHub Pages 需创建 `.nojekyll` 文件。

### Q: LocalStorage 数据丢失？
**A**: 正常！本地存储数据仅保存在当前浏览器。新环境需重新录入。

### Q: 如何备份数据？
**A**: 
```javascript
// 在浏览器控制台执行
const data = {
  entries: localStorage.getItem('lifebalance_time_entries'),
  goals: localStorage.getItem('lifebalance_daily_goals'),
  settings: localStorage.getItem('lifebalance_user_settings')
};
console.log(JSON.stringify(data, null, 2));
```

---

## 📞 需要帮助？

- **Vercel 文档**：https://vercel.com/docs
- **Netlify 文档**：https://docs.netlify.com
- **GitHub Pages 文档**：https://docs.github.com/en/pages

---

*最后更新：2026-06-28*
