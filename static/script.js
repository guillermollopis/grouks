// Grouk Demo - Frontend JavaScript
// Supports both demo mode (local data) and live API mode

// =============================================================================
// State
// =============================================================================

let currentGroukData = null;
let isPublic = true;
let apiStatus = { demo_mode: true };

// Data storage (populated from API or local data.js)
let postsData = [];
let trendsData = [];
let pseudogroupsData = [];
let existingGrouksData = [];

// =============================================================================
// LocalStorage Functions for Created Grouks
// =============================================================================

function getCreatedGrouks() {
    try {
        const stored = localStorage.getItem('createdGrouks');
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
}

function saveCreatedGrouk(grouk) {
    const grouks = getCreatedGrouks();
    grouks.unshift(grouk);
    localStorage.setItem('createdGrouks', JSON.stringify(grouks));
}

// =============================================================================
// API Functions
// =============================================================================

async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(endpoint, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });
        return await response.json();
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        return { success: false, error: error.message };
    }
}

async function checkAPIStatus() {
    const result = await fetchAPI('/api/status');
    if (result.demo_mode !== undefined) {
        apiStatus = result;
        console.log('API Status:', apiStatus.message);
    }
    return apiStatus;
}

// =============================================================================
// Data Loading Functions
// =============================================================================

async function loadTrends() {
    const result = await fetchAPI('/api/trends');
    if (result.success && result.data) {
        trendsData = result.data;
        if (result.source === 'live') {
            console.log('Loaded live trends from X API');
        }
    } else if (typeof trends !== 'undefined') {
        // Fallback to local data.js
        trendsData = trends;
    }
    return trendsData;
}

async function loadPseudogroups() {
    const result = await fetchAPI('/api/pseudogroups');
    if (result.success && result.data) {
        pseudogroupsData = result.data;
        if (result.source === 'live') {
            console.log('Loaded live pseudogroups from X API');
        }
    } else if (typeof pseudogroups !== 'undefined') {
        pseudogroupsData = pseudogroups;
    }
    return pseudogroupsData;
}

async function loadExistingGrouks() {
    const result = await fetchAPI('/api/grouks');
    if (result.success && result.data) {
        existingGrouksData = result.data;
    } else if (typeof existingGrouks !== 'undefined') {
        existingGrouksData = existingGrouks;
    }
    return existingGrouksData;
}

async function loadTimeline() {
    // Try to load real London tweets first
    const result = await fetchAPI('/api/feed/london');
    if (result.success && result.data && result.data.length > 0) {
        postsData = result.data;
        if (result.source === 'live') {
            console.log('Loaded live London feed from X API');
        }
    } else if (typeof mockPosts !== 'undefined') {
        // Fallback to mock data
        postsData = mockPosts;
        console.log('Using mock data (API limit or error)');
    }
    return postsData;
}

async function searchPosts(query) {
    const result = await fetchAPI(`/api/search?q=${encodeURIComponent(query)}`);
    if (result.success) {
        return result.data;
    }
    return [];
}

async function postTweet(text) {
    const result = await fetchAPI('/api/post', {
        method: 'POST',
        body: JSON.stringify({ text })
    });
    return result;
}

async function sendDirectMessage(recipientId, text) {
    const result = await fetchAPI('/api/dm/send', {
        method: 'POST',
        body: JSON.stringify({ recipient_id: recipientId, text })
    });
    return result;
}

async function getUserProfile(username) {
    const result = await fetchAPI(`/api/user/${username}`);
    return result;
}

async function createGroukAPI(name, description, isPublic) {
    const result = await fetchAPI('/api/grouks', {
        method: 'POST',
        body: JSON.stringify({ name, description, isPublic })
    });
    return result;
}

async function loadGroukData(groukId) {
    const result = await fetchAPI(`/api/grouk/${groukId}`);
    if (result.success && result.data) {
        return result.data;
    }
    // Fallback to local data
    if (typeof mockGrouks !== 'undefined' && mockGrouks.length > 0) {
        return mockGrouks[0];
    }
    return null;
}

async function postGroukMessage(groukId, text) {
    const result = await fetchAPI(`/api/grouk/${groukId}/message`, {
        method: 'POST',
        body: JSON.stringify({ text })
    });
    return result;
}

// =============================================================================
// Initialize Main Page
// =============================================================================

