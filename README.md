# 私人博客系统

一个功能完整的全栈博客系统，支持文章编辑、图片/视频上传、数据库存储等功能。

## 功能特性

- ✅ 文章创建、编辑、删除
- ✅ 图片和视频上传
- ✅ 自动记录创建和更新时间
- ✅ SQLite数据库存储
- ✅ 关于页面编辑
- ✅ 黑色简约风格界面
- ✅ 响应式设计，支持移动端

## 安装步骤

### 1. 安装依赖

```bash
npm install
```

### 2. 启动服务器

```bash
npm start
```

或者使用开发模式（自动重启）：

```bash
npm run dev
```

### 3. 访问博客

打开浏览器访问：`http://localhost:3000`

## 使用说明

### 创建文章

1. 点击导航栏的"编辑"或文章列表页的"+ 新建文章"按钮
2. 填写文章标题、标签（可选）和内容
3. 可以上传图片和视频（支持多选）
4. 点击"保存文章"完成创建

### 编辑文章

1. 在文章列表或文章详情页点击"编辑"按钮
2. 修改文章内容
3. 可以添加新的图片或视频，也可以删除已有的媒体文件
4. 点击"保存文章"完成更新

### 删除文章

在文章列表或文章详情页点击"删除"按钮，确认后即可删除文章及其关联的媒体文件。

### 编辑关于页面

1. 进入"关于"页面
2. 点击"编辑"按钮
3. 修改内容后点击"保存"

## 文件结构

```
.
├── index.html          # 前端页面
├── styles.css          # 样式文件
├── script.js           # 前端JavaScript
├── server.js           # 后端服务器
├── package.json        # 项目配置
├── blog.db            # SQLite数据库（自动生成）
└── uploads/           # 上传文件目录（自动生成）
    ├── images/        # 图片文件
    └── videos/        # 视频文件
```

## API接口

- `GET /api/articles` - 获取所有文章
- `GET /api/articles/:id` - 获取单篇文章
- `POST /api/articles` - 创建文章
- `PUT /api/articles/:id` - 更新文章
- `DELETE /api/articles/:id` - 删除文章
- `DELETE /api/media/:id` - 删除媒体文件
- `GET /api/about` - 获取关于页面内容
- `PUT /api/about` - 更新关于页面内容

## 技术栈

- **前端**: HTML, CSS, JavaScript
- **后端**: Node.js, Express
- **数据库**: SQLite3
- **文件上传**: Multer

## 注意事项

- 图片支持格式：jpeg, jpg, png, gif, webp
- 视频支持格式：mp4, webm, ogg
- 单个文件大小限制：100MB
- 数据库文件 `blog.db` 会自动创建
- 上传的文件保存在 `uploads` 目录中

## 开发

如果需要修改端口，可以在 `server.js` 中修改 `PORT` 常量。

