function getNotifications() {
    return JSON.parse(localStorage.getItem('pzmc_notifications')) || [];
}

function saveNotifications(notifications) {
    localStorage.setItem('pzmc_notifications', JSON.stringify(notifications));
}

function addNotification(type, data) {
    const notifications = getNotifications();
    notifications.unshift({
        id: Date.now(),
        type: type,
        ...data,
        time: new Date().toLocaleString('fa-IR'),
        read: false
    });
    saveNotifications(notifications);
    updateNotificationBadge();

    if (typeof showToastNotification === 'function') {
        const msg = getNotificationMessage(type, data);
        showToastNotification(msg);
    }
}

function getNotificationMessage(type, data) {
    const fa = PZLang() === 'fa';
    switch (type) {
        case 'comment':
            return fa ? `<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-chat"></use></svg> نظر جدید از ${data.user} در ${data.packName}` : `<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-chat"></use></svg> New comment from ${data.user} on ${data.packName}`;
        case 'signup':
            return fa ? `<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-spark"></use></svg> کاربر جدید: ${data.user} ثبت‌نام کرد!` : `<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-spark"></use></svg> New user: ${data.user} signed up!`;
        case 'login':
            return fa ? `<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-user"></use></svg> ${data.user} وارد سایت شد!` : `<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-user"></use></svg> ${data.user} logged in!`;
        case 'ticket':
            return fa ? `<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-buoy"></use></svg> تیکت پشتیبانی جدید از ${data.user}: ${data.subject || ''}` : `<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-buoy"></use></svg> New support ticket from ${data.user}: ${data.subject || ''}`;
        default:
            return fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-bell"></use></svg> نوتیفیکیشن جدید' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-bell"></use></svg> New notification';
    }
}

function updateNotificationBadge() {
    const notifications = getNotifications();
    const unread = notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        badge.textContent = unread > 0 ? unread : '';
        badge.style.display = unread > 0 ? 'flex' : 'none';
    }
}

function markAllAsRead() {
    const notifications = getNotifications();
    notifications.forEach(n => n.read = true);
    saveNotifications(notifications);
    updateNotificationBadge();
}

function toggleNotificationPanel() {
    const panel = document.getElementById('notificationPanel');
    if (panel) {
        panel.classList.toggle('open');
        if (panel.classList.contains('open')) {
            renderNotifications();
        }
    }
}

function renderNotifications() {
    const list = document.getElementById('notificationList');
    if (!list) return;

    const fa = PZLang() === 'fa';
    const notifications = getNotifications();
    if (notifications.length === 0) {
        list.innerHTML = fa ? '<div class="empty-notifications"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-folder"></use></svg> هیچ نوتیفیکیشنی وجود ندارد</div>' : '<div class="empty-notifications"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-folder"></use></svg> No notifications yet</div>';
        return;
    }

    let html = '';
    notifications.slice(0, 20).forEach(n => {
        const icon = n.type === 'comment' ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-chat"></use></svg>' : n.type === 'signup' ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-spark"></use></svg>' : n.type === 'ticket' ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-buoy"></use></svg>' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-user"></use></svg>';
        html += `
            <div class="notification-item ${n.read ? 'read' : 'unread'}" data-id="${n.id}">
                <div class="notif-icon">${icon}</div>
                <div class="notif-content">
                    <div class="notif-text">${getNotificationMessage(n.type, n)}</div>
                    <div class="notif-time">${n.time}</div>
                </div>
                ${!n.read ? '<span class="notif-dot"></span>' : ''}
            </div>
        `;
    });
    list.innerHTML = html;

    list.querySelectorAll('.notification-item').forEach(item => {
        item.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            markNotificationAsRead(id);
        });
    });
}

function markNotificationAsRead(id) {
    const notifications = getNotifications();
    const found = notifications.find(n => n.id === id);
    if (found) {
        found.read = true;
        saveNotifications(notifications);
        updateNotificationBadge();
        renderNotifications();
    }
}