document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('feed')) {
        initMainPage();
    }
});

async function initMainPage() {
    // Check API status
    await checkAPIStatus();

    // Show loading indicator
    showLoadingIndicator();

    // Load all data in parallel
    await Promise.all([
        loadTimeline(),
        loadTrends(),
        loadPseudogroups(),
        loadExistingGrouks()
    ]);

    // Render everything
    renderFeed();
    renderTrends();
    renderSuggestedGrouks();
    renderExistingGrouks();

    // Hide loading indicator
    hideLoadingIndicator();

    // Show API status in console
    if (!apiStatus.demo_mode) {
        console.log('Running in LIVE mode - connected to X API');
    } else {
        console.log('Running in DEMO mode - using mock data');
    }
}

function showLoadingIndicator() {
    // Could add a loading spinner here
}

function hideLoadingIndicator() {
    // Hide loading spinner
}

// =============================================================================
// Render Functions
// =============================================================================

function renderFeed() {
    const feedContainer = document.getElementById('feed');
    if (!feedContainer) return;

    if (postsData.length === 0) {
        feedContainer.innerHTML = '<div class="post"><p style="padding: 20px; color: var(--text-secondary);">No posts to display</p></div>';
        return;
    }

    feedContainer.innerHTML = postsData.map(post => `
        <article class="post" data-post-id="${post.id}">
            <div class="user-avatar">${post.user.avatar}</div>
            <div class="post-content">
                <div class="post-header">
                    <span class="post-author">${escapeHtml(post.user.name)}</span>
                    <span class="post-handle">${escapeHtml(post.user.handle)}</span>
                    <span class="post-time">· ${post.timestamp}</span>
                </div>
                <p class="post-text">${escapeHtml(post.content)}</p>
                <div class="post-actions">
                    <div class="post-action reply">
                        <svg viewBox="0 0 24 24">
                            <path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z"/>
                        </svg>
                        <span>${post.replies}</span>
                    </div>
                    <div class="post-action retweet">
                        <svg viewBox="0 0 24 24">
                            <path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"/>
                        </svg>
                        <span>${post.retweets}</span>
                    </div>
                    <div class="post-action like" onclick="toggleLike(event, '${post.id}')">
                        <svg viewBox="0 0 24 24">
                            <path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>
                        </svg>
                        <span>${post.likes}</span>
                    </div>
                    <div class="post-action views">
                        <svg viewBox="0 0 24 24">
                            <path d="M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z"/>
                        </svg>
                        <span>${post.views}</span>
                    </div>
                </div>
            </div>
        </article>
    `).join('');
}

function renderTrends() {
    const trendsContainer = document.getElementById('trends');
    if (!trendsContainer) return;

    if (trendsData.length === 0) {
        trendsContainer.innerHTML = '<div class="module-item"><p style="color: var(--text-secondary);">No trends available</p></div>';
        return;
    }

    trendsContainer.innerHTML = trendsData.map((trend, index) => `
        <div class="module-item" onclick="searchByTrend('${escapeHtml(trend.tag)}')">
            <div class="trend-category">${trend.category || 'Trending'}</div>
            <div class="trend-name">${escapeHtml(trend.tag)}</div>
            <div class="trend-posts">${trend.posts} posts</div>
        </div>
    `).join('');
}

function renderSuggestedGrouks() {
    const container = document.getElementById('suggested-grouks');
    if (!container) return;

    if (pseudogroupsData.length === 0) {
        container.innerHTML = '<div class="grouk-card"><p style="color: var(--text-secondary);">No suggestions available</p></div>';
        return;
    }

    container.innerHTML = pseudogroupsData.map(group => `
        <div class="grouk-card" data-group-id="${group.id}">
            <div class="grouk-topic">${escapeHtml(group.topic)}</div>
            <div class="grouk-based-on">Based on ${group.basedOn}</div>
            <p class="grouk-description">${escapeHtml(group.description)}</p>
            <div class="grouk-tags">
                ${group.relatedTags.map(tag => `<span class="grouk-tag">${escapeHtml(tag)}</span>`).join(' ')}
            </div>
            <div class="grouk-actions">
                <button class="grouk-btn preview" onmouseover="showPreview(event, ${group.id})" onmouseout="hidePreview()">
                    <span class="sparkle">✨</span> Preview
                </button>
                <button class="grouk-btn create" onclick="openCreateModal(${group.id})">Create Grouk</button>
            </div>
        </div>
    `).join('');
}

