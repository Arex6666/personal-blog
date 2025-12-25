const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));
app.use('/uploads', express.static('uploads'));

// 提供 robots.txt
app.get('/robots.txt', (req, res) => {
    res.type('text/plain');
    res.sendFile(path.join(__dirname, 'robots.txt'));
});

// 提供 sitemap.xml
app.get('/sitemap.xml', (req, res) => {
    res.type('application/xml');
    const sitemapPath = path.join(__dirname, 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
        res.sendFile(sitemapPath);
    } else {
        res.status(404).send('Sitemap not found. Please generate it first.');
    }
});

// 确保上传目录存在
const uploadsDir = path.join(__dirname, 'uploads');
const imagesDir = path.join(uploadsDir, 'images');
const videosDir = path.join(uploadsDir, 'videos');

[uploadsDir, imagesDir, videosDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// 配置multer用于文件上传
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === 'image') {
            cb(null, imagesDir);
        } else if (file.fieldname === 'video') {
            cb(null, videosDir);
        } else {
            cb(null, uploadsDir);
        }
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 100 * 1024 * 1024 // 100MB
    },
    fileFilter: function (req, file, cb) {
        if (file.fieldname === 'image') {
            const allowedTypes = /jpeg|jpg|png|gif|webp/;
            const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
            const mimetype = allowedTypes.test(file.mimetype);
            if (extname && mimetype) {
                return cb(null, true);
            }
            cb(new Error('只允许上传图片文件 (jpeg, jpg, png, gif, webp)'));
        } else if (file.fieldname === 'video') {
            const allowedTypes = /mp4|webm|ogg/;
            const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
            const mimetype = allowedTypes.test(file.mimetype);
            if (extname && mimetype) {
                return cb(null, true);
            }
            cb(new Error('只允许上传视频文件 (mp4, webm, ogg)'));
        } else {
            cb(null, true);
        }
    }
});

// 初始化数据库
const dbPath = path.join(__dirname, 'blog.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('数据库连接错误:', err.message);
    } else {
        console.log('已连接到SQLite数据库');
    }
});

// 创建表
db.serialize(() => {
    // 文章表
    db.run(`CREATE TABLE IF NOT EXISTS articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        tag TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 媒体文件表
    db.run(`CREATE TABLE IF NOT EXISTS media (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        article_id INTEGER,
        file_path TEXT NOT NULL,
        file_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_size INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    )`);

    // 关于页面内容表
    db.run(`CREATE TABLE IF NOT EXISTS about (
        id INTEGER PRIMARY KEY,
        content TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 插入默认关于内容
    db.run(`INSERT OR IGNORE INTO about (id, content) VALUES (1, '这里是我的个人博客，记录日常的思考、学习和生活点滴。\n\n希望通过文字，与志同道合的朋友分享想法，共同成长。')`);
});

// API路由

// 获取所有文章
app.get('/api/articles', (req, res) => {
    db.all(`SELECT id, title, content, tag, 
            datetime(created_at, 'localtime') as created_at,
            datetime(updated_at, 'localtime') as updated_at
            FROM articles ORDER BY created_at DESC`, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 获取单篇文章
app.get('/api/articles/:id', (req, res) => {
    const id = req.params.id;
    db.get(`SELECT id, title, content, tag,
            datetime(created_at, 'localtime') as created_at,
            datetime(updated_at, 'localtime') as updated_at
            FROM articles WHERE id = ?`, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: '文章不存在' });
            return;
        }
        
        // 获取文章关联的媒体文件
        db.all(`SELECT id, file_path, file_type, file_name, file_size,
                datetime(created_at, 'localtime') as created_at
                FROM media WHERE article_id = ?`, [id], (err, media) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ ...row, media: media || [] });
        });
    });
});

