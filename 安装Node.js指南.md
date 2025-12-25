# 安装 Node.js 并运行博客（最简单方案）

## 为什么选择 Node.js？

- ✅ 不需要解决 Docker 网络问题
- ✅ 不需要配置代理和镜像源
- ✅ 开发调试更方便
- ✅ 启动更快
- ✅ 功能完全相同

## 安装步骤

### 第一步：下载 Node.js

1. 访问 Node.js 官网：https://nodejs.org/zh-cn/
2. 下载 **LTS 版本**（长期支持版，更稳定）
3. 选择 Windows Installer (.msi) 64-bit

### 第二步：安装 Node.js

1. 运行下载的安装程序
2. 按照默认选项安装（会自动添加到 PATH）
3. 安装完成后，**重启 PowerShell 或 VS Code**

### 第三步：验证安装

在 PowerShell 中运行：

```powershell
node --version
npm --version
```

如果显示版本号，说明安装成功！

### 第四步：安装项目依赖

在项目目录 `d:\paesonal bog` 中运行：

```powershell
npm install
```

这会安装所有需要的依赖包（express、sqlite3、multer 等）

### 第五步：启动博客

```powershell
npm start
```

你会看到：
```
已连接到SQLite数据库
服务器运行在 http://localhost:3000
```

### 第六步：访问博客

打开浏览器访问：**http://localhost:3000**

## 完成！

现在你可以：
- ✅ 创建和编辑文章
- ✅ 上传图片和视频
- ✅ 编辑关于页面
- ✅ 所有数据保存在本地数据库

## 常用命令

- **启动服务器**：`npm start`
- **开发模式**（自动重启）：`npm run dev`（需要先安装 nodemon）
- **停止服务器**：按 `Ctrl+C`

## 如果遇到问题

### npm 命令无法识别
- 确保已重启 PowerShell 或 VS Code
- 检查 Node.js 是否已添加到 PATH

### 端口被占用
- 修改 `server.js` 中的 `PORT = 3000` 为其他端口（如 3001）
- 然后访问 `http://localhost:3001`

### 安装依赖失败
- 检查网络连接
- 如果使用代理，可能需要配置 npm 代理：
  ```powershell
  npm config set proxy http://127.0.0.1:7897
  npm config set https-proxy http://127.0.0.1:7897
  ```