function renderExistingGrouks() {
    const container = document.getElementById('existing-grouks');
    if (!container) return;

    if (existingGrouksData.length === 0) {
        container.innerHTML = '<div class="existing-grouk"><p style="color: var(--text-secondary); padding: 12px;">No grouks yet</p></div>';
        return;
    }

    container.innerHTML = existingGrouksData.map(grouk => `
        <a href="/grouk/${grouk.id}" class="existing-grouk">
            <div class="grouk-icon">🌱</div>
            <div class="grouk-info">
                <div class="grouk-name">${escapeHtml(grouk.name)}</div>
                <div class="grouk-meta">${grouk.members} members · ${grouk.lastActivity}</div>
            </div>
            ${grouk.unread > 0 ? `<span class="grouk-unread">${grouk.unread}</span>` : ''}
        </a>
    `).join('');
}

// =============================================================================
// Search Functions
// =============================================================================

async function searchByTrend(tag) {
    console.log('Searching for:', tag);
    const results = await searchPosts(tag);
    if (results.length > 0) {
        postsData = results;
        renderFeed();

        // Update header to show search results
        const headerTitle = document.querySelector('.header-title');
        if (headerTitle) {
            headerTitle.textContent = `Search: ${tag}`;
        }
    }
}

// =============================================================================
// Post Composer
// =============================================================================

async function submitPost() {
    const textarea = document.querySelector('.composer-input textarea');
    if (!textarea) return;

    const text = textarea.value.trim();
    if (!text) return;

    const result = await postTweet(text);
    if (result.success) {
        // Clear textarea
        textarea.value = '';

        // Add post to feed
        const newPost = {
            id: result.data?.id || Date.now().toString(),
            user: { name: 'You', handle: '@yourhandle', avatar: 'YU' },
            content: text,
            timestamp: 'Just now',
            likes: 0,
            retweets: 0,
            replies: 0,
            views: '0'
        };
        postsData.unshift(newPost);
        renderFeed();

        if (result.source === 'live') {
            console.log('Tweet posted successfully!');
        } else {
            console.log('Demo mode - tweet simulated');
        }
    }
}

// =============================================================================
// Interaction Functions
// =============================================================================

function toggleLike(event, postId) {
    event.stopPropagation();
    const likeBtn = event.currentTarget;
    likeBtn.classList.toggle('liked');

    const countSpan = likeBtn.querySelector('span');
    let count = parseInt(countSpan.textContent);

    if (likeBtn.classList.contains('liked')) {
        countSpan.textContent = count + 1;
        likeBtn.querySelector('svg').innerHTML = '<path d="M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>';
    } else {
        countSpan.textContent = count - 1;
        likeBtn.querySelector('svg').innerHTML = '<path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>';
    }
}

function showPreview(event, groupId) {
    const group = pseudogroupsData.find(g => g.id === groupId);
    if (!group) return;

    const tooltip = document.getElementById('preview-tooltip');
    document.getElementById('preview-title').textContent = group.topic;
    document.getElementById('preview-estimate').textContent = `~${group.memberEstimate} potential members`;
    document.getElementById('preview-body').textContent = group.description;
    document.getElementById('preview-tags').textContent = group.relatedTags.join(', ');

    const rect = event.target.getBoundingClientRect();
    tooltip.style.left = `${rect.left}px`;
    tooltip.style.top = `${rect.bottom + 10}px`;
    tooltip.classList.add('active');
}

function hidePreview() {
    const tooltip = document.getElementById('preview-tooltip');
    if (tooltip) {
        tooltip.classList.remove('active');
    }
}

// =============================================================================
// Modal Functions
// =============================================================================

function openCreateModal(groupId) {
    const group = pseudogroupsData.find(g => g.id === groupId);
    if (!group) return;

    currentGroukData = group;

    document.getElementById('grouk-topic').value = group.topic;
    document.getElementById('grouk-name').value = `${group.topic} Community`;
    document.getElementById('grouk-description').value = group.description;

    const modal = document.getElementById('create-modal');
    modal.classList.add('active');

    isPublic = true;
    document.getElementById('privacy-toggle').classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('create-modal');
    if (modal) {
        modal.classList.remove('active');
    }
    currentGroukData = null;
}

