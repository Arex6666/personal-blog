const API_BASE = 'http://localhost:3000/api';

// 全局变量
let selectedImages = [];
let selectedVideos = [];
let currentArticleId = null;

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    // 导航链接点击事件
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            showSection(targetId);
            
            // 更新活动状态
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            // 根据页面加载数据
            if (targetId === 'articles') {
                loadArticles();
            } else if (targetId === 'about') {
                loadAbout();
            } else if (targetId === 'edit') {
                resetEditForm();
            }
        });
    });

    // 移动端菜单切换
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }

    // 点击菜单项后关闭移动端菜单
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
        });
    });

    // 文章表单提交
    const articleForm = document.getElementById('articleForm');
    if (articleForm) {
        articleForm.addEventListener('submit', handleArticleSubmit);
    }

    // 关于表单提交
    const aboutForm = document.getElementById('aboutForm');
    if (aboutForm) {
        aboutForm.addEventListener('submit', handleAboutSubmit);
    }

    // 文件上传预览
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        imageUpload.addEventListener('change', handleImageUpload);
    }

    const videoUpload = document.getElementById('videoUpload');
    if (videoUpload) {
        videoUpload.addEventListener('change', handleVideoUpload);
    }

    // 初始化加载数据
    if (window.location.hash) {
        const sectionId = window.location.hash.substring(1);
        showSection(sectionId);
        if (sectionId === 'articles') {
            loadArticles();
        } else if (sectionId === 'about') {
            loadAbout();
        }
    } else {
        loadArticles();
        loadAbout();
    }
});

// 显示指定章节
function showSection(sectionId) {
    // 隐藏所有章节
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });

    // 显示目标章节
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // 更新URL
    window.location.hash = sectionId;
}

