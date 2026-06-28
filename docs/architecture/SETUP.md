# 开发环境 Setup 指南

## 📋 前置要求

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0（或 yarn/pnpm）
- **Git**

### 检查环境

```bash
node --version
npm --version
git --version
```

---

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/YOUR_USERNAME/LifeBalance.git
cd LifeBalance
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 查看应用。

---

## 🔧 详细配置

### IDE 推荐

#### VS Code（推荐）
必装扩展：
- **ESLint** - 代码检查
- **Prettier - Code formatter** - 代码格式化
- **Tailwind CSS IntelliSense** - Tailwind 智能提示
- **TypeScript Vue Plugin (Volar)** - TypeScript 支持

#### 配置说明
创建 `.vscode/settings.json`：
```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "tailwindCSS.experimental.classRegex": [
    ["clsx\\(([^)]*)\\)", "(?:'|\")([^'\"]*)(?:'|\")"]
  ]
}
```

---

### ESLint 配置

项目已包含 `.eslintrc.cjs`，主要规则：
- React Hooks 必须正确使用
- TypeScript 类型检查
- 禁止使用 any
- 必须显式声明返回值

**运行检查**：
```bash
npm run lint        # 检查代码
npm run lint:fix    # 自动修复问题
```

---

### Prettier 配置

项目已包含 `.prettierrc`，主要规则：
- 单引号
- 2 空格缩进
- 尾随逗号（多行）
- 无分号

**格式化代码**：
```bash
npm run format      # 格式化所有文件
```

---

### Tailwind CSS 配置

配置文件：`tailwind.config.js`

**颜色系统**：
```javascript
colors: {
  job: {
    primary: '#3B82F6',
    bg: '#EFF6FF',
    light: '#DBEAFE'
  },
  worldcup: {
    watch: '#10B981',
    analysis: '#059669',
    bg: '#ECFDF5',
    light: '#D1FAE5'
  },
  sleep: {
    primary: '#8B5CF6',
    bg: '#F5F3FF',
    light: '#EDE9FE'
  },
  fitness: {
    primary: '#F97316',
    bg: '#FFF7ED',
    light: '#FFEDD5'
  }
}
```

---

## 🧪 测试环境

### 运行测试

```bash
npm run test        # 运行测试
npm run test:watch  # 监听模式
npm run test:coverage # 查看覆盖率
```

### 测试工具
- **Vitest** - 测试框架
- **React Testing Library** - 组件测试
- **@testing-library/jest-dom** - DOM 断言

---

## 🏗️ 构建与部署

### 开发构建

```bash
npm run build   # 构建生产版本
npm run preview # 预览生产构建
```

### 环境变量

创建 `.env` 文件：
```env
# 可选：未来配置 API 地址等
# VITE_API_URL=http://localhost:3000
```

---

## 🐛 调试技巧

### 查看 LocalStorage
```javascript
// 在浏览器控制台
JSON.parse(localStorage.getItem('lifebalance_time_entries'))
```

### 清空数据
```javascript
// 清空所有 LifeBalance 数据
localStorage.clear()
```

### 调试时间计算
```javascript
// 在浏览器控制台测试日期计算
new Date('2026-06-25T01:00:00').toISOString().split('T')[0]
// 返回: "2026-06-24" (凌晨1点算前一天的日期)
```

---

## 📦 依赖管理

### 添加依赖
```bash
npm install <package-name>
npm install -D <package-name>  # 开发依赖
```

### 更新依赖
```bash
npm outdated                 # 检查过期依赖
npm update                   # 更新到最新版本
npx npm-check-updates -u     # 更新 package.json
npm install
```

---

## 🤝 团队协作

### Git 配置

```bash
# 设置用户名和邮箱
git config user.name "Your Name"
git config user.email "your.email@example.com"

# 启用 rebase
git config --global pull.rebase true
```

### 分支策略

详见 [GIT_WORKFLOW.md](./GIT_WORKFLOW.md)

---

## 📚 相关文档

- [PRD](./PRD.md) - 产品需求文档
- [ARCHITECTURE](./ARCHITECTURE.md) - 技术架构
- [TASK_ASSIGNMENT](./TASK_ASSIGNMENT.md) - 任务分配
- [GIT_WORKFLOW](./GIT_WORKFLOW.md) - Git 工作流
- [TEST_PLAN_S1](./TEST_PLAN_S1.md) - Sprint 1 测试计划

---

## ❓ 常见问题

### Q: npm install 很慢怎么办？
A: 尝试使用国内镜像：
```bash
npm config set registry https://registry.npmmirror.com
```

### Q: 如何重置 LocalStorage？
A: 打开浏览器控制台，执行：
```javascript
localStorage.removeItem('lifebalance_time_entries')
```

### Q: 如何查看当前时间记录？
A: 浏览器控制台：
```javascript
JSON.parse(localStorage.getItem('lifebalance_time_entries') || '[]')
```

---

*文档版本：v0.1*  
*最后更新：2026-06-25*  
*维护者：TL*