function togglePrivacy() {
    isPublic = !isPublic;
    const toggle = document.getElementById('privacy-toggle');
    toggle.classList.toggle('active', isPublic);
}

async function createGrouk() {
    const name = document.getElementById('grouk-name').value;
    const description = document.getElementById('grouk-description').value;

    if (!name) {
        alert('Please enter a name for your Grouk');
        return;
    }

    // Generate grouk data
    const initials = name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
    const groukId = name.toLowerCase().replace(/\s+/g, '-');
    const newGrouk = {
        id: groukId,
        name: name,
        description: description || 'A new Grouk community',
        initials: initials,
        members: 1,
        createdAt: new Date().toISOString()
    };

    // Save to localStorage for persistence across pages
    saveCreatedGrouk(newGrouk);

    // Create grouk via API
    const result = await createGroukAPI(name, description, isPublic);

    // Add to existing grouks list if on main page
    const existingGrouksContainer = document.getElementById('existing-grouks');
    if (existingGrouksContainer) {
        const newGroukEl = document.createElement('a');
        newGroukEl.href = `/grouk/${groukId}`;
        newGroukEl.className = 'existing-grouk';
        newGroukEl.innerHTML = `
            <div class="grouk-icon">🌱</div>
            <div class="grouk-info">
                <div class="grouk-name">${escapeHtml(name)}</div>
                <div class="grouk-meta">1 member · Just now</div>
            </div>
        `;
        existingGrouksContainer.insertBefore(newGroukEl, existingGrouksContainer.firstChild);
    }

    // Close modal and show notification
    closeModal();
    showNotification(`Grouk "${name}" created successfully!`);
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('create-modal');
    if (modal && event.target === modal) {
        closeModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
});

// =============================================================================
// Grouk Page Functions
// =============================================================================

let currentGrouk = null;

