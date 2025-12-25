# 解决 sqlite3 安装问题

## 问题原因

`sqlite3` 是一个需要编译的原生模块，在 Windows 上需要：
- Python（用于 node-gyp）
- Visual Studio Build Tools 或 Windows Build Tools

## 解决方案

### 方案一：安装 Windows Build Tools（推荐，最简单）

在 PowerShell 中运行（需要管理员权限）：

```powershell
npm install --global windows-build-tools
```

这会自动安装：
- Python
- Visual Studio Build Tools

安装完成后，重新运行：
```powershell
npm install
```

### 方案二：使用预编译的 sqlite3（如果方案一不行）

修改安装命令，强制使用预编译版本：

```powershell
npm install --build-from-source=sqlite3
```

或者：

```powershell
npm install sqlite3 --build-from-source=false
```

### 方案三：安装 Visual Studio Build Tools 手动

1. 下载 Visual Studio Build Tools：
   - 访问：https://visualstudio.microsoft.com/downloads/
   - 下载 "Build Tools for Visual Studio"

2. 安装时选择：
   - "Desktop development with C++" 工作负载
   - Windows 10/11 SDK

3. 安装完成后，重新运行 `npm install`

### 方案四：使用更好的 sqlite 包（推荐）

可以改用 `better-sqlite3`，它不需要编译，性能更好：

修改 `package.json`，将 `sqlite3` 改为 `better-sqlite3`，然后修改 `server.js` 中的代码。