// 加载文章列表
async function loadArticles() {
    const articlesGrid = document.getElementById('articlesGrid');
    if (!articlesGrid) return;

    articlesGrid.innerHTML = '<div class="loading">加载中...</div>';

    try {
        const response = await fetch(`${API_BASE}/articles`);
        if (!response.ok) throw new Error('加载文章失败');
        
        const articles = await response.json();
        
        if (articles.length === 0) {
            articlesGrid.innerHTML = '<div class="loading">还没有文章，点击"新建文章"开始吧！</div>';
            return;
        }

        articlesGrid.innerHTML = articles.map(article => {
            const excerpt = article.content.length > 150 
                ? article.content.substring(0, 150) + '...' 
                : article.content;
            
            return `
                <div class="article-card" onclick="showArticle(${article.id})">
                    <h3>${escapeHtml(article.title)}</h3>
                    <div class="article-meta">
                        <span>${article.created_at}</span>
                        ${article.tag ? `<span class="article-tag">${escapeHtml(article.tag)}</span>` : ''}
                    </div>
                    <p class="article-excerpt">${escapeHtml(excerpt)}</p>
                    <div class="article-actions" onclick="event.stopPropagation()">
                        <button class="btn-edit" onclick="editArticle(${article.id})">编辑</button>
                        <button class="btn-delete" onclick="deleteArticle(${article.id})">删除</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('加载文章错误:', error);
        articlesGrid.innerHTML = '<div class="loading">加载失败，请检查服务器是否运行</div>';
    }
}

// 显示文章详情
async function showArticle(articleId) {
    const articleContent = document.getElementById('articleContent');
    if (!articleContent) return;

    articleContent.innerHTML = '<div class="loading">加载中...</div>';
    showSection('article-detail');

    try {
        const response = await fetch(`${API_BASE}/articles/${articleId}`);
        if (!response.ok) throw new Error('加载文章失败');
        
        const article = await response.json();

        let mediaHtml = '';
        if (article.media && article.media.length > 0) {
            mediaHtml = '<div class="article-media">';
            article.media.forEach(media => {
                if (media.file_type === 'image') {
                    mediaHtml += `<div class="article-media-item"><img src="${media.file_path}" alt="${escapeHtml(media.file_name)}"></div>`;
                } else if (media.file_type === 'video') {
                    mediaHtml += `<div class="article-media-item"><video controls><source src="${media.file_path}" type="video/${getVideoType(media.file_name)}"></video></div>`;
                }
            });
            mediaHtml += '</div>';
        }

        articleContent.innerHTML = `
            <h1>${escapeHtml(article.title)}</h1>
            <div class="article-meta">
                <span>创建时间: ${article.created_at}</span>
                ${article.updated_at !== article.created_at ? `<span style="margin-left: 1rem;">更新时间: ${article.updated_at}</span>` : ''}
                ${article.tag ? `<span class="article-tag" style="margin-left: 1rem;">${escapeHtml(article.tag)}</span>` : ''}
            </div>
            ${mediaHtml}
            <div class="article-body">${formatContent(article.content)}</div>
            <div class="article-actions">
                <button class="btn-edit" onclick="editArticle(${article.id})">编辑</button>
                <button class="btn-delete" onclick="deleteArticle(${article.id})">删除</button>
            </div>
        `;

        // 更新导航状态
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(l => l.classList.remove('active'));
    } catch (error) {
        console.error('加载文章错误:', error);
        articleContent.innerHTML = '<div class="loading">加载失败</div>';
    }
}

// 编辑文章
async function editArticle(articleId) {
    currentArticleId = articleId;
    
    try {
        const response = await fetch(`${API_BASE}/articles/${articleId}`);
        if (!response.ok) throw new Error('加载文章失败');
        
        const article = await response.json();

        document.getElementById('articleId').value = article.id;
        document.getElementById('articleTitle').value = article.title;
        document.getElementById('articleTag').value = article.tag || '';
        document.getElementById('articleContent').value = article.content;

        // 重置文件预览
        selectedImages = [];
        selectedVideos = [];
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('videoPreview').innerHTML = '';

        // 显示已存在的媒体文件
        if (article.media && article.media.length > 0) {
            article.media.forEach(media => {
                if (media.file_type === 'image') {
                    addImagePreview(media.file_path, media.file_name, media.id);
                } else if (media.file_type === 'video') {
                    addVideoPreview(media.file_path, media.file_name, media.id);
                }
            });
        }

        document.getElementById('editTitle').textContent = '编辑文章';
        showSection('edit');

        // 更新导航状态
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(l => l.classList.remove('active'));
        document.querySelector('a[href="#edit"]').classList.add('active');
    } catch (error) {
        console.error('加载文章错误:', error);
        alert('加载文章失败');
    }
}

// 显示编辑页面（新建）
function showEditPage() {
    resetEditForm();
    showSection('edit');
    
    // 更新导航状态
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(l => l.classList.remove('active'));
    document.querySelector('a[href="#edit"]').classList.add('active');
}

// 重置编辑表单
function resetEditForm() {
    currentArticleId = null;
    document.getElementById('articleForm').reset();
    document.getElementById('articleId').value = '';
    document.getElementById('editTitle').textContent = '新建文章';
    selectedImages = [];
    selectedVideos = [];
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('videoPreview').innerHTML = '';
}

// 处理文章表单提交
async function handleArticleSubmit(e) {
    e.preventDefault();

    const formData = new FormData();
    const articleId = document.getElementById('articleId').value;
    const title = document.getElementById('articleTitle').value;
    const tag = document.getElementById('articleTag').value;
    const content = document.getElementById('articleContent').value;

    formData.append('title', title);
    formData.append('tag', tag);
    formData.append('content', content);

    // 添加新选择的图片
    const imageInput = document.getElementById('imageUpload');
    if (imageInput.files.length > 0) {
        Array.from(imageInput.files).forEach(file => {
            formData.append('image', file);
        });
    }

    // 添加新选择的视频
    const videoInput = document.getElementById('videoUpload');
    if (videoInput.files.length > 0) {
        Array.from(videoInput.files).forEach(file => {
            formData.append('video', file);
        });
    }

    try {
        const url = articleId 
            ? `${API_BASE}/articles/${articleId}`
            : `${API_BASE}/articles`;
        const method = articleId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '保存失败');
        }

        alert('保存成功！');
        resetEditForm();
        loadArticles();
        showSection('articles');

        // 更新导航状态
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(l => l.classList.remove('active'));
        document.querySelector('a[href="#articles"]').classList.add('active');
    } catch (error) {
        console.error('保存文章错误:', error);
        alert('保存失败: ' + error.message);
    }
}

// 删除文章
async function deleteArticle(articleId) {
    if (!confirm('确定要删除这篇文章吗？此操作不可恢复。')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/articles/${articleId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('删除失败');

        alert('删除成功！');
        loadArticles();
        if (document.getElementById('article-detail').classList.contains('active')) {
            showArticles();
        }
    } catch (error) {
        console.error('删除文章错误:', error);
        alert('删除失败: ' + error.message);
    }
}

// 返回文章列表
function showArticles() {
    showSection('articles');
    loadArticles();
    
    // 更新导航状态
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(l => l.classList.remove('active'));
    document.querySelector('a[href="#articles"]').classList.add('active');
}

// 处理图片上传
function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(event) {
                addImagePreview(event.target.result, file.name, null, file);
            };
            reader.readAsDataURL(file);
        }
    });
}

// 处理视频上传
function handleVideoUpload(e) {
    const files = Array.from(e.target.files);
    files.forEach(file => {
        if (file.type.startsWith('video/')) {
            const reader = new FileReader();
            reader.onload = function(event) {
                addVideoPreview(event.target.result, file.name, null, file);
            };
            reader.readAsDataURL(file);
        }
    });
}

// 添加图片预览
function addImagePreview(src, name, mediaId, file) {
    const preview = document.getElementById('imagePreview');
    const item = document.createElement('div');
    item.className = 'preview-item';
    item.dataset.mediaId = mediaId || '';
    if (file) {
        selectedImages.push(file);
    }

    item.innerHTML = `
        <img src="${src}" alt="${escapeHtml(name)}">
        <div class="preview-name">${escapeHtml(name)}</div>
        <button class="preview-remove" onclick="removeImagePreview(this, ${mediaId || 'null'})">×</button>
    `;
    preview.appendChild(item);
}

// 添加视频预览
function addVideoPreview(src, name, mediaId, file) {
    const preview = document.getElementById('videoPreview');
    const item = document.createElement('div');
    item.className = 'preview-item';
    item.dataset.mediaId = mediaId || '';
    if (file) {
        selectedVideos.push(file);
    }

    item.innerHTML = `
        <video src="${src}" controls></video>
        <div class="preview-name">${escapeHtml(name)}</div>
        <button class="preview-remove" onclick="removeVideoPreview(this, ${mediaId || 'null'})">×</button>
    `;
    preview.appendChild(item);
}

// 移除图片预览
async function removeImagePreview(button, mediaId) {
    const item = button.closest('.preview-item');
    
    if (mediaId) {
        // 删除服务器上的文件
        try {
            const response = await fetch(`${API_BASE}/media/${mediaId}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('删除失败');
        } catch (error) {
            console.error('删除媒体文件错误:', error);
            alert('删除文件失败');
            return;
        }
    } else {
        // 从选择列表中移除
        const name = item.querySelector('.preview-name').textContent;
        selectedImages = selectedImages.filter(file => file.name !== name);
    }
    
    item.remove();
}

// 移除视频预览
async function removeVideoPreview(button, mediaId) {
    const item = button.closest('.preview-item');
    
    if (mediaId) {
        // 删除服务器上的文件
        try {
            const response = await fetch(`${API_BASE}/media/${mediaId}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('删除失败');
        } catch (error) {
            console.error('删除媒体文件错误:', error);
            alert('删除文件失败');
            return;
        }
    } else {
        // 从选择列表中移除
        const name = item.querySelector('.preview-name').textContent;
        selectedVideos = selectedVideos.filter(file => file.name !== name);
    }
    
    item.remove();
}

// 加载关于页面内容
async function loadAbout() {
    const aboutContent = document.getElementById('aboutContent');
    if (!aboutContent) return;

    try {
        const response = await fetch(`${API_BASE}/about`);
        if (!response.ok) throw new Error('加载失败');
        
        const data = await response.json();
        const content = data.content || '这里是我的个人博客，记录日常的思考、学习和生活点滴。\n\n希望通过文字，与志同道合的朋友分享想法，共同成长。';
        
        aboutContent.innerHTML = `
            <div class="about-text">
                ${formatContent(content)}
            </div>
        `;
    } catch (error) {
        console.error('加载关于页面错误:', error);
        aboutContent.innerHTML = '<div class="about-text"><p>加载失败</p></div>';
    }
}

// 编辑关于页面
function editAbout() {
    document.getElementById('aboutContent').style.display = 'none';
    document.getElementById('aboutEditForm').style.display = 'block';
    
    // 加载当前内容到编辑器
    fetch(`${API_BASE}/about`)
        .then(res => res.json())
        .then(data => {
            document.getElementById('aboutText').value = data.content || '';
        })
        .catch(err => {
            console.error('加载关于内容错误:', err);
        });
}

// 取消编辑关于页面
function cancelEditAbout() {
    document.getElementById('aboutContent').style.display = 'block';
    document.getElementById('aboutEditForm').style.display = 'none';
}

// 处理关于表单提交
async function handleAboutSubmit(e) {
    e.preventDefault();

    const content = document.getElementById('aboutText').value;

    try {
        const response = await fetch(`${API_BASE}/about`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content })
        });

        if (!response.ok) throw new Error('保存失败');

        alert('保存成功！');
        cancelEditAbout();
        loadAbout();
    } catch (error) {
        console.error('保存关于页面错误:', error);
        alert('保存失败: ' + error.message);
    }
}

// 工具函数
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatContent(content) {
    // 简单的Markdown转换
    let formatted = escapeHtml(content);
    
    // 标题
    formatted = formatted.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    formatted = formatted.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    formatted = formatted.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // 粗体
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // 斜体
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // 代码块
    formatted = formatted.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    
    // 行内代码
    formatted = formatted.replace(/`(.*?)`/g, '<code>$1</code>');
    
    // 链接
    formatted = formatted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
    
    // 换行
    formatted = formatted.replace(/\n\n/g, '</p><p>');
    formatted = '<p>' + formatted + '</p>';
    
    // 列表
    formatted = formatted.replace(/^\- (.*$)/gim, '<li>$1</li>');
    formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    
    return formatted;
}

function getVideoType(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const types = {
        'mp4': 'mp4',
        'webm': 'webm',
        'ogg': 'ogg'
    };
    return types[ext] || 'mp4';
}