function clearAllNotifications() {
    const fa = PZLang() === 'fa';
    if (confirm(fa ? 'آیا مطمئن هستید که میخواهید همه نوتیفیکیشنها را پاک کنید؟' : 'Are you sure you want to clear all notifications?')) {
        localStorage.removeItem('pzmc_notifications');
        updateNotificationBadge();
        if (document.getElementById('notificationList')) {
            renderNotifications();
        }
    }
}

function PZLang() {
    return (document.documentElement.lang || 'fa').toLowerCase().startsWith('en') ? 'en' : 'fa';
}

function pzToast(msg) {
    const old = document.querySelector('.pz-toast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.className = 'pz-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function() {
        t.style.opacity = '0';
        t.style.transition = 'opacity 0.4s ease';
        setTimeout(function() { t.remove(); }, 400);
    }, 2800);
}

function showToast(msg) { pzToast(msg); }

function PZUser() {
    try { return JSON.parse(localStorage.getItem('pzmc_current_user')); } catch (e) { return null; }
}

function logoutUser() {
    const fa = PZLang() === 'fa';
    if (confirm(fa ? 'آیا مطمئن هستید که میخواهید خارج شوید؟' : 'Are you sure you want to log out?')) {
        localStorage.removeItem('pzmc_current_user');
        pzToast(fa ? 'شما با موفقیت خارج شدید' : 'You have been logged out');
        setTimeout(function() { window.location.reload(); }, 500);
    }
}

/* PackZone MC community links */
function PZLinks() {
    return {
        rubika: 'https://rubika.ir/PackZoneMC',
        aparat: 'https://www.aparat.com/PackZoneMC',
        bot: 'https://rubika.ir/amirPZMC_Bot',
        report: 'https://rubika.ir/Amirmohammadpanahi14'
    };
}

const PZ_ICONS = {
    home: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    pack: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2 21 7v10l-9 5-9-5V7l9-5z"/><path d="M12 22V12M3.3 7.2 12 12l8.7-4.8"/></svg>',
    tool: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    support: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 1 18 0v4a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3M3 12v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3"/></svg>'
};

