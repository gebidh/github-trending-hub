// app.js - GitHub Trending Hub Application
const API_BASE = 'https://githubtrending.lessx.xyz/trending';
const CACHE_KEY = 'ghtrending-cache';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

let currentSince = 'daily';
let currentLanguage = '';

function getCacheKey() {
    return `${CACHE_KEY}-${currentSince}-${currentLanguage}`;
}

function getCachedData() {
    try {
        const cache = JSON.parse(localStorage.getItem(getCacheKey()));
        if (cache && cache.timestamp && (Date.now() - cache.timestamp) < CACHE_DURATION) {
            return cache.data;
        }
    } catch (e) { /* ignore */ }
    return null;
}

function setCacheData(data) {
    try {
        localStorage.setItem(getCacheKey(), JSON.stringify({
            timestamp: Date.now(),
            data: data
        }));
    } catch (e) { /* ignore */ }
}

async function fetchTrending() {
    const repoList = document.getElementById('repoList');
    const errorState = document.getElementById('errorState');
    const updateTime = document.getElementById('updateTime');
    const repoCount = document.getElementById('repoCount');

    errorState.style.display = 'none';
    repoList.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <p>${t('loading')}</p>
        </div>
    `;

    // Try cache first
    const cached = getCachedData();
    if (cached) {
        renderRepos(cached);
        return;
    }

    try {
        let url = `${API_BASE}?since=${currentSince}`;
        if (currentLanguage) {
            url += `&language=${currentLanguage}`;
        }
        url += '&spoken_language_code=en';

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error('Invalid data format');
        }

        setCacheData(data);
        renderRepos(data);
    } catch (err) {
        console.error('Fetch error:', err);
        repoList.innerHTML = '';
        errorState.style.display = 'flex';
    }
}

function renderRepos(repos) {
    const repoList = document.getElementById('repoList');
    const updateTime = document.getElementById('updateTime');
    const repoCount = document.getElementById('repoCount');
    const trendingPeriod = document.getElementById('trendingPeriod');
    const periodKeys = { daily: 'periodDaily', weekly: 'periodWeekly', monthly: 'periodMonthly' };
    const starsGainedKeys = { daily: 'starsToday', weekly: 'starsThisWeek', monthly: 'starsThisMonth' };

    trendingPeriod.textContent = t(periodKeys[currentSince]);
    updateTime.textContent = `${t('updatedAt')}: ${formatTime(new Date())}`;
    repoCount.textContent = `${repos.length} ${t('repos')}`;

    if (!repos || repos.length === 0) {
        repoList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <h3>${t('emptyTitle')}</h3>
                <p>${t('emptyDesc')}</p>
            </div>
        `;
        return;
    }

    const starsKey = currentLanguage === 'en' ? 'stars' : 'stars';
    const forksKey = currentLanguage === 'en' ? 'forks' : 'forks';
    const starsGainedLabel = t(starsGainedKeys[currentSince]);

    repoList.innerHTML = repos.map((repo, index) => {
        const rank = index + 1;
        const rankClass = rank <= 3 ? ' top3' : '';
        const repoUrl = repo.repository || `https://github.com/${repo.name}`;
        const starsGained = parseIncreased(repo.increased);
        const [owner, name] = (repo.name || '/').split('/');
        const builders = repo.builders || [];
        const langColor = getLangColor(repo.language);

        return `
            <article class="repo-card">
                <div class="repo-rank${rankClass}">${rank}</div>
                <div class="repo-content">
                    <div class="repo-name">
                        <a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener">
                            <span class="repo-owner">${escapeHtml(owner)} /</span> ${escapeHtml(name)}
                        </a>
                    </div>
                    ${repo.description ? `<p class="repo-description">${escapeHtml(repo.description)}</p>` : ''}
                    <div class="repo-meta">
                        ${repo.language ? `
                        <span class="repo-lang">
                            <span class="lang-dot" style="background:${langColor}"></span>
                            ${escapeHtml(repo.language)}
                        </span>` : ''}
                        <span class="repo-stats">
                            <span class="repo-stat" title="${repo.stars || 0} ${t('stars')}">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/></svg>
                                ${formatNumber(repo.stars)}
                            </span>
                            <span class="repo-stat" title="${repo.forks || 0} ${t('forks')}">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-.878a2.25 2.25 0 10-1.5 0v.878H5a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005 11.628v.878a2.25 2.25 0 101.5 0v-.878a2.25 2.25 0 002.25-2.25v-.878H5.75a2.25 2.25 0 00-.75.128z"/></svg>
                                ${formatNumber(repo.forks)}
                            </span>
                            ${starsGained ? `
                            <span class="repo-stat stars-gained" title="${starsGainedLabel}">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/></svg>
                                +${starsGained}
                            </span>` : ''}
                        </span>
                        ${builders.length > 0 ? `
                        <span class="repo-builders">
                            ${builders.slice(0, 5).map(b => 
                                `<img src="${escapeHtml(b.avatar || '')}" alt="" loading="lazy" width="20" height="20">`
                            ).join('')}
                        </span>` : ''}
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function parseIncreased(str) {
    if (!str) return null;
    const match = String(str).match(/(\d[\d,]*)\s*(?:stars?\s*(?:today|this\s*(?:week|month))|stars)/i);
    if (match) {
        return match[1].replace(/,/g, '');
    }
    return null;
}

function formatNumber(num) {
    if (!num && num !== 0) return '0';
    const n = parseInt(num, 10);
    if (isNaN(n)) return String(num);
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return n.toLocaleString();
}

function formatTime(date) {
    if (currentLang === 'zh') {
        return date.toLocaleString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function getLangColor(lang) {
    const colors = {
        'Python': '#3572A5',
        'JavaScript': '#f1e05a',
        'TypeScript': '#3178c6',
        'Go': '#00ADD8',
        'Rust': '#dea584',
        'Java': '#b07219',
        'C++': '#f34b7d',
        'C': '#555555',
        'Ruby': '#701516',
        'Swift': '#F05138',
        'Kotlin': '#A97BFF',
        'PHP': '#4F5D95',
        'Vue': '#41b883',
        'HTML': '#e34c26',
        'CSS': '#563d7c',
        'Shell': '#89e051',
        'Dart': '#00B4AB',
        'Scala': '#c22d40',
        'Elixir': '#6e4a7e',
        'Haskell': '#5e5086',
        'Jupyter Notebook': '#DA5B0B'
    };
    return colors[lang] || '#8b949e';
}

// Theme toggle
function initTheme() {
    const stored = localStorage.getItem('ghtrending-theme');
    if (stored === 'dark') {
        document.body.classList.remove('theme-light');
        document.body.classList.add('theme-dark');
    } else if (stored === 'light') {
        document.body.classList.add('theme-light');
        document.body.classList.remove('theme-dark');
    } else {
        // System preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.body.classList.remove('theme-light');
            document.body.classList.add('theme-dark');
        }
    }
}

document.getElementById('themeToggle').addEventListener('click', () => {
    const isDark = document.body.classList.contains('theme-dark');
    if (isDark) {
        document.body.classList.remove('theme-dark');
        document.body.classList.add('theme-light');
        localStorage.setItem('ghtrending-theme', 'light');
    } else {
        document.body.classList.add('theme-dark');
        document.body.classList.remove('theme-light');
        localStorage.setItem('ghtrending-theme', 'dark');
    }
});

// Tab switching
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = link.getAttribute('data-tab');
        if (tab === currentSince) return;

        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        currentSince = tab;
        fetchTrending();
    });
});

// Language filter
document.getElementById('langFilter').addEventListener('change', (e) => {
    currentLanguage = e.target.value;
    fetchTrending();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case '1': e.preventDefault(); switchTab('daily'); break;
            case '2': e.preventDefault(); switchTab('weekly'); break;
            case '3': e.preventDefault(); switchTab('monthly'); break;
            case 'd': e.preventDefault(); document.getElementById('themeToggle').click(); break;
        }
    }
});

function switchTab(tab) {
    document.querySelectorAll('.nav-link').forEach(l => {
        l.classList.toggle('active', l.getAttribute('data-tab') === tab);
    });
    currentSince = tab;
    fetchTrending();
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    fetchTrending();
});