// i18n.js - Internationalization for GitHub Trending Hub
const i18n = {
    zh: {
        siteName: 'GitHub Trending Hub',
        daily: '日榜',
        weekly: '周榜',
        monthly: '月榜',
        allLanguages: '全部语言',
        heroTitle: 'GitHub 开源项目趋势榜',
        heroSubtitle: '发现 GitHub 上最热门的开源项目，追踪每日、每周、每月的技术趋势',
        trendingTitle: 'GitHub 趋势',
        loading: '正在加载 GitHub 趋势数据...',
        errorLoad: '数据加载失败，请稍后重试',
        retry: '重新加载',
        emptyTitle: '暂无数据',
        emptyDesc: '当前筛选条件下没有找到数据，请尝试调整语言或时间范围',
        aboutTitle: '关于 GitHub Trending Hub',
        aboutDesc: '我们聚合 GitHub 官方 Trending 数据，帮助开发者快速发现最具增长潜力的开源项目。每日自动更新，支持按编程语言和不同时间维度筛选。',
        feature1Title: '实时更新',
        feature1Desc: '每日自动同步 GitHub 最新趋势数据',
        feature2Title: '多维度排行',
        feature2Desc: '日榜 / 周榜 / 月榜，不同时间窗口透视技术趋势',
        feature3Title: '语言筛选',
        feature3Desc: '按 20+ 主流编程语言精准筛选',
        feature4Title: '中英双语',
        feature4Desc: '中英文界面自由切换，服务全球开发者',
        footerDisclaimer: '数据来源：GitHub Trending（非官方 API），仅供参考。所有仓库及其内容归属各自作者所有。',
        footerRights: '保留所有权利。',
        stars: '星',
        forks: '叉',
        starsToday: '今日星',
        starsThisWeek: '本周星',
        starsThisMonth: '本月星',
        periodDaily: ' · 今日趋势',
        periodWeekly: ' · 本周趋势',
        periodMonthly: ' · 本月趋势',
        updatedAt: '更新时间',
        repos: '个仓库',
        goToRepo: '前往仓库',
        language: '语言',
        rank: '排名',
        repository: '仓库',
        description: '描述',
        stats: '数据'
    },
    en: {
        siteName: 'GitHub Trending Hub',
        daily: 'Daily',
        weekly: 'Weekly',
        monthly: 'Monthly',
        allLanguages: 'All Languages',
        heroTitle: 'GitHub Open Source Trending',
        heroSubtitle: 'Discover the hottest open source projects on GitHub. Track daily, weekly, and monthly tech trends.',
        trendingTitle: 'GitHub Trending',
        loading: 'Loading GitHub trending data...',
        errorLoad: 'Failed to load data. Please try again later.',
        retry: 'Retry',
        emptyTitle: 'No Data',
        emptyDesc: 'No repositories found for the current filter. Try adjusting the language or time range.',
        aboutTitle: 'About GitHub Trending Hub',
        aboutDesc: 'We aggregate data from GitHub Trending to help developers quickly discover the most promising open source projects. Updated daily with language and time-based filtering.',
        feature1Title: 'Real-Time Updates',
        feature1Desc: 'Daily automatic sync with the latest GitHub trending data',
        feature2Title: 'Multi-Dimensional',
        feature2Desc: 'Daily / Weekly / Monthly rankings for different trend perspectives',
        feature3Title: 'Language Filter',
        feature3Desc: 'Filter by 20+ popular programming languages',
        feature4Title: 'Bilingual',
        feature4Desc: 'Switch between Chinese and English, serving developers worldwide',
        footerDisclaimer: 'Data source: GitHub Trending (unofficial). For reference only. All repositories belong to their respective authors.',
        footerRights: 'All rights reserved.',
        stars: 'Stars',
        forks: 'Forks',
        starsToday: 'Stars Today',
        starsThisWeek: 'Stars This Week',
        starsThisMonth: 'Stars This Month',
        periodDaily: ' · Today',
        periodWeekly: ' · This Week',
        periodMonthly: ' · This Month',
        updatedAt: 'Updated',
        repos: 'repos',
        goToRepo: 'View Repository',
        language: 'Language',
        rank: '#',
        repository: 'Repository',
        description: 'Description',
        stats: 'Stats'
    }
};

let currentLang = 'zh';

function getLang() {
    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = urlParams.get('lang');
    if (urlLang && (urlLang === 'zh' || urlLang === 'en')) {
        return urlLang;
    }
    const stored = localStorage.getItem('ghtrending-lang');
    if (stored && (stored === 'zh' || stored === 'en')) {
        return stored;
    }
    const browserLang = navigator.language || navigator.userLanguage || '';
    return browserLang.startsWith('zh') ? 'zh' : 'en';
}

function setLang(lang) {
    currentLang = lang;
    localStorage.setItem('ghtrending-lang', lang);
    const url = new URL(window.location);
    url.searchParams.set('lang', lang);
    window.history.replaceState({}, '', url);
    applyTranslations();
}

function t(key) {
    return i18n[currentLang]?.[key] || i18n.en[key] || key;
}

function applyTranslations() {
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = t(key);
        } else {
            el.textContent = t(key);
        }
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(el => {
        const [attr, key] = el.getAttribute('data-i18n-attr').split(':');
        el.setAttribute(attr, t(key));
    });

    // Update lang switch button active state
    document.querySelectorAll('.lang-label').forEach(label => {
        const lang = label.textContent.trim() === '中' ? 'zh' : 'en';
        label.classList.toggle('active', lang === currentLang);
    });
}

// Initialize
currentLang = getLang();
document.addEventListener('DOMContentLoaded', () => {
    applyTranslations();
});

document.getElementById('langSwitch').addEventListener('click', () => {
    setLang(currentLang === 'zh' ? 'en' : 'zh');
});