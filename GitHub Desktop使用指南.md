# GitHub Desktop 使用指南 - 上传项目到 GitHub

## 第一步：安装和登录 GitHub Desktop

### 1.1 下载安装

1. 访问：https://desktop.github.com/
2. 点击 "Download for Windows"
3. 下载并安装 GitHub Desktop

### 1.2 登录账号

1. 打开 GitHub Desktop
2. 如果没有 GitHub 账号，点击 "Sign in to GitHub.com" → "Create your free account"
3. 如果有账号，直接登录

---

## 第二步：在 GitHub 上创建仓库（如果还没有）

### 2.1 创建新仓库

1. 访问：https://github.com/
2. 登录你的账号
3. 点击右上角的 "+" → "New repository"
4. 填写信息：
   - **Repository name**: `personal-blog`（或你喜欢的名字）
   - **Description**: 我的个人博客（可选）
   - **Visibility**: 
     - 选择 **Public**（公开，免费）
     - 或 **Private**（私有，需要付费）
   - **不要**勾选 "Initialize this repository with a README"（因为已有项目）
   - **不要**添加 .gitignore 或 license（项目已有）
5. 点击 "Create repository"

---

## 第三步：使用 GitHub Desktop 添加本地项目

### 3.1 添加本地仓库

**方法一：如果项目还没有 Git 仓库**

1. 打开 GitHub Desktop
2. 点击菜单栏 "File" → "Add Local Repository"
3. 点击 "Choose..." 按钮
4. 选择你的项目目录：`d:\paesonal blog\peasonal-blog`
5. 如果提示 "This directory does not appear to be a Git repository"，点击 "create a repository"
6. 填写信息：
   - **Name**: `personal-blog`（或你喜欢的名字）
   - **Description**: 我的个人博客（可选）
   - **Local path**: 确认路径是 `d:\paesonal blog\peasonal-blog`
   - **Git ignore**: 选择 "None"（因为项目已有 .gitignore）
7. 点击 "Create Repository"

**方法二：如果项目已经是 Git 仓库**

1. 打开 GitHub Desktop
2. 点击菜单栏 "File" → "Add Local Repository"
3. 点击 "Choose..." 按钮
4. 选择你的项目目录：`d:\paesonal blog\peasonal-blog`
5. 点击 "Add repository"

---

## 第四步：提交代码到本地仓库

### 4.1 查看更改

1. 在 GitHub Desktop 左侧，你会看到 "Changes" 标签
2. 这里会显示所有未提交的文件
3. 检查要提交的文件：
   - ✅ 应该包含：`index.html`, `server.js`, `package.json`, `styles.css`, `script.js` 等
   - ❌ 不应该包含：`node_modules/`, `blog.db`, `uploads/`（这些在 .gitignore 中）

### 4.2 提交代码

1. 在左下角 "Summary" 输入框，输入提交信息，例如：
   ```
   初始提交：个人博客项目
   ```
   或
   ```
   Initial commit: Personal blog project
   ```

2. （可选）在 "Description" 输入更详细的描述

3. 点击左下角的 "Commit to main" 按钮（或 "Commit to master"）

---

## 第五步：发布到 GitHub

### 5.1 发布仓库

1. 提交后，点击顶部菜单栏 "Repository" → "Publish repository"
   - 或者点击右上角的 "Publish repository" 按钮

2. 在弹出的窗口中：
   - **Name**: 确认仓库名称（如：`personal-blog`）
   - **Description**: 可以添加描述（可选）
   - **Keep this code private**: 
     - ✅ 勾选 = 私有仓库（需要付费）
     - ❌ 不勾选 = 公开仓库（免费）

3. 点击 "Publish repository"

### 5.2 等待上传完成

- GitHub Desktop 会自动将代码推送到 GitHub
- 上传进度会显示在界面底部
- 完成后，你会看到 "Published" 提示

---

## 第六步：验证上传成功

### 6.1 在 GitHub 上查看

1. 点击 GitHub Desktop 右上角的 "View on GitHub" 按钮
2. 或者访问：`https://github.com/你的用户名/personal-blog`
3. 确认所有文件都已上传

### 6.2 检查文件

确认以下重要文件都已上传：
- ✅ `package.json`
- ✅ `server.js`
- ✅ `index.html`
- ✅ `styles.css`
- ✅ `script.js`
- ✅ `.gitignore`
- ✅ `README.md`（如果有）

确认以下文件**不应该**上传（在 .gitignore 中）：
- ❌ `node_modules/`（不应该出现）
- ❌ `blog.db`（不应该出现）
- ❌ `uploads/`（不应该出现）

---

## 第七步：后续更新代码

### 7.1 修改代码后提交

1. 在 GitHub Desktop 中，左侧会显示 "Changes"
2. 查看修改的文件
3. 在左下角输入提交信息，例如：
   ```
   修复端口配置，适配 Render 部署
   ```
4. 点击 "Commit to main"

### 7.2 推送到 GitHub

1. 提交后，点击顶部 "Push origin" 按钮
2. 或者点击菜单栏 "Repository" → "Push"
3. 代码会自动上传到 GitHub

---

## 常见问题

### Q1: 提示 "This directory does not appear to be a Git repository"

**解决方法：**
- 点击 "create a repository" 按钮
- 按照步骤 3.1 的方法一操作

### Q2: 上传时提示需要身份验证

**解决方法：**
1. GitHub Desktop 会自动处理身份验证
2. 如果提示，按照界面指引登录 GitHub
3. 可能需要授权 GitHub Desktop 访问你的账号

### Q3: 某些文件没有显示在 Changes 中

**可能原因：**
- 文件在 `.gitignore` 中被忽略了（这是正常的）
- 文件还没有被修改

**解决方法：**
- 检查 `.gitignore` 文件
- 如果确实需要上传某个被忽略的文件，需要修改 `.gitignore`

### Q4: 如何撤销提交？

**撤销未推送的提交：**
1. 在 GitHub Desktop 中，点击 "History" 标签
2. 找到要撤销的提交
3. 右键点击 → "Revert this commit"

**撤销已推送的提交：**
- 需要创建新的提交来修复
- 或者使用 "Undo" 功能（如果刚推送）

### Q5: 如何创建新分支？

1. 点击顶部 "Current branch" 下拉菜单
2. 点击 "New branch"
3. 输入分支名称
4. 点击 "Create branch"

### Q6: 如何同步远程仓库的更改？

1. 点击顶部 "Fetch origin" 按钮
2. 如果有更新，会显示 "Pull origin"
3. 点击 "Pull origin" 同步代码

---

## 下一步：部署到 Render

上传到 GitHub 后，就可以按照 `Render部署详细指南.md` 中的步骤，将网站部署到 Render 了！

---

## 快速参考

### 常用操作快捷键

- **提交**: `Ctrl + Enter`
- **推送**: `Ctrl + P`
- **拉取**: `Ctrl + Shift + P`
- **同步**: `Ctrl + Shift + S`

### 重要提示

1. ✅ 每次修改代码后，记得提交并推送
2. ✅ 提交信息要清晰，方便以后查看历史
3. ✅ 定期推送代码，避免丢失
4. ✅ 不要上传敏感信息（密码、API密钥等）

---

祝你使用顺利！🎉

