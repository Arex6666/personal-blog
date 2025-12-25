# Git 上传到 GitHub 完整指南

本指南将帮助您将个人博客项目上传到 GitHub 仓库。

## 前置准备

### 1. 安装 Git
如果还没有安装 Git，请先下载安装：
- 访问：https://git-scm.com/download/win
- 下载并安装 Git for Windows
- 安装完成后，打开命令行验证：
```bash
git --version
```

### 2. 配置 Git 用户信息
首次使用 Git 需要配置用户名和邮箱：
```bash
git config --global user.name "您的用户名"
git config --global user.email "您的邮箱@example.com"
```

### 3. 创建 GitHub 账户和仓库
1. 访问 https://github.com 并登录（如果没有账户，先注册）
2. 点击右上角的 "+" 号，选择 "New repository"
3. 填写仓库名称（例如：personal-blog）
4. 选择 Public 或 Private
5. **不要**勾选 "Initialize this repository with a README"（因为本地已有代码）
6. 点击 "Create repository"

## 上传步骤

### 步骤 1：初始化 Git 仓库（如果尚未初始化）

在项目根目录打开命令行（PowerShell 或 CMD），执行：

```bash
cd "D:\personal blog\personal-blog"
git init
```

### 步骤 2：添加文件到暂存区

```bash
git add .
```

这个命令会将所有文件添加到暂存区（`.gitignore` 中列出的文件会被自动忽略）。

### 步骤 3：提交代码

```bash
git commit -m "初始提交：个人博客项目"
```

### 步骤 4：添加远程仓库

在 GitHub 上创建仓库后，会显示仓库地址，格式类似：
- HTTPS: `https://github.com/您的用户名/仓库名.git`
- SSH: `git@github.com:您的用户名/仓库名.git`

添加远程仓库（使用 HTTPS 方式，推荐新手）：
```bash
git remote add origin https://github.com/您的用户名/仓库名.git
```

**注意**：将 `您的用户名` 和 `仓库名` 替换为实际的 GitHub 用户名和仓库名。

### 步骤 5：推送到 GitHub

```bash
git branch -M main
git push -u origin main
```

如果是第一次推送，GitHub 可能会要求您输入用户名和密码（或 Personal Access Token）。

## 后续更新代码

当您修改了代码后，需要再次上传：

```bash
# 1. 查看修改的文件
git status

# 2. 添加修改的文件
git add .

# 3. 提交修改
git commit -m "描述您的修改内容"

# 4. 推送到 GitHub
git push
```

## 常见问题解决

### 问题 1：推送时要求输入密码

GitHub 已不再支持使用账户密码进行推送。您需要：

**方法 A：使用 Personal Access Token（推荐）**
1. 访问：https://github.com/settings/tokens
2. 点击 "Generate new token" -> "Generate new token (classic)"
3. 设置权限：勾选 `repo` 权限
4. 生成后复制 token
5. 推送时，用户名输入您的 GitHub 用户名，密码输入刚才复制的 token

**方法 B：使用 SSH 密钥**
1. 生成 SSH 密钥：
```bash
ssh-keygen -t ed25519 -C "您的邮箱@example.com"
```
2. 复制公钥内容（通常在 `C:\Users\您的用户名\.ssh\id_ed25519.pub`）
3. 在 GitHub 上添加 SSH 密钥：
   - 访问：https://github.com/settings/keys
   - 点击 "New SSH key"
   - 粘贴公钥内容并保存
4. 将远程仓库地址改为 SSH：
```bash
git remote set-url origin git@github.com:您的用户名/仓库名.git
```

### 问题 2：推送被拒绝（rejected）

如果远程仓库已有内容（比如创建时勾选了 README），需要先拉取：
```bash
git pull origin main --allow-unrelated-histories
git push -u origin main
```

### 问题 3：忘记添加 .gitignore

如果已经提交了不应该提交的文件（如 `node_modules`），需要：
```bash
# 从 Git 中删除但保留本地文件
git rm -r --cached node_modules
git commit -m "移除 node_modules"
git push
```

## 常用 Git 命令速查

```bash
# 查看状态
git status

# 查看提交历史
git log

# 查看远程仓库
git remote -v

# 拉取远程更新
git pull

# 查看分支
git branch

# 创建新分支
git branch 分支名

# 切换分支
git checkout 分支名
```

## 注意事项

1. **不要提交敏感信息**：如 API 密钥、密码等
2. **定期提交**：养成经常提交和推送的习惯
3. **有意义的提交信息**：使用清晰的提交信息描述修改内容
4. **检查 .gitignore**：确保敏感文件和大型文件已被忽略

## 使用 GitHub Desktop（图形界面方式）

如果您更喜欢图形界面，可以使用 GitHub Desktop：
1. 下载：https://desktop.github.com/
2. 安装后登录 GitHub 账户
3. 点击 "File" -> "Add Local Repository"
4. 选择项目文件夹
5. 在左侧输入提交信息，点击 "Commit to main"
6. 点击 "Publish repository" 或 "Push origin" 上传到 GitHub

---

**提示**：本项目的 `.gitignore` 文件已经配置好了，会自动忽略 `node_modules`、`uploads`、`blog.db` 等文件。

