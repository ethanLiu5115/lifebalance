# 部署方案详细对比

**更新时间**：2026-06-28

---

## 📊 三大方案对比

| 特性 | Vercel | Netlify | GitHub Pages |
|------|--------|---------|--------------|
| **价格（个人）** | 免费 ✅ | 免费 ✅ | 免费 ✅ |
| **HTTPS** | ✅ 自动 | ✅ 自动 | ✅ 自动 |
| **全球 CDN** | ✅ 是 | ✅ 是 | ✅ 是（GitHub CDN） |
| **自定义域名** | ✅ 免费 | ✅ 免费 | ✅ 免费 |
| **自动部署** | ✅ Git push 触发 | ✅ Git push 触发 | ✅ Git push 触发 |
| **构建时间限制** | 每月 100 小时 | 每月 300 分钟 | 无限制 |
| **带宽限制** | 100 GB/月 | 100 GB/月 | 无限制（合理使用） |
| **Pull Request 预览** | ✅ 是 | ✅ 是 | ❌ 否 |
| **统计分析** | ✅ 内置 | ✅ 内置 | ❌ 需第三方 |
| **表单处理** | ✅ 支持 | ✅ 支持 | ❌ 不支持 |
| **Serverless 函数** | ✅ 支持 | ✅ 支持 | ❌ 不支持 |
| **国内访问速度** | ⭐⭐⭐ 较快 | ⭐⭐⭐ 较快 | ⭐⭐ 一般 |

---

## 🎯 推荐方案

### 🥇 **Vercel（最推荐）**

**优势**：
- ✅ 部署速度最快（全球 CDN 优质节点）
- ✅ 配置最简单（零配置）
- ✅ Pull Request 自动生成预览链接
- ✅ 与 GitHub 深度集成
- ✅ 自带统计分析（访问量、地区分布）
- ✅ 100 GB 带宽/月（个人项目足够）

**劣势**：
- ❌ 国内访问速度偶尔不稳定（偶尔出现慢）
- ❌ 免费版不支持自定义构建命令（本项目不需要）
- ❌ 服务器在美国（隐私顾虑）

**适合**：个人项目、快速迭代、需要 PR 预览

---

### 🥈 **Netlify**

**优势**：
- ✅ 拖拽部署超简单（不需要命令行）
- ✅ 300 分钟构建时间/月（比 Vercel 多）
- ✅ 表单处理功能强大
- ✅ 界面友好，适合新手

**劣势**：
- ❌ 免费版构建时间有限（300分钟/月）
- ❌ 国内访问速度偶尔慢
- ❌ 服务器在国外

**适合**：快速测试、简单项目

---

### 🥉 **GitHub Pages**

**优势**：
- ✅ **完全免费，无限制**
- ✅ 国内访问速度快（GitHub 国内镜像）
- ✅ 与 GitHub 无缝集成
- ✅ 无带宽限制

**劣势**：
- ❌ 不支持自定义域名（需配置 DNS）
- ❌ 无自动构建预览
- ❌ 无内置统计分析
- ❌ 需要手动配置 `base` 路径

**适合**：长期维护、国内访问要求高、预算为零

---

## 🌐 公网访问说明

### 是的，部署后会在公网可访问

**三种方案都会给你一个公网 URL**：
- Vercel：`your-project.vercel.app`
- Netlify：`your-project.netlify.app`
- GitHub Pages：`your-username.github.io/repo-name/`

### 访问控制

**当前项目特点**：
- ✅ 纯静态页面（React SPA）
- ✅ 无后端服务器
- ✅ 无用户认证
- ✅ 无敏感数据（仅 LocalStorage）

**结论**：
- 🌐 **天然安全** - 静态页面无法被攻击者利用
- 🌐 **无需 HTTPS** - 但三种方案都自动提供 HTTPS
- 🌐 **无需防火墙** - 没有服务器可攻击

---

## 🔒 安全性考虑

### 当前安全性 ✅