async function initGroukPage() {
    // Get grouk ID from URL
    const pathParts = window.location.pathname.split('/');
    const groukId = pathParts[pathParts.length - 1] || 1;

    // Load grouk data
    currentGrouk = await loadGroukData(groukId);

    if (!currentGrouk) {
        console.error('Could not load grouk data');
        return;
    }

    // Render components
    if (currentGrouk.messages) {
        renderMessages(currentGrouk.messages);
    }
    if (currentGrouk.membersList) {
        renderMembers(currentGrouk.membersList);
    }
    if (currentGrouk.events) {
        renderEvents(currentGrouk.events);
    }
    if (currentGrouk.rules) {
        renderRules(currentGrouk.rules);
    }

    // Update header
    const titleEl = document.getElementById('grouk-title');
    const membersEl = document.getElementById('grouk-members');

    if (titleEl) {
        titleEl.innerHTML = `${escapeHtml(currentGrouk.name)} <span class="badge">${currentGrouk.isPublic ? 'Public' : 'Private'}</span>`;
    }
    if (membersEl) {
        membersEl.textContent = `${currentGrouk.members} members`;
    }

    // Scroll to bottom of messages
    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function renderMessages(messages) {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    container.innerHTML = messages.map(msg => `
        <div class="message" data-message-id="${msg.id}">
            <div class="user-avatar">${msg.user.avatar}</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-author">${escapeHtml(msg.user.name)}</span>
                    <span class="message-handle">${escapeHtml(msg.user.handle)}</span>
                    <span class="message-time">${msg.timestamp}</span>
                </div>
                <p class="message-text">${escapeHtml(msg.content)}</p>
                <div class="message-actions">
                    <div class="message-action" onclick="toggleMessageLike(event, '${msg.id}')">
                        <svg viewBox="0 0 24 24">
                            <path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>
                        </svg>
                        <span>${msg.likes}</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function renderMembers(members) {
    const container = document.getElementById('members-list');
    if (!container) return;

    container.innerHTML = members.map(member => `
        <div class="member-item">
            <div class="user-avatar">${member.avatar}</div>
            <div class="member-info">
                <div class="member-name">${escapeHtml(member.name)}</div>
                <div class="member-handle">${escapeHtml(member.handle)}</div>
            </div>
            ${member.role !== 'Member' ? `<span class="member-role">${member.role}</span>` : ''}
        </div>
    `).join('');
}

function renderEvents(events) {
    const container = document.getElementById('events-list');
    if (!container) return;

    container.innerHTML = events.map(event => `
        <div class="event-card">
            <div class="event-title">${escapeHtml(event.title)}</div>
            <div class="event-date">${event.date} at ${event.time}</div>
            <div class="event-location">📍 ${escapeHtml(event.location)}</div>
        </div>
    `).join('');
}

function renderRules(rules) {
    const container = document.getElementById('rules-list');
    if (!container) return;

    container.innerHTML = rules.map((rule, index) => `
        <div class="rule-item">
            <div class="rule-number">${index + 1}</div>
            <div class="rule-text">${escapeHtml(rule)}</div>
        </div>
    `).join('');
}

function toggleMessageLike(event, messageId) {
    event.stopPropagation();
    const likeBtn = event.currentTarget;
    likeBtn.classList.toggle('liked');

    const countSpan = likeBtn.querySelector('span');
    let count = parseInt(countSpan.textContent);

    if (likeBtn.classList.contains('liked')) {
        countSpan.textContent = count + 1;
        likeBtn.querySelector('svg').innerHTML = '<path d="M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>';
    } else {
        countSpan.textContent = count - 1;
        likeBtn.querySelector('svg').innerHTML = '<path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>';
    }
}

async function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();

    if (!message) return;

    // Get grouk ID from URL
    const pathParts = window.location.pathname.split('/');
    const groukId = pathParts[pathParts.length - 1] || 1;

    // Send message via API
    const result = await postGroukMessage(groukId, message);

    // Add message to UI
    const container = document.getElementById('chat-messages');
    const newMessage = document.createElement('div');
    newMessage.className = 'message';
    newMessage.innerHTML = `
        <div class="user-avatar">YU</div>
        <div class="message-content">
            <div class="message-header">
                <span class="message-author">Your Name</span>
                <span class="message-handle">@yourhandle</span>
                <span class="message-time">Just now</span>
            </div>
            <p class="message-text">${escapeHtml(message)}</p>
            <div class="message-actions">
                <div class="message-action">
                    <svg viewBox="0 0 24 24">
                        <path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>
                    </svg>
                    <span>0</span>
                </div>
            </div>
        </div>
    `;

    container.appendChild(newMessage);
    container.scrollTop = container.scrollHeight;

    // Clear input
    input.value = '';
}

// Handle Enter key in chat input
document.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' && document.activeElement.id === 'chat-input') {
        event.preventDefault();
        sendMessage();
    }
});

// =============================================================================
// Utility Functions
// =============================================================================

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// =============================================================================
// Grok Chat Functions
// =============================================================================

function openGrokChat() {
    const modal = document.getElementById('grok-modal');
    if (modal) {
        modal.classList.add('active');
        const input = document.getElementById('grok-input');
        if (input) {
            input.focus();
        }
    }
}

function closeGrokChat() {
    const modal = document.getElementById('grok-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

async function sendGrokMessage() {
    const input = document.getElementById('grok-input');
    const messagesContainer = document.getElementById('grok-messages');

    if (!input || !messagesContainer) return;

    const message = input.value.trim();
    if (!message) return;

    // Add user message
    const userMsgDiv = document.createElement('div');
    userMsgDiv.className = 'grok-message grok-user';
    userMsgDiv.innerHTML = `
        <div class="grok-avatar">YU</div>
        <div class="grok-bubble">
            <p>${escapeHtml(message)}</p>
        </div>
    `;
    messagesContainer.appendChild(userMsgDiv);

    // Clear input
    input.value = '';

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Simulate Grok thinking
    const thinkingDiv = document.createElement('div');
    thinkingDiv.className = 'grok-message grok-ai';
    thinkingDiv.innerHTML = `
        <div class="grok-avatar">G</div>
        <div class="grok-bubble">
            <p>Thinking...</p>
        </div>
    `;
    messagesContainer.appendChild(thinkingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Simulate Grok response (in real implementation, call xAI API)
    setTimeout(() => {
        // Remove thinking message
        thinkingDiv.remove();

        // Generate recommendation based on user input
        const recommendations = generateGrokRecommendations(message);

        // Add Grok response
        const grokMsgDiv = document.createElement('div');
        grokMsgDiv.className = 'grok-message grok-ai';
        grokMsgDiv.innerHTML = `
            <div class="grok-avatar">G</div>
            <div class="grok-bubble">
                <p>Based on your interest in "${escapeHtml(message)}", I found some great Grouk communities for you!</p>
                ${recommendations.map(rec => `
                    <div class="grok-recommendation">
                        <div class="grok-recommendation-title">${escapeHtml(rec.name)}</div>
                        <div class="grok-recommendation-desc">${escapeHtml(rec.description)}</div>
                        <button class="grok-recommendation-btn" onclick="joinGroukFromGrok('${escapeHtml(rec.id)}')">Join Grouk</button>
                    </div>
                `).join('')}
                <p style="margin-top: 12px;">Would you like more specific recommendations?</p>
            </div>
        `;
        messagesContainer.appendChild(grokMsgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 1500);
}

function generateGrokRecommendations(userMessage) {
    const message = userMessage.toLowerCase();

    // Simple keyword matching for demo purposes
    const allRecommendations = [
        { id: 'london-tech', name: 'London Tech', description: 'Tech enthusiasts, developers, and startups in London' },
        { id: 'premier-league', name: 'Premier League Fans', description: 'Football discussions, match analysis, and fan banter' },
        { id: 'london-foodies', name: 'London Foodies', description: 'Best restaurants, street food, and culinary gems' },
        { id: 'tfl-updates', name: 'TfL Updates', description: 'Real-time transport updates and commuter tips' },
        { id: 'west-end', name: 'West End Theatre', description: 'Shows, musicals, and theatre reviews' },
        { id: 'ai-enthusiasts', name: 'AI Enthusiasts UK', description: 'AI, machine learning, and tech innovation' },
        { id: 'fintech-london', name: 'Fintech London', description: 'Financial technology and banking innovation' },
        { id: 'london-music', name: 'London Music Scene', description: 'Live gigs, concerts, and music discussions' }
    ];

    let matches = [];

    if (message.includes('tech') || message.includes('coding') || message.includes('developer') || message.includes('programming')) {
        matches.push(allRecommendations[0], allRecommendations[5]);
    }
    if (message.includes('football') || message.includes('sport') || message.includes('soccer')) {
        matches.push(allRecommendations[1]);
    }
    if (message.includes('food') || message.includes('restaurant') || message.includes('eat')) {
        matches.push(allRecommendations[2]);
    }
    if (message.includes('transport') || message.includes('tube') || message.includes('train') || message.includes('commute')) {
        matches.push(allRecommendations[3]);
    }
    if (message.includes('theatre') || message.includes('musical') || message.includes('show') || message.includes('west end')) {
        matches.push(allRecommendations[4]);
    }
    if (message.includes('ai') || message.includes('artificial intelligence') || message.includes('machine learning')) {
        matches.push(allRecommendations[5]);
    }
    if (message.includes('finance') || message.includes('banking') || message.includes('fintech')) {
        matches.push(allRecommendations[6]);
    }
    if (message.includes('music') || message.includes('concert') || message.includes('gig')) {
        matches.push(allRecommendations[7]);
    }

    // If no specific matches, return random recommendations
    if (matches.length === 0) {
        matches = allRecommendations.slice(0, 3);
    }

    // Return max 3 recommendations
    return matches.slice(0, 3);
}

function joinGroukFromGrok(groukId) {
    closeGrokChat();
    showNotification(`Joined ${groukId.replace('-', ' ')} Grouk!`);
}

function showNotification(message) {
    // Check if notification function already exists on the page
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Close Grok modal when clicking outside
document.addEventListener('click', function(event) {
    const grokModal = document.getElementById('grok-modal');
    if (grokModal && event.target === grokModal) {
        closeGrokChat();
    }
});

// =============================================================================
// Invite Functions
// =============================================================================

function removeInvite(button) {
    const invitedUser = button.closest('.invited-user');
    if (invitedUser) {
        invitedUser.remove();
    }
}

function addInvite(username, initials) {
    const invitedUsers = document.getElementById('invited-users');
    if (!invitedUsers) return;

    const inviteDiv = document.createElement('div');
    inviteDiv.className = 'invited-user';
    inviteDiv.innerHTML = `
        <div class="user-avatar" style="width:32px;height:32px;font-size:11px;">${escapeHtml(initials)}</div>
        <span>@${escapeHtml(username)}</span>
        <button class="remove-invite" onclick="removeInvite(this)">x</button>
    `;
    invitedUsers.appendChild(inviteDiv);
}