function PZNavConfig() {
    const fa = PZLang() === 'fa';
    return {
        home: { label: fa ? 'خانه' : 'Home', href: 'index.html', icon: PZ_ICONS.home },
        packs: {
            label: fa ? 'پکها' : 'Packs',
            icon: PZ_ICONS.pack,
            mega: true,
            megaFoot: fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-spark"></use></svg> همهی پکها با لینک مستقیم و رایگان' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-spark"></use></svg> Every pack, direct and free',
            items: [
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-box"></use></svg>', label: fa ? 'پک‌های من' : 'My Packs', desc: fa ? 'پک‌های اختصاصی خود PackZone' : 'Original PackZone builds', href: 'my-packs.html', key: 'my-packs' },
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-pad"></use></svg>', label: fa ? 'کالکشن میستی' : 'MysMce Collection', desc: fa ? 'پک‌های معروف پورت‌شده برای بدراک' : 'Famous packs ported to Bedrock', href: 'mysmce.html', key: 'mysmce' },
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-fire"></use></svg>', label: fa ? 'کالکشن دیویر' : 'Dewier Collection', desc: fa ? 'پک‌های حرفه‌ای dewier برای بدراک' : 'Pro dewier packs for Bedrock', href: 'dewier.html', key: 'dewier' },
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-cube"></use></svg>', label: fa ? 'پک‌های بدراک' : 'MCBE Packs', desc: fa ? 'دانلود پک‌های بدراک' : 'Bedrock resource pack library', href: 'bedrock.html', key: 'bedrock' },
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-java"></use></svg>', label: fa ? 'پک‌های جاوا' : 'Java Packs', desc: fa ? 'مرور و دانلود پک‌های جاوا' : 'Browse & download Java packs', href: 'java.html', key: 'java' }
            ]
        },
        tools: {
            label: fa ? 'ابزارها' : 'Tools',
            icon: PZ_ICONS.tool,
            mega: true,
            megaFoot: fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-wrench"></use></svg> همهی ابزارها آنلاین و بدون نصب' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-wrench"></use></svg> All tools online — no install',
            items: [
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-refresh"></use></svg>', label: fa ? 'کانورتر پک' : 'Pack Converter', desc: fa ? 'تبدیل پک جاوا به بدراک' : 'Java → Bedrock in clicks', href: fa ? 'fa_converter.html' : 'en_converter.html', key: 'converter' },
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-file"></use></svg>', label: fa ? 'مانیفست بیلدر' : 'Manifest Builder', desc: fa ? 'ساخت manifest.json بدون کد' : 'Build manifest.json visually', href: 'manifest.html', key: 'manifest' },
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-puzzle"></use></svg>', label: fa ? 'mcmeta بیلدر' : 'mcmeta Builder', desc: fa ? 'ساخت pack.mcmeta مخصوص جاوا' : 'Craft pack.mcmeta for Java', href: 'mcmeta.html', key: 'mcmeta' },
                { ico: '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-sky"></use></svg>', label: fa ? 'کانورتر اسکای' : 'Sky Converter', desc: fa ? 'تبدیل اسکای جاوا به بدراک' : 'Java skies → Bedrock cubemap', href: 'sky-converter.html', key: 'sky-converter' }
            ]
        },
        about: { label: fa ? 'درباره ما' : 'About Us', href: 'about.html', icon: PZ_ICONS.info },
        support: { label: fa ? 'ساپورت' : 'Support', href: 'support.html', icon: PZ_ICONS.support },
        rules: { label: fa ? 'قوانین' : 'Rules', href: 'rules.html' },
        signup: { label: fa ? 'ثبت‌نام' : 'Sign up', href: 'signup.html' },
        login: { label: fa ? 'ورود' : 'Login', href: 'login.html' },
        dashboard: { label: fa ? 'داشبورد' : 'Dashboard', href: 'dashboard.html' },
        profile: { label: fa ? 'پروفایل' : 'Profile', href: 'profile.html' },
        logout: { label: fa ? 'خروج' : 'Logout' },
        lang: fa ? 'فارسی' : 'English',
        other: fa ? { flag: '<span class="flag pz-flag-us"></span>', name: 'English', code: 'EN', href: '../en/' } : { flag: '<span class="flag pz-flag-ir"></span>', name: 'فارسی', code: 'FA', href: '../fa/' },
        self: fa ? { flag: '<span class="flag pz-flag-ir"></span>', name: 'فارسی', code: 'FA' } : { flag: '<span class="flag pz-flag-us"></span>', name: 'English', code: 'EN' },
        authTitle: fa ? 'حساب کاربری' : 'Account',
        accountM: fa ? 'منوی حساب' : 'Account menu'
    };
}

function PZCurrentPage() {
    const p = location.pathname.split('/').pop().replace('.html', '') || 'index';
    if (p.indexOf('_converter') > -1) return 'converter';
    return p;
}

function PZOtherLangPath() {
    const cfg = PZNavConfig();
    const page = location.pathname.split('/').pop() || 'index.html';
    return cfg.other.href + page;
}

