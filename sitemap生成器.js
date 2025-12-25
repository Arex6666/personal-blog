// 生成 sitemap.xml 的脚本
// 运行: node sitemap生成器.js

const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// 配置：替换为你的实际域名
const SITE_URL = 'https://你的域名.com'; // 修改为你的实际域名

const dbPath = path.join(__dirname, 'blog.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('数据库连接错误:', err.message);
        return;
    }
    console.log('已连接到数据库');
});

// 获取所有文章
db.all(`SELECT id, updated_at FROM articles ORDER BY updated_at DESC`, (err, articles) => {
    if (err) {
        console.error('查询错误:', err.message);
        return;
    }

    // 生成 sitemap.xml
    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${SITE_URL}/#articles</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${SITE_URL}/#about</loc>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>`;

    // 添加文章页面
    articles.forEach(article => {
        const lastmod = new Date(article.updated_at).toISOString().split('T')[0];
        sitemap += `
  <url>
    <loc>${SITE_URL}/#article-${article.id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
    });

    sitemap += `
</urlset>`;

    // 保存文件
    const sitemapPath = path.join(__dirname, 'sitemap.xml');
    fs.writeFileSync(sitemapPath, sitemap, 'utf8');
    console.log(`✅ sitemap.xml 已生成: ${sitemapPath}`);
    console.log(`   包含 ${articles.length} 篇文章`);

    db.close();
});

