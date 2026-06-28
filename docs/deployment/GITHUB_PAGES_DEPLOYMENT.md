# GitHub Pages 部署指南

**项目**：LifeBalance  
**部署方式**：GitHub Pages  
**更新时间**：2026-06-28

---

## 📋 部署步骤

### 第 1 步：创建 GitHub 仓库

1. 访问 https://github.com/new
2. 仓库名称填写：`lifebalance`
3. 选择 **Public**（公开）
4. 勾选 **Add a README file**
5. 点击 **Create repository**

---

### 第 2 步：配置 Git 并推送代码

```bash
# 1. 进入项目目录
cd /Users/liuyifei/PycharmProjects/LifeBalance

# 2. 初始化 git（如果还没初始化）
git init

# 3. 添加所有文件
git add .

# 4. 提交
git commit -m "Initial commit - LifeBalance v1.0.0"

# 5. 连接到 GitHub 仓库（替换为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/lifebalance.git

# 6. 推送代码
git branch -M main
git push -u origin main
```

---

### 第 3 步：启用 GitHub Pages

1. 打开你的 GitHub 仓库页面：`https://github.com/YOUR_USERNAME/lifebalance`
2. 点击 **Settings**（右上角）
3. 左侧菜单点击 **Pages**
4. **Source** 部分：
   - Branch 选择：`main`
   - 文件夹选择：`/(root)`
5. 点击 **Save**
6. 等待 1-2 分钟
7. 刷新页面，你会看到一个绿色的链接：
   ```
   Your site is published at https://YOUR_USERNAME.github.io/lifebalance/
   ```

---

### 第 4 步：配置 Vite Base 路径

**问题**：GitHub Pages 是嵌套路径（`/lifebalance/`），不是根路径，需要配置 Vite。

**修改 `vite.config.ts`**：

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/lifebalance/',  // ← 添加这一行
})
```

**重新构建和推送**：

```bash
# 1. 重新构建
npm run build

# 2. 提交更改
git add vite.config.ts
git commit -m "Configure GitHub Pages base path"

# 3. 推送
git push
```

---

### 第 5 步：等待部署完成

GitHub Pages 会自动部署，通常需要 1-2 分钟。

访问你的网站：
```
https://YOUR_USERNAME.github.io/lifebalance/
```

---

## 🔧 快速部署脚本

我已经为你准备了完整的部署脚本，按顺序执行：

```bash
#!/bin/bash

# ========== 配置区（修改这里）==========
GITHUB_USERNAME="YOUR_USERNAME"  # ← 替换为你的 GitHub 用户名
REPO_NAME="lifebalance"
# =======================================

echo "🚀 开始部署到 GitHub Pages..."

# 1. 检查 git 是否初始化
if [ ! -d ".git" ]; then
  echo "📦 初始化 git..."
  git init
fi

# 2. 添加所有文件
echo "📝 添加文件..."
git add .

# 3. 提交
echo "💾 提交代码..."
git commit -m "Deploy v1.0.0 - $(date '+%Y-%m-%d %H:%M')"

# 4. 检查远程仓库
if ! git remote | grep -q "origin"; then
  echo "🔗 添加远程仓库..."
  git remote add origin "https://github.com/${GITHUB_USERNAME}/${REPO_NAME}.git"
else
  echo "✅ 远程仓库已存在"
fi

# 5. 设置主分支
echo "🌿 设置主分支..."
git branch -M main

# 6. 推送代码
echo "🚀 推送代码到 GitHub..."
git push -u origin main

echo "✅ 代码已推送到 GitHub！"
echo ""
echo "📋 下一步："
echo "1. 访问 https://github.com/${GITHUB_USERNAME}/${REPO_NAME}/settings/pages"
echo "2. 在 Source 部分选择 main 分支"
echo "3. 点击 Save"
echo "4. 等待 1-2 分钟后访问：https://${GITHUB_USERNAME}.github.io/${REPO_NAME}/"
```

---

## ⚡ 一键部署命令

如果你已经在 GitHub 创建了仓库，直接执行：

```bash
# 1. 配置 GitHub 用户名
export GITHUB_USERNAME="你的用户名"

# 2. 推送代码
git add .
git commit -m "Deploy v1.0.0"
git branch -M main
git remote add origin "https://github.com/${GITHUB_USERNAME}/lifebalance.git"
git push -u origin main

# 3. 在 GitHub 仓库 Settings → Pages → Source 选择 main
```

---

## 🐛 常见问题

### Q: 推送时提示输入用户名密码？

**A**: 使用 Personal Access Token：
1. 访问 https://github.com/settings/tokens
2. 生成 Classic Token（勾选 repo 权限）
3. 使用 Token 作为密码

或者配置 SSH：
```bash
git remote set-url origin git@github.com:YOUR_USERNAME/lifebalance.git
```

### Q: GitHub Pages 显示 404？

**A**: 检查以下几点：
1. 确认 `vite.config.ts` 中配置了 `base: '/lifebalance/'`
2. 确认已经重新构建并推送
3. 等待 2-3 分钟让 GitHub Pages 完成部署
4. 检查仓库 Settings → Pages 是否已启用

### Q: 样式/脚本加载失败？

**A**: 通常是 `base` 路径配置错误。
```typescript
// vite.config.ts
export default defineConfig({
  base: '/lifebalance/',  // ← 确保这里有值
})
```

### Q: 如何更新网站？

**A**: 重新推送代码即可：
```bash
git add .
git commit -m "Update"
git push
```

GitHub Pages 会自动更新。

---

## 📝 完整部署检查清单

- [ ] 在 GitHub 创建仓库 `lifebalance`
- [ ] 配置 `vite.config.ts` 的 `base: '/lifebalance/'`
- [ ] 执行 `git push` 推送代码
- [ ] 在 GitHub Settings → Pages 启用
- [ ] 等待 2 分钟
- [ ] 访问 `https://YOUR_USERNAME.github.io/lifebalance/`
- [ ] 验证所有功能正常

---

## 🎉 部署成功后的 URL

```
https://YOUR_USERNAME.github.io/lifebalance/
```

**示例**：
- 如果你的 GitHub 用户名是 `zhangsan`
- 你的网址就是：`https://zhangsan.github.io/lifebalance/`

---

*最后更新：2026-06-28*