| 风险 | 状态 | 说明 |
|------|------|------|
| **XSS 攻击** | ⚠️ 低风险 | React 已自动转义 |
| **CSRF 攻击** | ✅ 无风险 | 无后端，无状态 |
| **SQL 注入** | ✅ 无风险 | 无数据库 |
| **数据泄露** | ✅ 无风险 | 数据在用户本地 |
| **DDoS 攻击** | ⚠️ 低风险 | 托管商已防护 |

### 可选的额外防护（推荐）

#### 1. **启用 HTTPS**（自动完成）
三种方案都自动启用 HTTPS。

#### 2. **配置 Content Security Policy（CSP）**

在 `index.html` 添加：
```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self';
  connect-src 'self';
">
```

**作用**：防止恶意脚本注入

#### 3. **防止 iframe 劫持**

在 `index.html` 添加：
```html
<meta http-equiv="X-Frame-Options" content="DENY">
```

**作用**：防止网站被嵌套到其他网站的 iframe 中

#### 4. **XSS 防护头**

在 `index.html` 添加：
```html
<meta http-equiv="X-XSS-Protection" content="1; mode=block">
```

**作用**：启用浏览器 XSS 过滤

#### 5. **敏感数据加密（可选）**

如果未来需要存储敏感数据（目前不需要），可以使用加密：
```typescript
// 使用 crypto-js
import AES from 'crypto-js/aes';
const encrypted = AES.encrypt(data, secretKey).toString();
```

### 🚫 不需要的防护

| 防护措施 | 是否需要 | 理由 |
|---------|---------|------|
| **WAF 防火墙** | ❌ 不需要 | 静态页面无攻击面 |
| **DDoS 防护** | ❌ 不需要 | 托管商已处理 |
| **数据库加密** | ❌ 不需要 | 无后端数据库 |
| **速率限制** | ❌ 不需要 | 无 API 接口 |
| **CORS 配置** | ❌ 不需要 | 无跨域请求 |

---

## 📝 部署后建议

### 立即可做（免费）

1. **绑定自定义域名**（可选）
   - 购买域名（约 $10/年）
   - 在托管商后台配置 DNS

2. **启用密码保护**（可选）
   - Netlify 支持简单密码保护
   - Vercel 需用 Vercel Password Protection

3. **添加访问统计**
   - Vercel 内置 Analytics
   - Netlify 内置 Analytics
   - GitHub Pages 需用 Google Analytics

### 未来可能需要（付费）

1. **域名** - ~$10/年
2. **高级 SSL** - 托管商已免费提供
3. **CDN 加速** - 免费版已足够

---

## 🎯 最终建议

### 如果你想要**最快的体验**

```bash
npm install -g vercel
vercel login
vercel
```

**2分钟内上线，零配置**

### 如果你想要**最稳定的访问**（国内）

```bash
# 1. 推送到 GitHub
git push origin main

# 2. 在 GitHub Settings → Pages → 启用
```

**国内访问最快，完全免费**

### 如果你想要**最省事的体验**

1. 执行 `npm run build`
2. 打开 https://app.netlify.com/drop
3. 拖拽 `dist/` 文件夹

**无需注册账号即可测试**

---

## ❓ 常见问题

### Q: 部署后我的本地数据会丢失吗？

**A**: 是的！LocalStorage 数据保存在浏览器中，部署到线上环境后需要重新录入。

**建议**：可以先在本地使用一周，满意后再部署。

### Q: 我可以同时部署到多个平台吗？

**A**: 可以！三个平台可以同时部署，互不影响。

### Q: 部署后还能更新代码吗？

**A**: 可以！
- Vercel/Netlify：`git push` 后自动更新
- GitHub Pages：`git push` 后自动更新

### Q: 如果我不满意可以删除吗？

**A**: 可以！
- Vercel：`vercel remove`
- Netlify：在后台删除项目
- GitHub Pages：删除仓库或禁用 Pages

### Q: 上线后会有访问限制吗？

**A**: 免费版无访问次数限制，但有带宽限制（100 GB/月），个人使用完全足够。

---

*最后更新：2026-06-28*