function renderPZNav() {
    const mount = document.getElementById('pzNavbar');
    if (!mount) return;
    const c = PZNavConfig();
    const cur = PZCurrentPage();
    const user = PZUser();
    const fa = PZLang() === 'fa';
    const page = location.pathname.split('/').pop() || 'index.html';
    const L = PZLinks();

    function megaItem(it) {
        const active = it.key === cur;
        return '<li><a href="' + it.href + '" class="' + (active ? 'is-active' : '') + '">' +
            '<span class="pz-dd-ico">' + it.ico + '</span>' +
            '<span class="pz-dd-tx"><span class="pz-dd-tt">' + it.label + '</span><span class="pz-dd-td">' + it.desc + '</span></span>' +
            '</a></li>';
    }

    const packsMenu = c.packs.items.map(megaItem).join('') +
        '<li class="pz-mega-foot"><span>' + c.packs.megaFoot + '</span><a href="my-packs.html">' + (fa ? 'مشاهده همه' : 'See all') + '</a></li>';
    const toolsMenu = c.tools.items.map(megaItem).join('') +
        '<li class="pz-mega-foot"><span>' + c.tools.megaFoot + '</span><a href="' + (fa ? 'fa_converter.html' : 'en_converter.html') + '">' + (fa ? 'شروع تبدیل' : 'Start converting') + '</a></li>';

    function plainLink(cfg, activeKey) {
        const active = activeKey === cur;
        return '<li><a href="' + cfg.href + '" class="pz-nav-link ' + (active ? 'is-active' : '') + '">' + cfg.label + '</a></li>';
    }

    const links =
        '<li><a href="' + c.home.href + '" class="pz-nav-link ' + (cur === 'index' ? 'is-active' : '') + '">' + c.home.label + '</a></li>' +
        '<li class="pz-dd"><button type="button" class="pz-nav-link" data-dd>' + c.packs.label + '<span class="pz-caret"></span></button><ul class="pz-dd-menu pz-mega">' + packsMenu + '</ul></li>' +
        '<li class="pz-dd"><button type="button" class="pz-nav-link" data-dd>' + c.tools.label + '<span class="pz-caret"></span></button><ul class="pz-dd-menu pz-mega">' + toolsMenu + '</ul></li>' +
        plainLink(c.about, 'about') +
        plainLink(c.support, 'support');

    const side = user
        ? '<a href="' + c.profile.href + '"><img class="pz-avatar" alt="" src="' + (localStorage.getItem('pzmc_avatar_' + user.email) || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name || 'User') + '&background=0ea5e9&color=fff&size=40&bold=true') + '"></a>' +
          '<a class="pz-username" href="' + c.profile.href + '">' + (user.name || 'User') + '</a>' +
          '<a class="pz-btn pz-btn-green" href="' + c.dashboard.href + '">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-grid"></use></svg> داشبورد' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-grid"></use></svg> Dashboard') + '</a>' +
          '<button type="button" class="pz-btn pz-btn-logout" onclick="logoutUser()">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-exit"></use></svg> خروج' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-exit"></use></svg> Logout') + '</button>'
        : '<a class="pz-btn pz-btn-ghost" href="' + c.login.href + '">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-lock"></use></svg> ورود' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-lock"></use></svg> Login') + '</a>' +
          '<a class="pz-btn pz-btn-primary" href="' + c.signup.href + '">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-edit"></use></svg> ثبت‌نام' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-edit"></use></svg> Sign up') + '</a>';

    const langBtn =
        '<div class="pz-lang pz-dd"><button type="button" class="pz-lang-btn" data-dd><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-globe"></use></svg> ' + c.lang + '<span class="pz-caret" style="width:7px;height:7px;"></span></button>' +
        '<div class="pz-lang-menu">' +
        '<a class="pz-lang-item is-active" href="' + page + '"><span>' + c.self.flag + '</span><span>' + c.self.name + '</span><span class="pz-lc">' + c.self.code + '</span></a>' +
        '<a class="pz-lang-item" href="' + PZOtherLangPath() + '"><span>' + c.other.flag + '</span><span>' + c.other.name + '</span><span class="pz-lc">' + c.other.code + '</span></a>' +
        '</div></div>';

    const mPacks = c.packs.items.map(function(it) {
        return '<a href="' + it.href + '" class="' + (it.key === cur ? 'is-active' : '') + '"><span class="pz-dd-ico">' + it.ico + '</span><span>' + it.label + '</span></a>';
    }).join('');
    const mTools = c.tools.items.map(function(it) {
        return '<a href="' + it.href + '" class="' + (it.key === cur ? 'is-active' : '') + '"><span class="pz-dd-ico">' + it.ico + '</span><span>' + it.label + '</span></a>';
    }).join('');

    const mActions = user
        ? '<a class="pz-btn pz-btn-green" href="' + c.dashboard.href + '">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-grid"></use></svg> داشبورد' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-grid"></use></svg> Dashboard') + '</a>' +
          '<a class="pz-btn pz-btn-ghost" href="' + c.profile.href + '">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-user"></use></svg> پروفایل' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-user"></use></svg> Profile') + '</a>' +
          '<button type="button" class="pz-btn pz-btn-logout" onclick="logoutUser()">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-exit"></use></svg> خروج' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-exit"></use></svg> Logout') + '</button>'
        : '<a class="pz-btn pz-btn-primary" href="' + c.signup.href + '">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-edit"></use></svg> ثبت‌نام' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-edit"></use></svg> Sign up') + '</a>' +
          '<a class="pz-btn pz-btn-ghost" href="' + c.login.href + '">' + (fa ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-lock"></use></svg> ورود' : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-lock"></use></svg> Login') + '</a>';

    const mSocial =
        '<div class="pz-m-social">' +
        '<a href="' + L.rubika + '" target="_blank" rel="noopener"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-send"></use></svg> ' + (fa ? 'روبیکا' : 'Rubika') + '</a>' +
        '<a href="' + L.aparat + '" target="_blank" rel="noopener"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-aparat"></use></svg> ' + (fa ? 'آپارات' : 'Aparat') + '</a>' +
        '<a href="' + L.bot + '" target="_blank" rel="noopener"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-bot"></use></svg> ' + (fa ? 'ربات' : 'Bot') + '</a>' +
        '<a href="' + L.report + '" target="_blank" rel="noopener"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-flag"></use></svg> ' + (fa ? 'گزارش' : 'Report') + '</a>' +
        '</div>' +
        '<div class="pz-m-note">© PackZone MC <svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-heart-f"></use></svg></div>';

    mount.innerHTML =
        '<nav class="pz-nav" aria-label="main">' +
        '<a class="pz-nav-logo" href="index.html"><span class="pz-logo-mark"><img src="/images/logo.png" alt="PackZone MC" onerror="this.style.display=\'none\'"></span><b>PACKZONE MC</b></a>' +
        '<ul class="pz-nav-links">' + links + '</ul>' +
        '<div class="pz-nav-side">' + side + langBtn +
        '<button type="button" class="pz-burger" id="pzBurger" aria-label="' + c.accountM + '"><span></span><span></span><span></span></button>' +
        '</div></nav>' +
        '<div class="pz-mobile-wrap" id="pzMobileWrap">' +
        '<div class="pz-mobile-back" id="pzMobileBack"></div>' +
        '<aside class="pz-mobile" id="pzMobile">' +
        '<div class="pz-mobile-head"><b>PACKZONE MC</b><button type="button" class="pz-mobile-close" id="pzMobileClose"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-x"></use></svg></button></div>' +
        '<div class="pz-m-group"><a class="pz-m-toggle" href="' + c.home.href + '"><span class="pz-m-main"><span class="pz-m-ico">' + c.home.icon + '</span>' + c.home.label + '</span></a></div>' +
        '<div class="pz-m-group" data-mgroup><button type="button" class="pz-m-toggle" data-macc><span class="pz-m-main"><span class="pz-m-ico">' + c.packs.icon + '</span>' + c.packs.label + '</span><span class="pz-m-arrow"></span></button><div class="pz-m-sub">' + mPacks + '</div></div>' +
        '<div class="pz-m-group" data-mgroup><button type="button" class="pz-m-toggle" data-macc><span class="pz-m-main"><span class="pz-m-ico">' + c.tools.icon + '</span>' + c.tools.label + '</span><span class="pz-m-arrow"></span></button><div class="pz-m-sub">' + mTools + '</div></div>' +
        '<div class="pz-m-group"><a class="pz-m-toggle" href="' + c.about.href + '"><span class="pz-m-main"><span class="pz-m-ico"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-info"></use></svg></span>' + c.about.label + '</span></a></div>' +
        '<div class="pz-m-group"><a class="pz-m-toggle" href="' + c.support.href + '"><span class="pz-m-main"><span class="pz-m-ico"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-buoy"></use></svg></span>' + c.support.label + '</span></a></div>' +
        '<div class="pz-m-group"><a class="pz-m-toggle" href="' + c.rules.href + '"><span class="pz-m-main"><span class="pz-m-ico"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-scale"></use></svg></span>' + c.rules.label + '</span></a></div>' +
        '<div class="pz-m-actions">' + mActions + '</div>' +
        '<div class="pz-lang-row"><a class="is-active" href="' + page + '">' + c.self.flag + ' ' + c.self.name + '</a><a href="' + PZOtherLangPath() + '">' + c.other.flag + ' ' + c.other.name + '</a></div>' +
        mSocial +
        '</aside></div>';

    const burger = document.getElementById('pzBurger');
    const wrap = document.getElementById('pzMobileWrap');
    const back = document.getElementById('pzMobileBack');
    const closeBtn = document.getElementById('pzMobileClose');

    function closeMobile() {
        wrap.classList.remove('pz-open');
        burger.classList.remove('pz-x');
        document.body.classList.remove('pz-locked');
    }

    burger.addEventListener('click', function() {
        const open = wrap.classList.toggle('pz-open');
        burger.classList.toggle('pz-x', open);
        document.body.classList.toggle('pz-locked', open);
        wrap.querySelectorAll('[data-mgroup]').forEach(function(g) { g.classList.remove('pz-dd-open'); });
    });
    back.addEventListener('click', closeMobile);
    closeBtn.addEventListener('click', closeMobile);

    wrap.querySelectorAll('[data-macc]').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const g = btn.closest('[data-mgroup]');
            const wasOpen = g.classList.contains('pz-dd-open');
            wrap.querySelectorAll('[data-mgroup]').forEach(function(o) { o.classList.remove('pz-dd-open'); });
            g.classList.toggle('pz-dd-open', !wasOpen);
        });
    });

    wrap.querySelectorAll('.pz-m-sub a, .pz-m-actions a, .pz-m-toggle[href], .pz-m-social a').forEach(function(a) {
        a.addEventListener('click', closeMobile);
    });

    mount.querySelectorAll('[data-dd]').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const li = btn.closest('.pz-dd');
            const wasOpen = li.classList.contains('pz-dd-open');
            document.querySelectorAll('.pz-dd-open').forEach(function(o) { o.classList.remove('pz-dd-open'); });
            li.classList.toggle('pz-dd-open', !wasOpen);
        });
    });

    document.addEventListener('click', function(e) {
        if (!e.target.closest('.pz-dd')) {
            document.querySelectorAll('.pz-dd-open').forEach(function(o) { o.classList.remove('pz-dd-open'); });
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeMobile();
            document.querySelectorAll('.pz-dd-open').forEach(function(o) { o.classList.remove('pz-dd-open'); });
        }
    });
}

