// 小程序数据存储 - GitHub Pages 版本（本地存储）
let miniApps = [
    {
        id: 1,
        name: "呼吸练习",
        description: "通过动态圆圈引导进行正念呼吸练习，配有智慧名言，帮助放松身心，缓解压力。",
        category: "health",
        icon: "fas fa-lungs",
        file: "breathing-exercise.html",
        author: "MiniApp Hub",
        views: 0,
        featured: true
    }
];

// 当前预览的应用
let currentPreviewApp = null;

// DOM 加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    renderApps();
    updateStats();
});

// 初始化应用
function initializeApp() {
    // 从 localStorage 加载数据
    const savedApps = localStorage.getItem('miniApps');
    if (savedApps) {
        try {
            const parsedApps = JSON.parse(savedApps);
            if (Array.isArray(parsedApps) && parsedApps.length > 0) {
                miniApps = parsedApps;
            }
        } catch (e) {
            console.log('Failed to parse saved apps, using default data');
        }
    }
    
    // 确保呼吸练习应用存在
    const breathingApp = miniApps.find(app => app.file === 'breathing-exercise.html');
    if (!breathingApp) {
        miniApps.unshift({
            id: Date.now(),
            name: "呼吸练习",
            description: "通过动态圆圈引导进行正念呼吸练习，配有智慧名言，帮助放松身心，缓解压力。",
            category: "health",
            icon: "fas fa-lungs",
            file: "breathing-exercise.html",
            author: "MiniApp Hub",
            views: 0,
            featured: true
        });
        saveAppsToStorage();
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 导航栏滚动效果
    window.addEventListener('scroll', handleNavbarScroll);
    
    // 分类筛选
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => filterApps(btn.dataset.category));
    });
    
    // 上传表单
    const uploadForm = document.getElementById('uploadForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handleUpload);
    }
    
    // 文件输入预览
    const fileInput = document.getElementById('appFile');
    if (fileInput) {
        fileInput.addEventListener('change', handleFilePreview);
    }
    
    // 平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// 导航栏滚动效果
function handleNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
    }
}

// 渲染小程序列表
function renderApps(appsToRender = miniApps) {
    const appsGrid = document.getElementById('appsGrid');
    if (!appsGrid) return;
    
    appsGrid.innerHTML = '';
    
    if (appsToRender.length === 0) {
        appsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #666;">
                <i class="fas fa-search" style="font-size: 48px; margin-bottom: 20px; opacity: 0.5;"></i>
                <p>暂无符合条件的小程序</p>
            </div>
        `;
        return;
    }
    
    appsToRender.forEach(app => {
        const appCard = createAppCard(app);
        appsGrid.appendChild(appCard);
    });
}

// 创建应用卡片
function createAppCard(app) {
    const card = document.createElement('div');
    card.className = 'app-card';
    card.innerHTML = `
        <div class="app-header">
            <div class="app-icon">
                <i class="${app.icon}"></i>
            </div>
            <div class="app-info">
                <h3>${app.name}</h3>
                <span class="app-category">${getCategoryName(app.category)}</span>
            </div>
        </div>
        <p class="app-description">${app.description}</p>
        <div class="app-meta">
            <small><i class="fas fa-eye"></i> ${app.views || 0} 次浏览</small>
            <small><i class="fas fa-user"></i> ${app.author}</small>
        </div>
        <div class="app-actions">
            <button class="app-btn app-btn-primary" onclick="previewApp(${app.id})">
                <i class="fas fa-play"></i> 预览
            </button>
            <button class="app-btn app-btn-secondary" onclick="downloadApp(${app.id})">
                <i class="fas fa-download"></i> 下载
            </button>
        </div>
    `;
    
    return card;
}

// 获取分类名称
function getCategoryName(category) {
    const categoryNames = {
        'tools': '工具',
        'games': '游戏',
        'health': '健康',
        'entertainment': '娱乐'
    };
    return categoryNames[category] || category;
}

// 筛选应用
function filterApps(category) {
    // 更新按钮状态
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-category="${category}"]`).classList.add('active');
    
    // 筛选应用
    let filteredApps = miniApps;
    if (category !== 'all') {
        filteredApps = miniApps.filter(app => app.category === category);
    }
    
    renderApps(filteredApps);
}

// 预览应用
function previewApp(appId) {
    const app = miniApps.find(a => a.id === appId);
    if (!app) return;
    
    currentPreviewApp = app;
    
    // 增加浏览量
    app.views++;
    saveAppsToStorage();
    updateStats();
    renderApps(); // 重新渲染以更新浏览量显示
    
    // 设置预览内容
    document.getElementById('previewTitle').textContent = app.name;
    document.getElementById('previewFrame').src = app.file;
    
    // 显示模态框
    document.getElementById('previewModal').style.display = 'block';
}

// 在新窗口打开
function openInNewTab() {
    if (currentPreviewApp) {
        window.open(currentPreviewApp.file, '_blank');
    }
}

