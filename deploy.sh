#!/bin/bash

# ========================================
# LifeBalance GitHub Pages 部署脚本
# ========================================

# 配置区
GITHUB_USERNAME="ethanLiu5115"
REPO_NAME="lifebalance"

echo "🚀 LifeBalance GitHub Pages 部署脚本"
echo ""

# 检查是否提供了 GitHub 用户名
if [ "$GITHUB_USERNAME" = "YOUR_USERNAME" ]; then
  echo "❌ 请先修改脚本中的 GITHUB_USERNAME 变量！"
  echo "   将 YOUR_USERNAME 替换为你的 GitHub 用户名"
  exit 1
fi

# 1. 初始化 git（如果需要）
if [ ! -d ".git" ]; then
  echo "📦 初始化 git 仓库..."
  git init
fi

# 2. 添加所有文件
echo "📝 添加文件到暂存区..."
git add .

# 3. 提交代码
echo "💾 提交代码..."
git commit -m "Deploy v1.0.0 - $(date '+%Y-%m-%d %H:%M')" || {
  echo "⚠️  没有需要提交的更改"
}

# 4. 设置主分支
echo "🌿 设置主分支为 main..."
git branch -M main

# 5. 检查远程仓库
if ! git remote | grep -q "origin"; then
  echo "🔗 添加远程仓库..."
  git remote add origin "https://github.com/${GITHUB_USERNAME}/${REPO_NAME}.git"
else
  echo "✅ 远程仓库已存在"
fi

# 6. 推送代码
echo "🚀 推送代码到 GitHub..."
git push -u origin main || {
  echo ""
  echo "❌ 推送失败！请检查："
  echo "   1. GitHub 用户名是否正确"
  echo "   2. 是否已在 GitHub 创建仓库"
  echo "   3. 是否有推送权限"
  echo ""
  echo "📋 手动推送命令："
  echo "   git push -u origin main"
  exit 1
}

echo ""
echo "✅ 代码已推送到 GitHub！"
echo ""
echo "📋 下一步操作："
echo "   1. 访问 https://github.com/${GITHUB_USERNAME}/${REPO_NAME}/settings/pages"
echo "   2. 在 Source 部分选择 main 分支"
echo "   3. 点击 Save"
echo "   4. 等待 1-2 分钟后访问："
echo "      https://${GITHUB_USERNAME}.github.io/${REPO_NAME}/"
echo ""