/* SITE-WIDE MEGA FOOTER (v4) */
function renderPZFooter() {
    if (document.querySelector('.pz-footer')) return;
    const fa = PZLang() === 'fa';
    const c = PZNavConfig();
    const L = PZLinks();

    const socIcon = {
        rubika: '<svg viewBox="0 0 24 24" fill="none"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" stroke-width="1.7"/><path d="M9 17V7h4.2a2.9 2.9 0 0 1 0 5.8H9m4.6 0L16.5 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        aparat: '<svg viewBox="0 0 24 24" fill="none"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" stroke-width="1.7"/><path d="M10 8.6v6.8l5.6-3.4L10 8.6z" fill="currentColor"/></svg>',
        bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="4"/><path d="M12 8V4M8 4h8"/><circle cx="9" cy="13.5" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="13.5" r="1" fill="currentColor" stroke="none"/></svg>',
        report: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h13l-2.5 4L18 12H5"/></svg>'
    };

    const li = function(href, label, opts) {
        opts = opts || {};
        return '<li><a href="' + href + '"' + (opts.ext ? ' target="_blank" rel="noopener"' : '') + (opts.cls ? ' class="' + opts.cls + '"' : '') + '>' +
            '<span class="pz-f-arrow"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-arrow"></use></svg></span><span>' + label + '</span>' + (opts.badge ? '<span class="pz-f-badge">' + opts.badge + '</span>' : '') + '</a></li>';
    };

    const year = new Date().getFullYear();
    const foot = document.createElement('footer');
    foot.className = 'pz-footer';
    foot.innerHTML =
        '<div class="pz-footer-inner">' +
        '<div class="pz-f-brand">' +
        '<a class="pz-f-logo" href="index.html"><img src="/images/logo.png" alt="PackZone MC" onerror="this.style.display=\'none\'"><b>PACKZONE MC</b></a>' +
        '<p class="pz-f-about">' + (fa
            ? 'مرجع فارسی و بین‌المللی پک‌های ماینکرفت؛ ابزارهای آنلاین تبدیل و ساخت، کالکشنهای حرفه‌ای بدراک و جاوا — همه رایگان، همه با لینک مستقیم.'
            : 'The international home for Minecraft packs: online conversion & building tools, pro Bedrock & Java collections — all free, all direct links.') + '</p>' +
        '<div class="pz-f-social">' +
        '<a class="pz-f-soc" href="' + L.rubika + '" target="_blank" rel="noopener">' + socIcon.rubika + '<span>' + (fa ? 'روبیکا' : 'Rubika') + '</span></a>' +
        '<a class="pz-f-soc pz-f-soc--aparat" href="' + L.aparat + '" target="_blank" rel="noopener">' + socIcon.aparat + '<span>' + (fa ? 'آپارات' : 'Aparat') + '</span></a>' +
        '<a class="pz-f-soc pz-f-soc--bot" href="' + L.bot + '" target="_blank" rel="noopener">' + socIcon.bot + '<span>' + (fa ? 'ربات روبیکا' : 'Rubika Bot') + '</span></a>' +
        '<a class="pz-f-soc pz-f-soc--report" href="' + L.report + '" target="_blank" rel="noopener">' + socIcon.report + '<span>' + (fa ? 'گزارش مشکل' : 'Report') + '</span></a>' +
        '</div>' +
        '</div>' +
        '<div class="pz-f-col"><h4><span class="pz-f-hico"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-globe"></use></svg></span>' + (fa ? 'دسترسی سریع' : 'Quick Links') + '</h4><ul class="pz-f-links">' +
        li(c.home.href, fa ? 'خانه' : 'Home') +
        li(c.about.href, fa ? 'درباره ما' : 'About Us') +
        li(c.support.href, fa ? 'ساپورت و پشتیبانی' : 'Support Center') +
        li(c.rules.href, fa ? 'قوانین سایت' : 'Site Rules') +
        li(c.signup.href, fa ? 'ثبت‌نام' : 'Sign up', { badge: fa ? 'رایگان' : 'Free' }) +
        li(c.login.href, fa ? 'ورود' : 'Login') +
        '</ul></div>' +
        '<div class="pz-f-col"><h4><span class="pz-f-hico"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-box"></use></svg></span>' + (fa ? 'پکها' : 'Packs') + '</h4><ul class="pz-f-links">' +
        c.packs.items.map(function(it) { return li(it.href, it.label); }).join('') +
        '</ul></div>' +
        '<div class="pz-f-col"><h4><span class="pz-f-hico"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-wrench"></use></svg></span>' + (fa ? 'ابزارها' : 'Tools') + '</h4><ul class="pz-f-links">' +
        c.tools.items.map(function(it) { return li(it.href, it.label); }).join('') +
        li(c.support.href, fa ? 'ثبت تیکت پشتیبانی' : 'Open a support ticket', { cls: 'pz-f-cta', badge: fa ? '۲۴/۷' : '24/7' }) +
        '</ul>' +
        '<p class="pz-f-note">' + (fa
            ? '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-chat"></use></svg> نظرات و پیشنهادهای شما مستقیماً برای تیم ما ارسال می‌شود و روزانه بررسی میشوند.'
            : '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-chat"></use></svg> Your feedback goes straight to our team and is reviewed every day.') + '</p>' +
        '</div>' +
        '</div>' +
        '<div class="pz-f-bottom">' +
        '<div class="pz-f-copy">' + (fa
            ? '© ' + year + ' <b>PackZone MC</b> <svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-heart-f"></use></svg> — تمامی حقوق محفوظ است — ساخته‌شده با عشق توسط <b>AmirPZ</b>'
            : '© ' + year + ' <b>PackZone MC</b> <svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-heart-f"></use></svg> — All rights reserved — crafted with love by <b>AmirPZ</b>') + '</div>' +
        '<div class="pz-f-mini">' +
        '<a href="' + L.rubika + '" target="_blank" rel="noopener" title="Rubika"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-send"></use></svg></a>' +
        '<a href="' + L.aparat + '" target="_blank" rel="noopener" title="Aparat"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-aparat"></use></svg></a>' +
        '<a href="' + L.bot + '" target="_blank" rel="noopener" title="Rubika Bot"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-bot"></use></svg></a>' +
        '<a href="' + L.report + '" target="_blank" rel="noopener" title="Report"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-flag"></use></svg></a>' +
        '<a href="' + c.rules.href + '" title="' + (fa ? 'قوانین' : 'Rules') + '"><svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-scale"></use></svg></a>' +
        '</div>' +
        '</div>' +
        '<div class="pz-f-mojang">' +
        (fa
            ? 'PackZone MC هیچ وابستگی رسمی به Mojang Studios یا Microsoft ندارد؛ Minecraft علامت تجاری Mojang Studios است.'
            : 'PackZone MC is not affiliated with Mojang Studios or Microsoft; Minecraft is a trademark of Mojang Studios.') +
        '</div>';

    const mount = document.getElementById('pzFooter');
    if (mount) {
        mount.appendChild(foot);
    } else {
        document.body.appendChild(foot);
    }
    try {
        var cs = getComputedStyle(document.body);
        if (String(cs.display).indexOf('flex') !== -1) foot.classList.add('pz-f-on-flex');
    } catch (e) { }
    document.body.classList.add('pz-has-footer');
}