// 下载应用
function downloadApp(appId) {
    const app = miniApps.find(a => a.id === appId);
    if (!app) return;
    
    // 对于本地文件，创建下载链接
    if (app.file.startsWith('blob:') || app.content) {
        // 用户上传的应用
        const content = app.content || '';
        const blob = new Blob([content], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${app.name}.html`;
        link.click();
        URL.revokeObjectURL(url);
    } else {
        // 预设应用，直接下载
        const link = document.createElement('a');
        link.href = app.file;
        link.download = `${app.name}.html`;
        link.click();
    }
    
    showNotification('下载成功！', 'success');
}

// 显示上传模态框
function showUploadModal() {
    document.getElementById('uploadModal').style.display = 'block';
}

// 关闭上传模态框
function closeUploadModal() {
    document.getElementById('uploadModal').style.display = 'none';
    document.getElementById('uploadForm').reset();
}

// 关闭预览模态框
function closePreviewModal() {
    document.getElementById('previewModal').style.display = 'none';
    document.getElementById('previewFrame').src = '';
    currentPreviewApp = null;
}

// 处理文件上传
function handleUpload(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const file = formData.get('appFile');
    
    if (!file) {
        showNotification('请选择要上传的HTML文件', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const content = event.target.result;
        
        // 创建新的应用对象
        const newApp = {
            id: Date.now(),
            name: formData.get('appName'),
            description: formData.get('appDescription'),
            category: formData.get('appCategory'),
            icon: getRandomIcon(formData.get('appCategory')),
            author: 'User',
            views: 0,
            featured: false,
            content: content
        };
        
        // 创建临时文件URL
        const blob = new Blob([content], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        newApp.file = url;
        
        // 添加到应用列表
        miniApps.unshift(newApp);
        saveAppsToStorage();
        
        // 重新渲染
        renderApps();
        updateStats();
        
        // 关闭模态框
        closeUploadModal();
        
        // 显示成功消息
        showNotification('小程序上传成功！', 'success');
    };
    
    reader.readAsText(file);
}

// 获取随机图标
function getRandomIcon(category) {
    const icons = {
        'tools': ['fas fa-wrench', 'fas fa-cog', 'fas fa-tools', 'fas fa-calculator'],
        'games': ['fas fa-gamepad', 'fas fa-dice', 'fas fa-puzzle-piece', 'fas fa-chess'],
        'health': ['fas fa-heart', 'fas fa-lungs', 'fas fa-dumbbell', 'fas fa-leaf'],
        'entertainment': ['fas fa-music', 'fas fa-film', 'fas fa-camera', 'fas fa-palette']
    };
    
    const categoryIcons = icons[category] || ['fas fa-cube'];
    return categoryIcons[Math.floor(Math.random() * categoryIcons.length)];
}

// 处理文件预览
function handleFilePreview(e) {
    const file = e.target.files[0];
    if (file && file.type === 'text/html') {
        console.log('HTML文件已选择:', file.name);
    }
}

// 保存应用到本地存储
function saveAppsToStorage() {
    try {
        // 保存时排除 blob URL，只保存基本信息
        const appsToSave = miniApps.map(app => ({
            ...app,
            file: app.file.startsWith('blob:') ? 'user-uploaded' : app.file
        }));
        localStorage.setItem('miniApps', JSON.stringify(appsToSave));
    } catch (e) {
        console.error('Failed to save apps to localStorage:', e);
    }
}

// 更新统计数据
function updateStats() {
    const totalAppsElement = document.getElementById('totalApps');
    const totalViewsElement = document.getElementById('totalViews');
    const totalUsersElement = document.getElementById('totalUsers');
    
    if (totalAppsElement) {
        totalAppsElement.textContent = miniApps.length;
    }
    
    if (totalViewsElement) {
        const totalViews = miniApps.reduce((sum, app) => sum + (app.views || 0), 0);
        totalViewsElement.textContent = totalViews;
    }
    
    if (totalUsersElement) {
        const uniqueAuthors = new Set(miniApps.map(app => app.author));
        totalUsersElement.textContent = uniqueAuthors.size;
    }
}

// 显示通知
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // 添加通知样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    // 3秒后自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// 滚动到应用区域
function scrollToApps() {
    document.getElementById('apps').scrollIntoView({
        behavior: 'smooth'
    });
}

// 点击模态框外部关闭
window.addEventListener('click', function(event) {
    const uploadModal = document.getElementById('uploadModal');
    const previewModal = document.getElementById('previewModal');
    
    if (event.target === uploadModal) {
        closeUploadModal();
    }
    
    if (event.target === previewModal) {
        closePreviewModal();
    }
});

// 添加CSS动画和样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .app-meta {
        display: flex;
        justify-content: space-between;
        margin-bottom: 15px;
        font-size: 12px;
        color: #999;
    }
    
    .app-meta i {
        margin-right: 5px;
    }
`;
document.head.appendChild(style);