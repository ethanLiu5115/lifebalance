# Git 工作流规范

## 🌿 分支策略

### 主要分支
- **main** - 稳定分支，始终可部署
- **develop** - 开发分支（可选，根据团队规模决定是否使用）

### 临时分支
- **feature/<feature-name>** - 功能开发分支
  - 示例：`feature/time-tracker`
  - 生命周期：从 main 分支创建，开发完成后合并回 main
- **fix/<bug-description>** - Bug 修复分支
  - 示例：`fix/timer-not-stopping`
- **chore/<description>** - 杂项（文档、配置等）

---

## 🔄 工作流

### 1. 功能开发流程

```bash
# 1. 从 main 创建 feature 分支
git checkout main
git pull origin main
git checkout -b feature/time-tracker

# 2. 开发并提交
git add .
git commit -m "feat: 实现时间追踪器基础功能"

# 3. 推送并创建 PR
git push origin feature/time-tracker
# 在 GitHub/GitLab 创建 Pull Request

# 4. 代码审查后合并到 main
# 5. 删除 feature 分支
git branch -d feature/time-tracker
git push origin --delete feature/time-tracker
```

### 2. Hotfix 流程

```bash
# 1. 从 main 创建 hotfix 分支
git checkout main
git pull origin main
git checkout -b fix/critical-timer-bug

# 2. 修复并提交
git add .
git commit -m "fix: 修复计时器停止时数据未保存的 Bug"

# 3. 快速合并到 main
git checkout main
git merge fix/critical-timer-bug
git push origin main

# 4. 删除 hotfix 分支
git branch -d fix/critical-timer-bug
```

---

## 📝 提交信息规范

### 格式
```
<type>(<scope>): <subject>
<body>
<footer>
```

### Type 说明
- **feat** - 新功能
- **fix** - Bug 修复
- **docs** - 文档更新
- **style** - 代码格式（不影响功能）
- **refactor** - 重构
- **test** - 测试相关
- **chore** - 构建/工具/依赖

### Scope（可选）
- 具体功能模块：`time-tracker`, `dashboard`, `goal`
- 或通用：`ui`, `data`, `infra`

### 示例
```bash
feat(time-tracker): 实现快速补录功能

- 添加 QuickLogModal 组件
- 支持手动输入时长
- 保存到 LocalStorage

Closes #123
```

---

## 🚫 禁止操作

1. ❌ 直接 push 到 main 分支
2. ❌ 提交包含 `console.log` 的代码
3. ❌ 提交未测试的功能
4. ❌ 在 PR 中包含无关的代码更改
5. ❌ 使用无意义的提交信息（如 "update", "fix bug"）

---

## 🔍 Code Review 规范

### PR 创建时检查清单
- [ ] 代码符合 TypeScript 规范
- [ ] 通过 ESLint 检查
- [ ] 功能已测试（手动或自动化）
- [ ] 文档已更新（如需要）
- [ ] 提交信息清晰明确

### Review 要点
1. **功能正确性**：代码是否实现了预期功能
2. **代码质量**：是否简洁、可读、可维护
3. **性能**：是否有明显的性能问题
4. **安全**：是否存在安全隐患
5. **测试**：是否有足够的测试覆盖

---

## 📦 版本发布规范

### 版本号格式
`MAJOR.MINOR.PATCH`

- **MAJOR** - 重大版本（不兼容的 API 修改）
- **MINOR** - 次版本（向下兼容的功能性新增）
- **PATCH** - 修订号（向下兼容的问题修正）

### 发布流程
1. 更新 `package.json` 中的版本号
2. 更新 `CHANGELOG.md`
3. 创建 Git Tag：`git tag v1.0.0`
4. 推送到远程：`git push origin v1.0.0`
5. 构建并部署

---

## 🔄 同步策略

### 推荐：Rebase
```bash
git fetch origin
git rebase origin/main
```

### 备选：Merge
```bash
git fetch origin
git merge origin/main
```

**建议**：个人开发分支使用 rebase，共享分支使用 merge。

---

## 📚 相关文档

- [Git 官方文档](https://git-scm.com/doc)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)

---

*文档版本：v0.1*  
*最后更新：2026-06-25*