/* GLOBAL BACK TO TOP */
function renderPZGoTop() {
    if (document.querySelector('.pz-gotop') || document.querySelector('.pzx-top')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pz-gotop';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<svg class="pzico" aria-hidden="true"><use href="/pzmc-icons.svg#pz-chev-u"></use></svg>';
    btn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(btn);
    window.addEventListener('scroll', function() {
        btn.classList.toggle('show', window.scrollY > 480);
    }, { passive: true });
}

function hidePZLoader() {
    const l = document.getElementById('pzLoader');
    if (l && !l.classList.contains('is-hidden')) {
        l.classList.add('is-hidden');
        setTimeout(function() { l.remove(); }, 600);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderPZNav();
    renderPZFooter();
    renderPZGoTop();
    updateNotificationBadge();
    window.addEventListener('load', function() { setTimeout(hidePZLoader, 200); });
    setTimeout(hidePZLoader, 1400);

    var bar = document.getElementById('pzProgress');
    if (bar) {
        window.addEventListener('scroll', function() {
            var p = document.documentElement;
            var s = p.scrollTop / (p.scrollHeight - p.clientHeight) * 100;
            bar.style.width = s + '%';
        }, { passive: true });
    }

    document.addEventListener('visibilitychange', function() {
        document.body.classList.toggle('pz-paused', document.hidden);
    });
});

(function () {
    'use strict';
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    var sel = '.pzx-card, .card, .pzx-stat, .pd-cell, .section-head, .sec-title';
    var els = Array.prototype.slice.call(document.querySelectorAll(sel));
    if (!els.length) return;
    els.forEach(function (el) { el.classList.add('pz9-rv'); });
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (en.isIntersecting) {
                en.target.classList.add('pz9-in');
                io.unobserve(en.target);
            }
        });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.03 });
    els.forEach(function (el) { io.observe(el); });
})();