// 创建文章
app.post('/api/articles', upload.fields([
    { name: 'image', maxCount: 10 },
    { name: 'video', maxCount: 5 }
]), (req, res) => {
    const { title, content, tag } = req.body;
    
    if (!title || !content) {
        return res.status(400).json({ error: '标题和内容不能为空' });
    }

    db.run(`INSERT INTO articles (title, content, tag, created_at, updated_at)
            VALUES (?, ?, ?, datetime('now', 'localtime'), datetime('now', 'localtime'))`,
        [title, content, tag || ''], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }

            const articleId = this.lastID;

            // 保存上传的文件信息
            const mediaPromises = [];
            
            if (req.files.image) {
                req.files.image.forEach(file => {
                    const filePath = `/uploads/images/${file.filename}`;
                    db.run(`INSERT INTO media (article_id, file_path, file_type, file_name, file_size)
                            VALUES (?, ?, ?, ?, ?)`,
                        [articleId, filePath, 'image', file.originalname, file.size]);
                });
            }

            if (req.files.video) {
                req.files.video.forEach(file => {
                    const filePath = `/uploads/videos/${file.filename}`;
                    db.run(`INSERT INTO media (article_id, file_path, file_type, file_name, file_size)
                            VALUES (?, ?, ?, ?, ?)`,
                        [articleId, filePath, 'video', file.originalname, file.size]);
                });
            }

            res.json({ id: articleId, message: '文章创建成功' });
        });
});

// 更新文章
app.put('/api/articles/:id', upload.fields([
    { name: 'image', maxCount: 10 },
    { name: 'video', maxCount: 5 }
]), (req, res) => {
    const id = req.params.id;
    const { title, content, tag } = req.body;

    if (!title || !content) {
        return res.status(400).json({ error: '标题和内容不能为空' });
    }

    db.run(`UPDATE articles SET title = ?, content = ?, tag = ?, 
            updated_at = datetime('now', 'localtime') WHERE id = ?`,
        [title, content, tag || '', id], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: '文章不存在' });
            }

            // 保存新上传的文件
            if (req.files) {
                if (req.files.image) {
                    req.files.image.forEach(file => {
                        const filePath = `/uploads/images/${file.filename}`;
                        db.run(`INSERT INTO media (article_id, file_path, file_type, file_name, file_size)
                                VALUES (?, ?, ?, ?, ?)`,
                            [id, filePath, 'image', file.originalname, file.size]);
                    });
                }

                if (req.files.video) {
                    req.files.video.forEach(file => {
                        const filePath = `/uploads/videos/${file.filename}`;
                        db.run(`INSERT INTO media (article_id, file_path, file_type, file_name, file_size)
                                VALUES (?, ?, ?, ?, ?)`,
                            [id, filePath, 'video', file.originalname, file.size]);
                    });
                }
            }

            res.json({ message: '文章更新成功' });
        });
});

// 删除文章
app.delete('/api/articles/:id', (req, res) => {
    const id = req.params.id;

    // 先获取文章关联的媒体文件
    db.all(`SELECT file_path FROM media WHERE article_id = ?`, [id], (err, mediaFiles) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }

        // 删除文章（级联删除会删除media表中的记录）
        db.run(`DELETE FROM articles WHERE id = ?`, [id], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: '文章不存在' });
            }

            // 删除物理文件
            mediaFiles.forEach(media => {
                const filePath = path.join(__dirname, media.file_path);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            });

            res.json({ message: '文章删除成功' });
        });
    });
});

// 删除媒体文件
app.delete('/api/media/:id', (req, res) => {
    const id = req.params.id;

    db.get(`SELECT file_path FROM media WHERE id = ?`, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }

        if (!row) {
            return res.status(404).json({ error: '文件不存在' });
        }

        db.run(`DELETE FROM media WHERE id = ?`, [id], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }

            // 删除物理文件
            const filePath = path.join(__dirname, row.file_path);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            res.json({ message: '文件删除成功' });
        });
    });
});

// 获取关于页面内容
app.get('/api/about', (req, res) => {
    db.get(`SELECT content, datetime(updated_at, 'localtime') as updated_at FROM about WHERE id = 1`, (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(row || { content: '', updated_at: null });
    });
});

// 更新关于页面内容
app.put('/api/about', (req, res) => {
    const { content } = req.body;

    db.run(`UPDATE about SET content = ?, updated_at = datetime('now', 'localtime') WHERE id = 1`,
        [content || ''], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }

            if (this.changes === 0) {
                // 如果不存在，则插入
                db.run(`INSERT INTO about (id, content) VALUES (1, ?)`, [content || '']);
            }

            res.json({ message: '更新成功' });
        });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});

// 优雅关闭
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('数据库连接已关闭');
        process.exit(0);
    });
});

