window.serverDashboard = {
    init() {
        if (window.xuanRealmDesktop?.isDesktop) {
            document.documentElement.classList.add("xuanrealm-desktop");
            document.querySelectorAll(".desktop-download-button").forEach((button) => button.remove());
            this.initDesktopShell();
        }

        const grid = document.getElementById("serverGrid");
        if (!grid) return;

        const englishTranslations = {
            "服务器总览": "Server Overview",
            "下载玄域": "Download XuanRealm",
            "设置": "Settings",
            "桌面设置": "Desktop Settings",
            "开机自动启动 XuanRealm": "Start XuanRealm at login",
            "仅在 Windows 登录后启动": "Starts automatically after you sign in to Windows",
            "自定义背景照片": "Custom background photo",
            "支持 JPG、JPEG 或 PNG": "JPG, JPEG or PNG are supported",
            "选择照片": "Choose photo",
            "恢复默认": "Reset to default",
            "首页": "XuanRealm Home",
            "XuanRealm 首页": "XuanRealm Home",
            "主导航": "Main navigation",
            "社区": "Community",
            "社区功能正在开发中": "Community features are under development",
            "敬请期待": "Stay tuned",
            "我的收藏": "My Favorites",
            "社区列表": "Communities",
            "社区筛选": "Community filter",
            "游戏": "Game",
            "选择游戏": "Choose game",
            "全部社区": "All Communities",
            "加载中": "Loading",
            "监控服务正常": "Monitoring Service Working",
            "点击登录": "Sign in",
            "玄域 · 实时监控": "XuanRealm · Live Monitoring",
            "通知": "Notifications",
            "暂无新通知": "No new notifications",
            "帮助": "Help",
            "服务器": "Servers",
            "正在连接社区服务器": "Connecting to community servers",
            "正在连接 CSS 社区服务器": "Connecting to CSS community servers",
            "CSS 服务器数据更新失败": "Failed to update CSS server data",
            "CSS 社区服务器实时更新于 {time}": "CSS servers updated at {time}",
            "游戏偏好保存失败，请检查浏览器存储设置。": "Could not save the game preference. Check your browser storage settings.",
            "搜索地图...": "Search maps...",
            "搜索服务器或地图": "Search servers or maps",
            "玩家人数": "Players",
            "僵尸逃跑": "Zombie Escape",
            "寻找你最喜欢的僵尸逃跑服务器。所有社区，一目了然。": "Find your favorite Zombie Escape servers across all communities.",
            "显示": "Showing",
            "/": "/",
            "台服务器": "servers",
            "没有找到服务器": "No servers found",
            "暂无匹配的服务器": "No matching servers",
            "试试其他关键词或切换社区筛选。": "Try another search or choose a different community.",
            "我的收藏地图": "My Favorite Maps",
            "收藏的地图将会显示在此处。": "Your favorite maps will appear here.",
            "还没有收藏地图": "No favorite maps yet",
            "在服务器卡片右上角点击爱心，即可收藏地图。": "Click the heart on a server card to add a map to your favorites.",
            "为玩家而造": "Built for players",
            "关闭登录窗口": "Close sign-in dialog",
            "登录 XuanRealm": "Sign in to XuanRealm",
            "选择一个账户，授权将在新网页中安全完成。": "Choose an account. Authorization will be completed securely in a new tab.",
            "使用 Steam 登录": "Continue with Steam",
            "通过 Steam 安全验证": "Secure sign-in with Steam",
            "授权完成后，将会返回此网页。": "You will return to this page after authorization.",
            "已登录": "Signed in",
            "当前账户": "Current account",
            "退出登录": "Sign out",
            "在线": "Online",
            "离线": "Offline",
            "维护中": "Maintenance",
            "连接": "Connect",
            "复制服务器 IP": "Copy server IP",
            "账户": "Account",
            "玩家一号": "Player",
            "取消收藏地图 {mapName}": "Remove {mapName} from favorites",
            "收藏地图 {mapName}": "Add {mapName} to favorites",
            "从我的收藏中移除": "Remove from favorites",
            "添加到我的收藏": "Add to favorites",
            "暂时无法读取账户状态，请稍后重试。": "Unable to load account status. Please try again later.",
            "暂时无法连接 EXG 服务器状态接口。": "Unable to connect to the EXG server status service.",
            "EXG 服务器状态接口返回了无法识别的数据。": "The EXG server status service returned an unrecognized response.",
            "暂时无法连接 UB 服务器状态接口。": "Unable to connect to the UB server status service.",
            "UB 服务器状态接口暂时没有返回数据。": "The UB server status service did not return data.",
            "UB 服务器状态接口返回了无法识别的数据。": "The UB server status service returned an unrecognized response.",
            "暂时无法连接 ZED 服务器状态接口。": "Unable to connect to the ZED server status service.",
            "ZED 服务器状态接口返回了无法识别的数据。": "The ZED server status service returned an unrecognized response.",
            "登录流程已在另一个标签页中进行。": "A sign-in is already in progress in another tab.",
            "新标签页未能打开，请允许浏览器弹出窗口后重试。": "The new tab could not be opened. Allow pop-ups and try again.",
            "请在新标签页完成登录，成功后此页面会自动更新。": "Complete sign-in in the new tab. This page will update automatically.",
            "等待登录超时，请重试。": "Sign-in timed out. Please try again.",
            "已通过 {provider} 登录。": "Signed in with {provider}.",
            "无法确认登录状态，请重新打开登录窗口。": "Could not verify sign-in. Please reopen the sign-in window.",
            "读取收藏失败，请检查浏览器存储设置。": "Could not load favorites. Check your browser storage settings.",
            "请先登录后再保存收藏。": "Please sign in to save favorites.",
            "收藏保存失败，请检查浏览器存储设置。": "Could not save favorites. Check your browser storage settings.",
            "暂时无法确认登录状态，请稍后重试。": "Unable to verify sign-in. Please try again later.",
            "收藏地图前请先登录您的账号。": "Please sign in before saving favorite maps.",
            "无法收藏：未能读取地图名称。": "Could not add favorite: map name is unavailable.",
            "已从我的收藏中移除地图。": "Map removed from favorites.",
            "地图已添加到我的收藏。": "Map added to favorites.",
            "当前筛选：{community}。展开社区选项": "Current filter: {community}. Expand community options",
            "当前筛选：{community}。{action}社区选项": "Current filter: {community}. {action} community options",
            "收起": "Collapse",
            "展开": "Expand",
            "{community} 实时数据暂不可用": "{community} live data is unavailable",
            "请稍后重试，或检查网络连接。": "Please try again later or check your connection.",
            "社区服务器数据更新失败": "Failed to update community server data",
            "社区服务器实时更新于 {time}": "Community servers updated at {time}",
            "已复制服务器指令：{command}": "Copied server command: {command}",
            "复制失败，请手动复制服务器地址。": "Copy failed. Please copy the server address manually.",
            "请在新标签页完成登录，成功后此页面会自动更新": "Complete sign-in in the new tab. This page will update automatically.",
            "已退出登录。": "Signed out.",
            "退出登录失败，请稍后重试。": "Sign-out failed. Please try again later.",
            "语言偏好保存失败，请检查浏览器存储设置。": "Could not save language preference. Check your browser storage settings.",
            "切换到英文": "Switch to English",
            "切换到中文": "Switch to Chinese",
            "关闭服务器列表": "Close server list",
            "关闭服务器详情": "Close server details",
            "正在游玩的服务器": "Servers currently playing",
            "查看服务器": "View servers",
            "台服务器正在游玩": "servers currently playing",
            "当前没有在线服务器在游玩这张地图。": "No online servers are currently playing this map.",
            "{count} 台服务器": "{count} servers"
        };
        const chineseTranslations = new Map(
            Object.entries(englishTranslations).map(([chinese, english]) => [english, chinese]));
        const languageToggle = document.getElementById("languageToggle");
        const gameSelector = document.getElementById("gameSelector");
        const gameBreadcrumb = document.getElementById("gameBreadcrumb");
        const gameEyebrow = document.getElementById("gameEyebrow");
        const gameDescription = document.getElementById("gameDescription");
        const gameFooterLabel = document.getElementById("gameFooterLabel");
        const notificationButton = document.getElementById("notificationButton");
        const notificationPopover = document.getElementById("notificationPopover");
        let currentLanguage = "zh-CN";
        try {
            currentLanguage = localStorage.getItem("xuanrealm.language") === "en" ? "en" : "zh-CN";
        } catch (error) {
            console.error("Unable to read the saved language preference.", error);
        }

        const translate = (text, values = {}) => {
            const translated = currentLanguage === "en"
                ? englishTranslations[text] || text
                : text;
            return translated.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? `{${key}}`);
        };

        const translateVisibleText = (text) => {
            const source = currentLanguage === "en"
                ? text
                : chineseTranslations.get(text) || text;
            return translate(source);
        };

        const translateDocument = () => {
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            let textNode;
            while ((textNode = walker.nextNode())) {
                if (textNode.parentElement?.closest(".server-card")) continue;
                const rawText = textNode.nodeValue || "";
                const text = rawText.trim();
                if (!text) continue;

                const translated = translateVisibleText(text);
                if (translated !== text) {
                    const start = rawText.indexOf(text);
                    textNode.nodeValue = `${rawText.slice(0, start)}${translated}${rawText.slice(start + text.length)}`;
                }
            }

            document.querySelectorAll("[aria-label], [title], [placeholder]").forEach((element) => {
                if (element.closest(".server-card")) return;
                ["aria-label", "title", "placeholder"].forEach((attribute) => {
                    const value = element.getAttribute(attribute);
                    if (value) element.setAttribute(attribute, translateVisibleText(value));
                });
            });
        };

        const overviewView = document.getElementById("overview");
        const communitiesView = document.getElementById("communities");
        const favoritesView = document.getElementById("favorites");
        const overviewNavLink = document.getElementById("overviewNavLink");
        const communitiesNavLink = document.getElementById("communitiesNavLink");
        const favoritesNavLink = document.getElementById("favoritesNavLink");
        const breadcrumbTitle = document.getElementById("breadcrumbTitle");
        const searchInput = document.getElementById("serverSearch");
        const emptyState = document.getElementById("emptyState");
        const favoritesGrid = document.getElementById("favoritesGrid");
        const favoritesEmpty = document.getElementById("favoritesEmpty");
        const favoriteServersDialog = document.getElementById("favoriteServersDialog");
        const serverDetailDialog = document.getElementById("serverDetailDialog");
        const serverDetailCard = document.getElementById("serverDetailCard");
        const favoriteServersTitle = document.getElementById("favoriteServersTitle");
        const favoriteServersDescription = document.getElementById("favoriteServersDescription");
        const favoriteServerList = document.getElementById("favoriteServerList");
        const toast = document.getElementById("toastMessage");
        const profileButton = document.getElementById("profileButton");
        const profileName = document.getElementById("profileName");
        const profileCaption = document.getElementById("profileCaption");
        const avatarPlaceholder = document.getElementById("avatarPlaceholder");
        const avatarInitial = document.getElementById("avatarInitial");
        const avatarImage = document.getElementById("avatarImage");
        const loginDialog = document.getElementById("loginDialog");
        const loginOptions = document.getElementById("loginOptions");
        const accountPanel = document.getElementById("accountPanel");
        const loginDialogStatus = document.getElementById("loginDialogStatus");
        const accountDialogStatus = document.getElementById("accountDialogStatus");
        const steamLoginButton = document.getElementById("steamLoginButton");
        let currentUser;
        let loginPollTimer;
        let currentFavoriteStorageKey = null;
        const sortButton = document.getElementById("sortButton");
        const shownCount = document.getElementById("shownCount");
        const activeFilters = document.querySelectorAll("[data-filter]");
        const communitySelector = document.getElementById("communitySelector");
        const communityOptions = document.getElementById("communityOptions");
        const sidebar = communitySelector.closest(".sidebar");
        const sidebarBottom = sidebar.querySelector(".sidebar-bottom");
        const currentCommunityName = document.getElementById("currentCommunityName");
        const currentCommunityDot = document.getElementById("currentCommunityDot");
        const currentCommunityCount = document.getElementById("currentCommunityCount");
        const allCommunitiesLabel = document.getElementById("allCommunitiesLabel");
        let currentCommunity = "all";
        const communityByGame = { cs2: "all", css: "all" };
        let currentGame = "cs2";
        try {
            currentGame = localStorage.getItem("xuanrealm.game") === "css" ? "css" : "cs2";
        } catch (error) {
            console.error("Unable to read the saved game preference.", error);
        }
        let ascending = false;
        let communityStatus = "connecting";
        let communityLastUpdatedAt;
        let communityFailedServers = [];
        let cssStatus = "connecting";
        let cssLastUpdatedAt;
        let toastTimer;
        const refreshInProgress = new Set();
        let refreshCycleInProgress = false;
        let serverCards = [];

        const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#39;"
        })[character]);

        const showToast = (message) => {
            toast.textContent = translate(message);
            toast.classList.add("visible");
            window.clearTimeout(toastTimer);
            toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2300);
        };

        const openServerDetail = (card) => {
            const detailCard = card.cloneNode(true);
            serverDetailCard.replaceChildren(detailCard);
            serverDetailDialog.showModal();
        };

        const copyServerAddress = async (button) => {
            const ip = button.dataset.ip;
            const command = `connect ${ip}`;
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(command);
                } else {
                    const temporaryInput = document.createElement("textarea");
                    temporaryInput.value = command;
                    temporaryInput.setAttribute("readonly", "");
                    temporaryInput.style.position = "fixed";
                    temporaryInput.style.opacity = "0";
                    document.body.appendChild(temporaryInput);
                    temporaryInput.select();
                    const copied = document.execCommand("copy");
                    temporaryInput.remove();
                    if (!copied) throw new Error("Clipboard copy command was rejected.");
                }

                button.classList.add("copied");
                showToast(translate("已复制服务器指令：{command}", { command }));
                window.setTimeout(() => button.classList.remove("copied"), 1000);
            } catch (error) {
                showToast("复制失败，请手动复制服务器地址。");
                console.error("Unable to copy server address.", error);
            }
        };

        const setAvatar = (initialElement, imageElement, name, imageUrl) => {
            initialElement.textContent = name.trim().charAt(0).toLocaleUpperCase() || "O";
            if (imageUrl) {
                imageElement.src = imageUrl;
                imageElement.hidden = false;
                initialElement.hidden = true;
                imageElement.onerror = () => {
                    imageElement.hidden = true;
                    initialElement.hidden = false;
                };
            } else {
                imageElement.removeAttribute("src");
                imageElement.hidden = true;
                initialElement.hidden = false;
            }
        };

        const updateAccountDisplay = (user) => {
            const nextFavoriteStorageKey = user &&
                typeof user.provider === "string" &&
                typeof user.id === "string" &&
                user.provider.length > 0 &&
                user.id.length > 0
                ? `xuanrealm.favoriteMaps.${encodeURIComponent(user.provider.toLocaleLowerCase())}.${encodeURIComponent(user.id)}`
                : null;
            if (nextFavoriteStorageKey !== currentFavoriteStorageKey) {
                currentFavoriteStorageKey = nextFavoriteStorageKey;
                favoriteMaps = loadFavorites(favoriteStorageKeyForGame(currentGame));
                syncFavoriteButtons();
                renderFavorites();
            }

            currentUser = user;
            if (user) {
                const name = user.name || translate("玩家一号");
                const provider = user.provider || translate("账户");
                profileName.textContent = name;
                profileCaption.textContent = `${provider} ${translate("账户")}`;
                profileCaption.hidden = false;
                avatarPlaceholder.hidden = true;
                setAvatar(avatarInitial, avatarImage, name, user.avatarUrl);
            } else {
                profileName.textContent = translate("点击登录");
                profileCaption.textContent = "";
                profileCaption.hidden = true;
                avatarPlaceholder.hidden = false;
                avatarInitial.hidden = true;
                avatarImage.removeAttribute("src");
                avatarImage.hidden = true;
            }

            if (user) {
                const name = user.name || translate("玩家一号");
                const provider = user.provider || translate("账户");
                document.getElementById("accountName").textContent = name;
                document.getElementById("accountProvider").textContent = `${provider} ${translate("账户")}`;
                setAvatar(
                    document.getElementById("accountAvatarInitial"),
                    document.getElementById("accountAvatarImage"),
                    name,
                    user.avatarUrl);
            }

            loginOptions.hidden = Boolean(user);
            accountPanel.hidden = !user;
        };

        const getCurrentUser = async () => {
            const response = await fetch("/auth/me", { cache: "no-store" });
            if (response.status === 401) return null;
            if (!response.ok) throw new Error(`Account request failed with status ${response.status}.`);
            return response.json();
        };

        const refreshAccountDisplay = async () => {
            try {
                updateAccountDisplay(await getCurrentUser());
            } catch (error) {
                console.error("Unable to load the current account.", error);
                loginDialogStatus.textContent = translate("暂时无法读取账户状态，请稍后重试。");
            }
        };

        const startSteamLogin = () => {
            if (loginPollTimer) {
                showToast("登录流程已在另一个标签页中进行。");
                return;
            }

            const authTab = window.open("/auth/steam", "_blank");
            if (!authTab) {
                loginDialogStatus.textContent = translate("新标签页未能打开，请允许浏览器弹出窗口后重试。");
                return;
            }
            authTab.opener = null;
            loginDialogStatus.textContent = translate("请在新标签页完成登录，成功后此页面会自动更新。");

            const deadline = Date.now() + 120_000;
            let pollInProgress = false;
            loginPollTimer = window.setInterval(async () => {
                if (pollInProgress) return;
                if (Date.now() >= deadline) {
                    window.clearInterval(loginPollTimer);
                    loginPollTimer = undefined;
                    loginDialogStatus.textContent = translate("等待登录超时，请重试。");
                    return;
                }

                pollInProgress = true;
                try {
                    const user = await getCurrentUser();
                    if (user) {
                        window.clearInterval(loginPollTimer);
                        loginPollTimer = undefined;
                        updateAccountDisplay(user);
                        if (loginDialog.open) loginDialog.close();
                        showToast(translate("已通过 {provider} 登录。", { provider: user.provider }));
                    } else if (authTab.closed) {
                        window.clearInterval(loginPollTimer);
                        loginPollTimer = undefined;
                        loginDialogStatus.textContent = "";
                    }
                } catch (error) {
                    window.clearInterval(loginPollTimer);
                    loginPollTimer = undefined;
                    loginDialogStatus.textContent = translate("无法确认登录状态，请重新打开登录窗口。");
                    console.error("Unable to verify the completed sign-in.", error);
                } finally {
                    pollInProgress = false;
                }
            }, 1200);
        };

        let favoriteMaps = [];
        const favoriteStorageKeyForGame = (game) => {
            if (!currentFavoriteStorageKey) return null;
            return game === "css" ? `${currentFavoriteStorageKey}.css` : currentFavoriteStorageKey;
        };

        const loadFavorites = (storageKey) => {
            if (!storageKey) return [];

            try {
                const savedFavorites = localStorage.getItem(storageKey);
                if (!savedFavorites) return [];

                const parsedFavorites = JSON.parse(savedFavorites);
                if (!Array.isArray(parsedFavorites)) throw new Error("Saved favorites must be an array.");
                const favorites = parsedFavorites
                    .filter((favorite) => favorite && typeof favorite.mapName === "string")
                    .map((favorite) => ({
                        mapName: favorite.mapName,
                        imageUrl: typeof favorite.imageUrl === "string"
                            ? favorite.imageUrl
                            : typeof favorite.mapImageUrl === "string"
                                ? favorite.mapImageUrl
                                : ""
                    }));
                if (JSON.stringify(parsedFavorites) !== JSON.stringify(favorites)) {
                    localStorage.setItem(storageKey, JSON.stringify(favorites));
                }
                return favorites;
            } catch (error) {
                console.error("Unable to load saved map favorites.", error);
                showToast("读取收藏失败，请检查浏览器存储设置。");
                return [];
            }
        };

        const mapNameForCard = (card) =>
            card.dataset.mapName ||
            card.querySelector(".server-meta > span:first-child")?.textContent.trim() ||
            card.querySelector(".cover-map-label")?.textContent.trim() ||
            "";

        const ensureFavoriteButton = (card) => {
            const mapName = mapNameForCard(card);
            if (!mapName) return;
            card.dataset.mapName = mapName;

            let button = card.querySelector(".favorite-toggle");
            if (!button) {
                button = document.createElement("button");
                button.className = "favorite-toggle";
                button.type = "button";
                button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>';
                card.querySelector(".card-cover")?.appendChild(button);
            }

            const isFavorite = favoriteMaps.some((favorite) =>
                favorite.mapName.toLocaleLowerCase() === mapName.toLocaleLowerCase());
            button.classList.toggle("is-favorite", isFavorite);
            button.setAttribute("aria-pressed", isFavorite.toString());
            button.setAttribute("aria-label", translate(
                isFavorite ? "取消收藏地图 {mapName}" : "收藏地图 {mapName}",
                { mapName }));
            button.title = translate(isFavorite ? "从我的收藏中移除" : "添加到我的收藏");
        };

        const syncFavoriteButtons = () => {
            document.querySelectorAll(".server-card").forEach(ensureFavoriteButton);
        };

        const normalizeMapName = (value) => (value || "")
            .toLocaleLowerCase()
            .replace(/^(ze[_\-]?|zm[_\-]?|mg[_\-]?)/, "")
            .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "")
            .trim();

        const findServersForMap = (mapName) => {
            const normalizedFavorite = normalizeMapName(mapName);
            if (!normalizedFavorite) return [];

            return Array.from(grid.querySelectorAll(".live-server-card"))
                .filter((card) => (card.dataset.game || "cs2") === currentGame)
                .map((card) => {
                    const statusElement = card.querySelector(".server-online");
                    const isOnline = Boolean(statusElement);
                    const community = card.dataset.community || "";
                    const name = card.querySelector("h3")?.textContent.trim() || `${community} Server`;
                    const map = card.dataset.mapName || "";
                    const mapDisplayName = card.querySelector(".server-meta > span:first-child")?.textContent.trim() || "";
                    const ip = card.querySelector(".copy-ip")?.dataset.ip || "";
                    const playersElement = card.querySelector(".player-count");
                    const playersText = playersElement?.textContent.trim().replace(/\s+/g, " ") || "";
                    return { isOnline, community, name, map, mapDisplayName, ip, playersText };
                })
                .filter((server) => server.isOnline &&
                    [server.map, server.mapDisplayName].some((candidate) =>
                        normalizeMapName(candidate) === normalizedFavorite));
        };

        const updateFavoriteServerButtons = () => {
            document.querySelectorAll(".favorite-map-card").forEach((card) => {
                const mapName = card.dataset.mapName || "";
                const servers = findServersForMap(mapName);
                let footer = card.querySelector(".favorite-card-content");
                if (!footer) {
                    footer = document.createElement("div");
                    footer.className = "favorite-card-content";
                    card.appendChild(footer);
                }

                footer.innerHTML = servers.length > 0
                    ? `<span class="favorite-server-count">${translate("{count} 台服务器", { count: servers.length })}</span>
                       <button class="view-favorite-servers" type="button" data-map-name="${escapeHtml(mapName)}">${translate("查看服务器")}</button>`
                    : "";
                footer.hidden = servers.length === 0;
            });
        };

        const openFavoriteServers = (mapName) => {
            const servers = findServersForMap(mapName);
            favoriteServersTitle.textContent = translate("正在游玩的服务器");
            favoriteServersDescription.textContent = `${mapName} · ${servers.length
                ? translate("{count} 台服务器", { count: servers.length })
                : translate("当前没有在线服务器在游玩这张地图。")}`;

            if (servers.length === 0) {
                favoriteServerList.innerHTML = `<div class="empty-state"><strong>${translate("暂无匹配的服务器")}</strong><p>${translate("当前没有在线服务器在游玩这张地图。")}</p></div>`;
            } else {
                favoriteServerList.innerHTML = servers.map((server) => {
                    const ip = escapeHtml(server.ip);
                    const steamAddress = ip.replace(":", ":");
                    return `<div class="favorite-server-row">
                        <div class="favorite-server-info">
                            <strong>${escapeHtml(server.name)}</strong>
                            <span>${escapeHtml(server.community)} · ${ip} · ${escapeHtml(server.playersText)}</span>
                        </div>
                        <div class="favorite-server-actions">
                            <button class="copy-ip" type="button" data-ip="${ip}" aria-label="${translate("复制服务器 IP")}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg></button>
                            <a class="connect-button" href="steam://connect/${steamAddress}">${translate("连接")}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></a>
                        </div>
                    </div>`;
                }).join("");
            }

            if (!favoriteServersDialog.open) favoriteServersDialog.showModal();
        };

        const renderFavorites = () => {
            favoritesGrid.innerHTML = favoriteMaps.map((favorite) => {
                const mapName = escapeHtml(favorite.mapName);
                const mapImage = favorite.imageUrl
                    ? `<img class="map-photo" alt="" loading="lazy" src="${escapeHtml(favorite.imageUrl)}">`
                    : "";

                return `<article class="server-card favorite-map-card" data-map-name="${mapName}">
                    <div class="card-cover cover-live">
                        ${mapImage}
                        <span class="cover-map-label">${mapName}</span>
                    </div>
                </article>`;
            }).join("");
            favoritesEmpty.hidden = favoriteMaps.length > 0;
            syncFavoriteButtons();
            updateFavoriteServerButtons();
        };

        const persistFavorites = (favorites) => {
            if (!currentFavoriteStorageKey) {
                showToast("请先登录后再保存收藏。");
                return false;
            }

            try {
                localStorage.setItem(favoriteStorageKeyForGame(currentGame), JSON.stringify(favorites));
                return true;
            } catch (error) {
                console.error("Unable to save map favorites.", error);
                showToast("收藏保存失败，请检查浏览器存储设置。");
                return false;
            }
        };

        const toggleFavorite = async (card) => {
            if (currentUser === undefined) {
                try {
                    updateAccountDisplay(await getCurrentUser());
                } catch (error) {
                    console.error("Unable to verify the account before saving a favorite.", error);
                    showToast("暂时无法确认登录状态，请稍后重试。");
                    return;
                }
            }

            if (!currentUser) {
                loginDialogStatus.textContent = translate("收藏地图前请先登录您的账号。");
                accountDialogStatus.textContent = "";
                if (!loginDialog.open) loginDialog.showModal();
                return;
            }

            const mapName = mapNameForCard(card).trim();
            if (!mapName) {
                console.error("Unable to favorite a server card without a map name.", card);
                showToast("无法收藏：未能读取地图名称。");
                return;
            }

            const mapKey = mapName.toLocaleLowerCase();
            const existing = favoriteMaps.find((favorite) =>
                favorite.mapName.toLocaleLowerCase() === mapKey);
            const nextFavorites = existing
                ? favoriteMaps.filter((favorite) => favorite.mapName.toLocaleLowerCase() !== mapKey)
                : [...favoriteMaps, {
                    mapName,
                    imageUrl: card.querySelector(".map-photo")?.getAttribute("src") || ""
                }];

            if (!persistFavorites(nextFavorites)) return;
            favoriteMaps = nextFavorites;
            syncFavoriteButtons();
            renderFavorites();
            showToast(existing ? "已从我的收藏中移除地图。" : "地图已添加到我的收藏。");
        };

        let currentPage = null;
        const updatePageView = () => {
            const showCommunities = window.location.hash === "#communities";
            const showFavorites = window.location.hash === "#favorites";
            const nextPage = showCommunities ? "communities" : showFavorites ? "favorites" : "overview";
            overviewView.hidden = showCommunities || showFavorites;
            communitiesView.hidden = !showCommunities;
            favoritesView.hidden = !showFavorites;
            overviewNavLink.classList.toggle("active", !showCommunities && !showFavorites);
            communitiesNavLink.classList.toggle("active", showCommunities);
            favoritesNavLink.classList.toggle("active", showFavorites);
            breadcrumbTitle.textContent = showCommunities ? "社区" : showFavorites ? "我的收藏" : "服务器总览";
            if (showFavorites) renderFavorites();
            translateDocument();
            document.title = "玄域 - XuanRealm";

            if (currentPage !== nextPage) {
                currentPage = nextPage;
                window.scrollTo(0, 0);
            }
        };

        const updateCommunityStatus = () => {
            const updatedLabel = document.getElementById("communityUpdatedLabel");
            if (currentGame === "css") {
                if (cssStatus === "failed") {
                    updatedLabel.innerHTML = `<span class="status-error-dot"></span>${translate("CSS 服务器数据更新失败")}`;
                } else if (cssStatus === "updated" && cssLastUpdatedAt) {
                    const time = cssLastUpdatedAt.toLocaleTimeString(
                        currentLanguage === "en" ? "en-US" : "zh-CN",
                        { hour: "2-digit", minute: "2-digit", second: "2-digit" });
                    updatedLabel.innerHTML = `<span class="live-dot"></span>${translate("CSS 社区服务器实时更新于 {time}", { time })}`;
                } else {
                    updatedLabel.innerHTML = `<i class="live-dot"></i>${translate("正在连接 CSS 社区服务器")}`;
                }
                return;
            }
            if (communityStatus === "failed") {
                const failedServers = communityFailedServers.length > 0
                    ? ` (${communityFailedServers.map(escapeHtml).join(", ")})`
                    : "";
                updatedLabel.innerHTML = `<span class="status-error-dot"></span>${translate("社区服务器数据更新失败")}${failedServers}`;
            } else if (communityStatus === "updated" && communityLastUpdatedAt) {
                const time = communityLastUpdatedAt.toLocaleTimeString(
                    currentLanguage === "en" ? "en-US" : "zh-CN",
                    { hour: "2-digit", minute: "2-digit", second: "2-digit" });
                updatedLabel.innerHTML = `<span class="live-dot"></span>${translate("社区服务器实时更新于 {time}", { time })}`;
            } else {
                updatedLabel.innerHTML = `<i class="live-dot"></i>${translate("正在连接社区服务器")}`;
            }
        };

        const applyLanguage = () => {
            document.documentElement.lang = currentLanguage;
            translateDocument();
            updateGameLabels();
            updateCommunityStatus();
            setCommunity(currentCommunity);
            syncFavoriteButtons();
            updateFavoriteServerButtons();
            if (currentUser) {
                const providerLabel = `${currentUser.provider || translate("账户")} ${translate("账户")}`;
                profileCaption.textContent = providerLabel;
                document.getElementById("accountProvider").textContent = providerLabel;
            }
            document.querySelectorAll(".server-card .connect-button:not(.disabled-connect)").forEach((button) => {
                const icon = button.querySelector("svg");
                button.textContent = translate("连接");
                if (icon) button.appendChild(icon);
            });
            updatePageView();
            languageToggle.textContent = currentLanguage === "en" ? "中文" : "EN";
            const languageLabel = translate(currentLanguage === "en" ? "切换到中文" : "切换到英文");
            languageToggle.setAttribute("aria-label", languageLabel);
            languageToggle.title = languageLabel;
        };

        const updateCards = () => {
            const query = searchInput.value.trim().toLocaleLowerCase();
            let shown = 0;

            serverCards = Array.from(grid.querySelectorAll(".server-card"));
            serverCards.forEach((card) => {
                const gameMatches = (card.dataset.game || "cs2") === currentGame;
                const communityMatches = currentCommunity === "all" || card.dataset.community === currentCommunity;
                const searchableText = `${card.dataset.search || ""} ${card.textContent}`.toLocaleLowerCase();
                const searchMatches = !query || searchableText.includes(query);
                card.hidden = !gameMatches || !communityMatches || !searchMatches;
                if (!card.hidden) shown += 1;
            });

            shownCount.textContent = shown.toString();
            emptyState.hidden = shown !== 0;
            emptyState.querySelector("strong").textContent = translate("没有找到服务器");
            emptyState.querySelector("p").textContent = translate("试试其他关键词或切换社区筛选。");
        };

        const updateGameLabels = () => {
            const isCss = currentGame === "css";
            gameBreadcrumb.textContent = isCss ? "CSS" : "CS2";
            gameEyebrow.textContent = isCss
                ? "COUNTER-STRIKE: SOURCE COMMUNITY SERVERS"
                : "COUNTER-STRIKE 2 COMMUNITY SERVER";
            gameFooterLabel.textContent = isCss
                ? "COUNTER-STRIKE: SOURCE COMMUNITY SERVERS"
                : "CS2 COMMUNITY SERVER";
            gameDescription.textContent = translate("寻找你最喜欢的僵尸逃跑服务器。所有社区，一目了然。");
        };

        const setGame = (game) => {
            currentGame = game === "css" ? "css" : "cs2";
            currentCommunity = communityByGame[currentGame];
            gameSelector.value = currentGame;
            favoriteMaps = loadFavorites(favoriteStorageKeyForGame(currentGame));
            syncFavoriteButtons();
            renderFavorites();
            updateGameLabels();
            updateCommunityStatus();
            updateCommunityCounts();
            setCommunity("all");
        };

        const setCommunity = (community) => {
            currentCommunity = community;
            communityByGame[currentGame] = community;
            const communityName = community === "all" ? translate("全部社区") : community;
            allCommunitiesLabel.textContent = translate("全部社区");
            currentCommunityName.textContent = communityName;
            currentCommunityDot.className = `community-dot ${community === "all" ? "dot-all" : community.toLocaleLowerCase()}`;
            currentCommunityDot.textContent = community === "all" ? "✳" : community.charAt(0);
            communitySelector.setAttribute("aria-label", translate("当前筛选：{community}。展开社区选项", { community: communityName }));
            activeFilters.forEach((filter) => {
                const selected = filter.dataset.filter === community;
                filter.classList.toggle("selected", selected);
                filter.setAttribute("aria-pressed", selected.toString());
                if (communityOptions.contains(filter)) {
                    filter.hidden = (filter.dataset.game && filter.dataset.game !== currentGame) || selected;
                }
            });
            const gameCards = Array.from(grid.querySelectorAll(".server-card"))
                .filter((card) => (card.dataset.game || "cs2") === currentGame);
            const selectedCount = community === "all"
                ? gameCards.length
                : gameCards.filter((card) => card.dataset.community === community).length;
            currentCommunityCount.textContent = selectedCount.toString();
            updateCards();
        };

        const setCommunityOptionsOpen = (isOpen) => {
            communitySelector.setAttribute("aria-expanded", isOpen.toString());
            communitySelector.setAttribute("aria-label", translate(
                "当前筛选：{community}。{action}社区选项",
                { community: currentCommunityName.textContent, action: translate(isOpen ? "收起" : "展开") }));
            communityOptions.classList.toggle("is-open", isOpen);
            communityOptions.setAttribute("aria-hidden", (!isOpen).toString());
            communityOptions.inert = !isOpen;
            if (isOpen) {
                if (window.matchMedia("(max-width: 620px)").matches) {
                    communityOptions.style.maxHeight = `${Math.min(300, window.innerHeight * 0.55)}px`;
                } else {
                    const sidebarRect = sidebar.getBoundingClientRect();
                    const optionsTop = communityOptions.getBoundingClientRect().top;
                    const availableHeight = sidebarRect.bottom - 16 - sidebarBottom.getBoundingClientRect().height - optionsTop - 8;
                    communityOptions.style.maxHeight = `${Math.max(0, Math.min(300, availableHeight))}px`;
                }
            } else {
                communityOptions.style.maxHeight = "0px";
            }
        };

        const sortCards = () => {
            serverCards = Array.from(grid.querySelectorAll(".server-card"))
                .filter((card) => (card.dataset.game || "cs2") === currentGame);
            serverCards.sort((left, right) => {
                const difference = Number(left.dataset.players) - Number(right.dataset.players);
                return ascending ? difference : -difference;
            }).forEach((card) => grid.appendChild(card));
        };

        const updateCommunityCounts = () => {
            const cards = Array.from(grid.querySelectorAll(".server-card"))
                .filter((card) => (card.dataset.game || "cs2") === currentGame);
            const countFor = (community) => cards.filter((card) => card.dataset.community === community);
            const updateCommunityCount = (community, servers) => {
                document.querySelectorAll(`[data-community-count="${community}"]`).forEach((element) => {
                    element.textContent = servers.length.toString();
                });
            };
            const totalCount = cards.length;

            updateCommunityCount("EXG", countFor("EXG"));
            updateCommunityCount("FYS", countFor("FYS"));
            updateCommunityCount("UB", countFor("UB"));
            updateCommunityCount("ZED", countFor("ZED"));
            updateCommunityCount("GFL", countFor("GFL"));
            updateCommunityCount("PSE", countFor("PSE"));
            updateCommunityCount("UNLOZE", countFor("UNLOZE"));
            updateCommunityCount("NIDE", countFor("NIDE"));
            document.querySelectorAll('[data-community-count="all"]').forEach((element) => {
                element.textContent = totalCount.toString();
            });
            currentCommunityCount.textContent = (currentCommunity === "all" ? totalCount : countFor(currentCommunity).length).toString();
            document.getElementById("totalServerCount").textContent = totalCount.toString();
            document.getElementById("visibleCount").textContent = totalCount.toString();
        };

        const serverCardMarkup = (server, game = "cs2") => {
            const community = server.community;
            const communityClass = community.toLocaleLowerCase();
            const name = escapeHtml(server.name);
            const map = escapeHtml(server.mapDisplayName || server.map || "Unknown");
            const mapCode = escapeHtml(server.map || "Unknown");
            const ip = escapeHtml(`${server.ip}:${server.port}`);
            const connectUrl = `steam://connect/${encodeURIComponent(server.ip)}:${server.port}`;
            const statusClass = server.isOnline ? "server-online" : "server-offline";
            const statusText = server.isOnline ? "在线" : "离线";
            const playerPercent = server.maxPlayers > 0
                ? Math.min(100, Math.round(server.players / server.maxPlayers * 100))
                : 0;
            const mapSearch = `${server.map} ${server.mapDisplayName} ${server.mapDifficulty}`.toLocaleLowerCase();
            const mapImage = server.mapImageUrl
                ? `<img class="map-photo" alt="" loading="lazy" src="${escapeHtml(server.mapImageUrl)}">`
                : "";
            const connectButton = server.isOnline
                ? `<a class="connect-button" href="${connectUrl}">${translate("连接")}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></a>`
                : '<a class="connect-button disabled-connect" href="#" aria-disabled="true">离线</a>';

            return `<article class="server-card live-server-card" data-game="${game}" data-community="${community}" data-players="${server.players}" data-search="${escapeHtml(`${name} ${mapSearch} ${community} 僵尸逃跑`)}" data-map-name="${escapeHtml(server.map)}">
                <div class="card-cover cover-live">
                    ${mapImage}
                    <span class="cover-map-label">${mapCode}</span>
                </div>
                <div class="card-content">
                    <div class="server-community-row"><span class="community-pill ${communityClass}">${community}</span><span class="${statusClass}"><i></i>${statusText}</span></div>
                    <h3 title="${name}">${name}</h3>
                    <div class="server-meta"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/></svg>${map}</span></div>
                    <div class="server-card-bottom">
                        <div class="player-count"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c.4-3.5 2.5-5.5 6-5.5s5.6 2 6 5.5M17 8h4M19 6v4"/></svg><strong>${server.players}</strong><span>/ ${server.maxPlayers || "—"}</span><div class="player-bar"><i style="width:${playerPercent}%"></i></div></div>
                        <button class="copy-ip" type="button" data-ip="${ip}" aria-label="${translate("复制服务器 IP")}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg></button>
                        ${connectButton}
                    </div>
                </div>
            </article>`;
        };

        const loadMapImages = async (servers) => {
            const maps = [...new Set(servers.map((server) => server.map).filter(Boolean))];
            if (maps.length === 0) return;

            try {
                const query = new URLSearchParams();
                maps.forEach((map) => query.append("maps", map));
                const response = await fetch(`?handler=MapImages&${query.toString()}`, { cache: "no-store" });
                if (!response.ok) throw new Error(`Map image request failed with status ${response.status}.`);
                const result = await response.json();

                grid.querySelectorAll('.live-server-card[data-game="cs2"]').forEach((card) => {
                    const imageUrl = result.images?.[card.dataset.mapName];
                    if (!imageUrl) return;

                    const cover = card.querySelector(".card-cover");
                    if (cover.querySelector(".map-photo")) return;
                    const image = document.createElement("img");
                    image.className = "map-photo";
                    image.alt = "";
                    image.loading = "lazy";
                    image.src = imageUrl;
                    cover.prepend(image);
                });

                if (currentGame !== "cs2") return;

                let favoritesChanged = false;
                const updatedFavorites = favoriteMaps.map((favorite) => {
                    const imageUrl = result.images?.[favorite.mapName];
                    if (favorite.imageUrl || !imageUrl) return favorite;
                    favoritesChanged = true;
                    return { ...favorite, imageUrl };
                });
                if (favoritesChanged && persistFavorites(updatedFavorites)) {
                    favoriteMaps = updatedFavorites;
                    renderFavorites();
                }
            } catch (error) {
                console.error("Unable to load Steam Workshop map images.", error);
            }
        };

        const refreshLiveServers = async (community) => {
            if (refreshInProgress.has(community)) return false;
            refreshInProgress.add(community);
            try {
                const handler = community === "FYS"
                    ? "FysZombieEscapeServers"
                    : community === "UB"
                        ? "UbZombieEscapeServers"
                        : community === "ZED"
                            ? "ZedZombieEscapeServers"
                            : community === "GFL"
                                ? "GflServers"
                                : community === "PSE"
                                    ? "PseServers"
                                    : "ZombieEscapeServers";
                const response = await fetch(`?handler=${handler}`, { cache: "no-store" });
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || `Server status request failed with status ${response.status}.`);

                grid.querySelectorAll(`[data-community="${community}"]`).forEach((card) => {
                    if ((card.dataset.game || "cs2") === "cs2") card.remove();
                });
                grid.insertAdjacentHTML("beforeend", result.servers.map((server) => serverCardMarkup(server)).join(""));
                syncFavoriteButtons();
                updateFavoriteServerButtons();
                updateCommunityCounts();
                sortCards();
                updateCards();

                loadMapImages(result.servers);
                return true;
            } catch (error) {
                if (currentGame === "cs2") {
                    document.getElementById("emptyState").querySelector("strong").textContent = translate(
                        "{community} 实时数据暂不可用",
                        { community });
                    document.getElementById("emptyState").querySelector("p").textContent = translate(error.message || "请稍后重试，或检查网络连接。");
                    if (serverCards.length === 0) document.getElementById("emptyState").hidden = false;
                }
                console.error(`Unable to refresh ${community} server status.`, error);
                return false;
            } finally {
                refreshInProgress.delete(community);
            }
        };

        const refreshCssLiveServers = async () => {
            if (refreshInProgress.has("CSS")) return false;
            refreshInProgress.add("CSS");
            try {
                const response = await fetch("?handler=CssZombieEscapeServers", { cache: "no-store" });
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || `CSS server status request failed with status ${response.status}.`);

                grid.querySelectorAll('.server-card[data-game="css"]').forEach((card) => card.remove());
                grid.insertAdjacentHTML("beforeend", result.servers.map((server) => serverCardMarkup(server, "css")).join(""));
                syncFavoriteButtons();
                updateFavoriteServerButtons();
                updateCommunityCounts();
                sortCards();
                updateCards();

                cssStatus = "updated";
                cssLastUpdatedAt = new Date();
                updateCommunityStatus();
                return true;
            } catch (error) {
                cssStatus = "failed";
                updateCommunityStatus();
                console.error("Unable to refresh CSS server status.", error);
                return false;
            } finally {
                refreshInProgress.delete("CSS");
            }
        };

        const refreshAllLiveServers = async () => {
            if (refreshCycleInProgress) return;
            refreshCycleInProgress = true;

            try {
                const communities = ["EXG", "FYS", "UB", "ZED", "GFL", "PSE"];
                const results = await Promise.all(communities.map(async (community) => ({
                    community,
                    succeeded: await refreshLiveServers(community)
                })));
                const failedCommunities = results
                    .filter((result) => !result.succeeded)
                    .map((result) => result.community);

                if (failedCommunities.length > 0) {
                    communityStatus = "failed";
                    communityFailedServers = failedCommunities;
                    updateCommunityStatus();
                    return;
                }

                communityFailedServers = [];
                communityLastUpdatedAt = new Date();
                communityStatus = "updated";
                updateCommunityStatus();
            } finally {
                refreshCycleInProgress = false;
            }
        };

        activeFilters.forEach((filter) => {
            filter.addEventListener("click", () => {
                setCommunity(filter.dataset.filter);
                if (communityOptions.contains(filter)) setCommunityOptionsOpen(false);
            });
        });

        communitySelector.addEventListener("click", () => {
            setCommunityOptionsOpen(communitySelector.getAttribute("aria-expanded") !== "true");
        });
        window.addEventListener("resize", () => {
            if (communitySelector.getAttribute("aria-expanded") === "true") setCommunityOptionsOpen(true);
        });
        document.addEventListener("click", (event) => {
            if (!communitySelector.parentElement.contains(event.target)
                && !event.target.closest('.side-link[href="#communities"]')) {
                setCommunityOptionsOpen(false);
            }
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && communitySelector.getAttribute("aria-expanded") === "true") {
                setCommunityOptionsOpen(false);
                communitySelector.focus();
            }
        });

        searchInput.addEventListener("input", updateCards);
        gameSelector.addEventListener("change", () => {
            setGame(gameSelector.value);
            try {
                localStorage.setItem("xuanrealm.game", currentGame);
            } catch (error) {
                console.error("Unable to save the game preference.", error);
                showToast("游戏偏好保存失败，请检查浏览器存储设置。");
            }
        });
        sortButton.addEventListener("click", () => {
            ascending = !ascending;
            sortButton.classList.toggle("ascending", ascending);
            sortCards();
            updateCards();
        });

        grid.addEventListener("click", async (event) => {
            const target = event.target;
            if (!(target instanceof Element)) return;

            const copyButton = target.closest(".copy-ip");
            if (copyButton) {
                await copyServerAddress(copyButton);
                return;
            }

            const card = target.closest(".server-card");
            if (!card || target.closest("button, a")) return;
            openServerDetail(card);
        });

        document.addEventListener("click", async (event) => {
            const favoriteServerButton = event.target.closest(".view-favorite-servers");
            if (favoriteServerButton) {
                openFavoriteServers(favoriteServerButton.dataset.mapName);
                return;
            }

            const button = event.target.closest(".favorite-toggle");
            const card = button?.closest(".server-card");
            if (card) await toggleFavorite(card);
        });

        languageToggle.addEventListener("click", () => {
            currentLanguage = currentLanguage === "en" ? "zh-CN" : "en";
            try {
                localStorage.setItem("xuanrealm.language", currentLanguage === "en" ? "en" : "zh-CN");
            } catch (error) {
                console.error("Unable to save the language preference.", error);
                showToast("语言偏好保存失败，请检查浏览器存储设置。");
            }
            applyLanguage();
        });

        const setNotificationPopoverOpen = (isOpen) => {
            notificationPopover.hidden = !isOpen;
            notificationButton.setAttribute("aria-expanded", isOpen.toString());
        };
        notificationButton.addEventListener("click", () => {
            setNotificationPopoverOpen(notificationPopover.hidden);
        });
        document.addEventListener("click", (event) => {
            if (!event.target.closest(".notification-menu")) setNotificationPopoverOpen(false);
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !notificationPopover.hidden) {
                setNotificationPopoverOpen(false);
                notificationButton.focus();
            }
        });

        grid.addEventListener("click", (event) => {
            if (event.target.closest(".disabled-connect")) event.preventDefault();
        });

        window.addEventListener("hashchange", updatePageView);

        profileButton.addEventListener("click", async () => {
            loginDialogStatus.textContent = "";
            accountDialogStatus.textContent = "";
            loginDialog.showModal();
            await refreshAccountDisplay();
        });

        document.getElementById("closeLoginDialog").addEventListener("click", () => loginDialog.close());
        document.getElementById("closeServerDetailDialog").addEventListener("click", () => serverDetailDialog.close());
        serverDetailDialog.addEventListener("click", async (event) => {
            if (event.target === serverDetailDialog) {
                serverDetailDialog.close();
                return;
            }

            const target = event.target;
            if (!(target instanceof Element)) return;
            const copyButton = target.closest(".copy-ip");
            if (copyButton) await copyServerAddress(copyButton);
        });
        document.getElementById("closeFavoriteServersDialog").addEventListener("click", () => favoriteServersDialog.close());
        favoriteServersDialog.addEventListener("click", (event) => {
            if (event.target === favoriteServersDialog) favoriteServersDialog.close();
        });
        favoriteServerList.addEventListener("click", async (event) => {
            const button = event.target.closest(".copy-ip");
            if (!button) return;

            const ip = button.dataset.ip;
            const command = `connect ${ip}`;
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(command);
                } else {
                    const temporaryInput = document.createElement("textarea");
                    temporaryInput.value = command;
                    temporaryInput.setAttribute("readonly", "");
                    temporaryInput.style.position = "fixed";
                    temporaryInput.style.opacity = "0";
                    document.body.appendChild(temporaryInput);
                    temporaryInput.select();
                    const copied = document.execCommand("copy");
                    temporaryInput.remove();
                    if (!copied) throw new Error("Clipboard copy command was rejected.");
                }
                showToast(translate("已复制服务器指令：{command}", { command }));
            } catch (error) {
                showToast("复制失败，请手动复制服务器地址。");
                console.error("Unable to copy server address.", error);
            }
        });
        loginDialog.addEventListener("click", (event) => {
            if (event.target === loginDialog) loginDialog.close();
        });

        steamLoginButton.addEventListener("click", startSteamLogin);

        document.getElementById("logoutButton").addEventListener("click", async () => {
            accountDialogStatus.textContent = "";
            try {
                const response = await fetch("/auth/logout", { method: "POST", cache: "no-store" });
                if (!response.ok) throw new Error(`Logout request failed with status ${response.status}.`);
                updateAccountDisplay(null);
                showToast("已退出登录。");
            } catch (error) {
                accountDialogStatus.textContent = translate("退出登录失败，请稍后重试。");
                console.error("Unable to sign out.", error);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && document.activeElement !== searchInput) {
                event.preventDefault();
                searchInput.focus();
            }
        });

        grid.querySelectorAll(".server-card").forEach((card) => {
            const community = card.dataset.community;
            const isCs2 = (card.dataset.game || "cs2") === "cs2";
            if (isCs2 && ["EXG", "FYS", "UB", "ZED", "GFL"].includes(community)) card.remove();
        });
        syncFavoriteButtons();
        renderFavorites();
        gameSelector.value = currentGame;
        updatePageView();
        updateCards();
        updateCommunityCounts();
        setCommunity("all");
        applyLanguage();
        refreshAccountDisplay();
        refreshAllLiveServers();
        refreshCssLiveServers();
        window.setInterval(refreshAllLiveServers, 30_000);
        window.setInterval(refreshCssLiveServers, 30_000);
    },

    async initDesktopShell() {
        const desktop = window.xuanRealmDesktop;
        if (!desktop) return;

        const desktopStrings = {
            zh: {
                settings: "设置",
                desktopSettings: "桌面设置",
                startup: "开机自动启动 XuanRealm",
                startupHint: "仅在 Windows 登录后启动",
                background: "自定义背景照片",
                backgroundHint: "支持 JPG、JPEG 或 PNG",
                choosePhoto: "选择照片",
                resetDefault: "恢复默认",
                closeBehavior: "关闭窗口时",
                closeBehaviorHint: "选择关闭按钮的处理方式",
                closeToTray: "隐藏到系统托盘",
                closeAndExit: "直接退出",
                cardStyle: "卡片样式",
                cardStyleHint: "选择服务器卡片的显示效果",
                cardOriginal: "原样",
                cardTransparent: "透明",
                close: "关闭",
                updateTitle: "软件更新",
                updateAvailable: "发现新版本",
                updateAvailableHint: "是否现在下载新版本？",
                updateDownload: "立即下载",
                updateLater: "稍后",
                updateDownloading: "正在下载更新",
                updateDownloaded: "更新已下载",
                updateDownloadedHint: "安装时应用会退出并启动安装程序。",
                updateInstall: "立即安装",
                updateError: "更新失败"
            },
            en: {
                settings: "Settings",
                desktopSettings: "Desktop Settings",
                startup: "Start XuanRealm at login",
                startupHint: "Starts automatically after you sign in to Windows",
                background: "Custom background photo",
                backgroundHint: "JPG, JPEG or PNG are supported",
                choosePhoto: "Choose photo",
                resetDefault: "Reset to default",
                closeBehavior: "When closing the window",
                closeBehaviorHint: "Choose how the close button behaves",
                closeToTray: "Hide to system tray",
                closeAndExit: "Exit completely",
                cardStyle: "Card style",
                cardStyleHint: "Choose how server cards are displayed",
                cardOriginal: "Original",
                cardTransparent: "Transparent",
                close: "Close",
                updateTitle: "Software Update",
                updateAvailable: "Update Available",
                updateAvailableHint: "Download the new version now?",
                updateDownload: "Download",
                updateLater: "Later",
                updateDownloading: "Downloading Update",
                updateDownloaded: "Update Downloaded",
                updateDownloadedHint: "The app will close and launch the installer.",
                updateInstall: "Install Now",
                updateError: "Update Failed"
            }
        };

        const applyDesktopLanguage = () => {
            let language = "zh";
            try {
                language = localStorage.getItem("xuanrealm.language") === "en" ? "en" : "zh";
            } catch {}
            const strings = desktopStrings[language];
            const settingsButton = document.getElementById("desktopSettingsButton");
            if (settingsButton) settingsButton.textContent = strings.settings;

            document.querySelector("[data-desktop-i18n='desktopSettings']")?.replaceChildren(strings.desktopSettings);
            document.querySelector("[data-desktop-i18n='startup']")?.replaceChildren(strings.startup);
            document.querySelector("[data-desktop-i18n='startupHint']")?.replaceChildren(strings.startupHint);
            document.querySelector("[data-desktop-i18n='background']")?.replaceChildren(strings.background);
            document.querySelector("[data-desktop-i18n='backgroundHint']")?.replaceChildren(strings.backgroundHint);
            document.querySelector("[data-desktop-i18n='closeBehavior']")?.replaceChildren(strings.closeBehavior);
            document.querySelector("[data-desktop-i18n='closeBehaviorHint']")?.replaceChildren(strings.closeBehaviorHint);
            const closeToTrayOption = document.querySelector("[data-desktop-i18n-option='closeToTray']");
            if (closeToTrayOption) closeToTrayOption.textContent = strings.closeToTray;
            const closeAndExitOption = document.querySelector("[data-desktop-i18n-option='closeAndExit']");
            if (closeAndExitOption) closeAndExitOption.textContent = strings.closeAndExit;
            const cardOriginalOption = document.querySelector("[data-desktop-i18n-option='cardOriginal']");
            if (cardOriginalOption) cardOriginalOption.textContent = strings.cardOriginal;
            const cardTransparentOption = document.querySelector("[data-desktop-i18n-option='cardTransparent']");
            if (cardTransparentOption) cardTransparentOption.textContent = strings.cardTransparent;
            document.querySelector("[data-desktop-i18n='cardStyle']")?.replaceChildren(strings.cardStyle);
            document.querySelector("[data-desktop-i18n='cardStyleHint']")?.replaceChildren(strings.cardStyleHint);
            const chooseButton = document.getElementById("desktopChooseBackground");
            if (chooseButton) chooseButton.textContent = strings.choosePhoto;
            const resetButton = document.getElementById("desktopResetBackground");
            if (resetButton) resetButton.textContent = strings.resetDefault;
            document.querySelector(".desktop-settings-close")?.setAttribute("aria-label", strings.close);
        };

        const style = document.createElement("style");
        style.textContent = `
            html.xuanrealm-desktop, html.xuanrealm-desktop body { min-height:100%; }
            html.xuanrealm-desktop body {
                background: transparent;
                background-image: none;
            }
            html.xuanrealm-desktop .desktop-background-layer {
                position: fixed;
                z-index: 0;
                inset: 0;
                background-color: #10111b;
                background-image: var(--xuanrealm-desktop-background);
                background-size: cover;
                background-position: center;
                background-repeat: no-repeat;
                background-attachment: fixed;
                pointer-events: none;
            }
            html.xuanrealm-desktop .app-shell { position:relative; z-index:1; }
            html.xuanrealm-desktop .sidebar { background: rgba(17,19,20,.78); }
            html.xuanrealm-desktop .main-panel { position:relative; background: rgba(16,17,27,.20); }
            html.xuanrealm-desktop .topbar { background: rgba(16,17,27,.72); -webkit-app-region: drag; }
            html.xuanrealm-desktop .topbar button,
            html.xuanrealm-desktop .topbar a,
            html.xuanrealm-desktop .topbar-actions { -webkit-app-region: no-drag; }
            html.xuanrealm-desktop.card-transparent .server-card,
            html.xuanrealm-desktop.card-transparent .favorite-map-card {
                background: rgba(23,25,26,.18);
            }
            html.xuanrealm-desktop.card-transparent .server-card .card-cover,
            html.xuanrealm-desktop.card-transparent .favorite-map-card .card-cover {
                background: transparent !important;
            }
            html.xuanrealm-desktop.card-transparent .server-card .card-cover::before,
            html.xuanrealm-desktop.card-transparent .server-card .card-cover::after,
            html.xuanrealm-desktop.card-transparent .favorite-map-card .card-cover::before,
            html.xuanrealm-desktop.card-transparent .favorite-map-card .card-cover::after {
                display: none;
            }
            html.xuanrealm-desktop.card-transparent .server-card .card-content {
                background: rgba(23,25,26,.12);
            }
            .desktop-settings-button { width:100%; height:38px; margin:8px 0 0; border:1px solid #303534; border-radius:6px; background:#17191a; color:#bdc3bd; cursor:pointer; }
            .desktop-settings-button:hover { background:#20231f; color:#eef0e9; }
            .desktop-settings-dialog { width:min(460px,calc(100vw - 32px)); border:1px solid #3a403b; border-radius:10px; background:#17191a; color:#e9ede6; padding:0; }
            .desktop-settings-dialog::backdrop { background:rgba(0,0,0,.62); }
            .desktop-update-dialog { width:min(420px,calc(100vw - 32px)); border:1px solid #3a403b; border-radius:10px; background:#17191a; color:#e9ede6; padding:0; }
            .desktop-update-dialog::backdrop { background:rgba(0,0,0,.62); }
            .desktop-update-head { display:flex; align-items:center; justify-content:space-between; padding:16px 18px; border-bottom:1px solid #303534; }
            .desktop-update-head h2 { margin:0; font-size:16px; }
            .desktop-update-close { border:0; background:transparent; color:#abb1ad; font-size:22px; cursor:pointer; }
            .desktop-update-body { padding:18px; }
            .desktop-update-message { margin:0 0 16px; color:#cbd0c8; font-size:13px; line-height:1.5; }
            .desktop-update-progress { height:8px; overflow:hidden; border-radius:999px; background:#292d29; }
            .desktop-update-progress-bar { height:100%; width:0; border-radius:999px; background:#c8ed73; transition:width .18s ease; }
            .desktop-update-percent { margin-top:8px; color:#abb1ad; font-size:12px; text-align:right; }
            .desktop-update-actions { display:flex; justify-content:flex-end; gap:8px; margin-top:18px; }
            .desktop-update-actions button { border:1px solid #3a403b; border-radius:6px; background:#242724; color:#e9ede6; padding:8px 12px; cursor:pointer; }
            .desktop-update-actions button.primary { background:#c8ed73; color:#171815; border-color:#c8ed73; }
            .desktop-settings-head { display:flex; align-items:center; justify-content:space-between; padding:18px 20px; border-bottom:1px solid #303534; }
            .desktop-settings-head h2 { margin:0; font-size:16px; }
            .desktop-settings-close { border:0; background:transparent; color:#abb1ad; font-size:22px; cursor:pointer; }
            .desktop-settings-body { display:grid; gap:20px; padding:20px; }
            .desktop-setting-row { display:flex; align-items:center; justify-content:space-between; gap:16px; }
            .desktop-setting-row strong { display:block; font-size:13px; }
            .desktop-setting-row small { color:#858c87; }
            .desktop-setting-row select { max-width:190px; border:1px solid #3a403b; border-radius:6px; background:#242724; color:#e9ede6; padding:7px 9px; }
            .desktop-setting-actions { display:flex; flex-wrap:wrap; gap:8px; }
            .desktop-setting-actions button { border:1px solid #3a403b; border-radius:6px; background:#242724; color:#e9ede6; padding:8px 12px; cursor:pointer; }
            .desktop-setting-actions button.primary { background:#c8ed73; color:#171815; border-color:#c8ed73; }
            .desktop-background-editor { width:min(760px,calc(100vw - 32px)); border:1px solid #3a403b; border-radius:10px; background:#17191a; color:#e9ede6; padding:0; }
            .desktop-background-editor::backdrop { background:rgba(0,0,0,.72); }
            .desktop-background-editor-head { display:flex; align-items:center; justify-content:space-between; padding:14px 18px; border-bottom:1px solid #303534; }
            .desktop-background-editor-head h2 { margin:0; font-size:16px; }
            .desktop-background-editor-close { border:0; background:transparent; color:#abb1ad; font-size:22px; cursor:pointer; }
            .desktop-background-editor-body { padding:18px; }
            .desktop-background-editor-stage { position:relative; width:100%; aspect-ratio:16/9; overflow:hidden; border-radius:8px; background:#0b0c10; cursor:grab; touch-action:none; }
            .desktop-background-editor-stage.dragging { cursor:grabbing; }
            .desktop-background-editor-stage img { position:absolute; left:50%; top:50%; max-width:none; user-select:none; pointer-events:none; transform:translate(-50%,-50%); }
            .desktop-background-editor-stage::after { content:""; position:absolute; inset:0; box-shadow:inset 0 0 0 1px rgba(255,255,255,.12); pointer-events:none; }
            .desktop-background-editor-controls { display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:10px; margin-top:14px; color:#abb1ad; font-size:12px; }
            .desktop-background-editor-controls input { width:100%; accent-color:#c8ed73; }
            .desktop-background-editor-actions { display:flex; justify-content:flex-end; gap:8px; margin-top:16px; }
            .desktop-background-editor-actions button { border:1px solid #3a403b; border-radius:6px; background:#242724; color:#e9ede6; padding:8px 12px; cursor:pointer; }
            .desktop-background-editor-actions button.primary { background:#c8ed73; color:#171815; border-color:#c8ed73; }
            .desktop-window-controls { display:flex; align-items:center; align-self:stretch; height:66px; margin-right:-46px; -webkit-app-region:no-drag; }
            .desktop-window-control { display:grid; width:46px; height:66px; place-items:center; border:0; border-left:1px solid rgba(255,255,255,.035); background:rgba(16,17,27,.18); color:#d5d8d3; font:400 15px/1 Arial,sans-serif; cursor:default; -webkit-app-region:no-drag; }
            .desktop-window-control:hover { background:rgba(255,255,255,.12); }
            .desktop-window-control.close:hover { background:rgba(210,48,56,.88); color:#fff; }
        `;
        document.head.appendChild(style);

        if (!document.querySelector(".desktop-background-layer")) {
            const backgroundLayer = document.createElement("div");
            backgroundLayer.className = "desktop-background-layer";
            backgroundLayer.setAttribute("aria-hidden", "true");
            document.body.insertBefore(backgroundLayer, document.body.firstChild);
        }

        const topbarActions = document.querySelector(".topbar-actions");
        if (topbarActions && !document.querySelector("#desktopWindowControls")) {
            const controls = document.createElement("div");
            controls.id = "desktopWindowControls";
            controls.className = "desktop-window-controls";
            controls.innerHTML = `
                <button class="desktop-window-control" type="button" data-window-action="minimize" aria-label="Minimize">−</button>
                <button class="desktop-window-control" type="button" data-window-action="maximize" aria-label="Maximize">□</button>
                <button class="desktop-window-control close" type="button" data-window-action="close" aria-label="Close">×</button>`;
            topbarActions.appendChild(controls);
            controls.addEventListener("click", (event) => {
                const action = event.target.closest("[data-window-action]")?.dataset.windowAction;
                if (action === "minimize") desktop.minimizeWindow();
                if (action === "maximize") desktop.maximizeWindow();
                if (action === "close") desktop.closeWindow();
            });
        }

        const sidebarBottom = document.querySelector(".sidebar-bottom");
        if (sidebarBottom && !document.getElementById("desktopSettingsButton")) {
            const settingsButton = document.createElement("button");
            settingsButton.id = "desktopSettingsButton";
            settingsButton.className = "desktop-settings-button";
            settingsButton.type = "button";
            settingsButton.textContent = "设置";
            sidebarBottom.insertBefore(settingsButton, sidebarBottom.querySelector(".profile-link"));
        }

        if (!document.getElementById("desktopSettingsDialog")) {
            const dialog = document.createElement("dialog");
            dialog.id = "desktopSettingsDialog";
            dialog.className = "desktop-settings-dialog";
            dialog.innerHTML = `
                <div class="desktop-settings-head"><h2 data-desktop-i18n="desktopSettings">桌面设置</h2><button class="desktop-settings-close" type="button" aria-label="关闭">×</button></div>
                <div class="desktop-settings-body">
                    <div class="desktop-setting-row">
                        <div><strong data-desktop-i18n="startup">开机自动启动 XuanRealm</strong><small data-desktop-i18n="startupHint">仅在 Windows 登录后启动</small></div>
                        <input id="desktopStartupToggle" type="checkbox">
                    </div>
                    <div class="desktop-setting-row">
                        <div><strong data-desktop-i18n="closeBehavior">关闭窗口时</strong><small data-desktop-i18n="closeBehaviorHint">选择关闭按钮的处理方式</small></div>
                        <select id="desktopCloseBehavior">
                            <option value="tray" data-desktop-i18n-option="closeToTray">隐藏到系统托盘</option>
                            <option value="exit" data-desktop-i18n-option="closeAndExit">直接退出</option>
                        </select>
                    </div>
                    <div class="desktop-setting-row">
                        <div><strong data-desktop-i18n="cardStyle">卡片样式</strong><small data-desktop-i18n="cardStyleHint">选择服务器卡片的显示效果</small></div>
                        <select id="desktopCardStyle">
                            <option value="original" data-desktop-i18n-option="cardOriginal">原样</option>
                            <option value="transparent" data-desktop-i18n-option="cardTransparent">透明</option>
                        </select>
                    </div>
                    <div>
                        <strong data-desktop-i18n="background">自定义背景照片</strong>
                        <small data-desktop-i18n="backgroundHint">支持 JPG、JPEG 或 PNG</small>
                        <div class="desktop-setting-actions" style="margin-top:10px">
                            <button id="desktopChooseBackground" class="primary" type="button">选择照片</button>
                            <button id="desktopResetBackground" type="button">恢复默认</button>
                            <input id="desktopBackgroundFile" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" hidden>
                        </div>
                    </div>
                </div>`;
            document.body.appendChild(dialog);
        }

        if (!document.getElementById("desktopUpdateDialog")) {
            const dialog = document.createElement("dialog");
            dialog.id = "desktopUpdateDialog";
            dialog.className = "desktop-update-dialog";
            dialog.innerHTML = `
                <div class="desktop-update-head"><h2 id="desktopUpdateTitle">软件更新</h2><button class="desktop-update-close" type="button" aria-label="关闭">×</button></div>
                <div class="desktop-update-body">
                    <p class="desktop-update-message" id="desktopUpdateMessage"></p>
                    <div id="desktopUpdateProgressWrap" hidden>
                        <div class="desktop-update-progress"><div class="desktop-update-progress-bar" id="desktopUpdateProgressBar"></div></div>
                        <div class="desktop-update-percent" id="desktopUpdatePercent">0%</div>
                    </div>
                    <div class="desktop-update-actions" id="desktopUpdateActions"></div>
                </div>`;
            document.body.appendChild(dialog);
        }

        const settingsDialog = document.getElementById("desktopSettingsDialog");
        document.getElementById("desktopSettingsButton")?.addEventListener("click", () => settingsDialog.showModal());
        settingsDialog.querySelector(".desktop-settings-close")?.addEventListener("click", () => settingsDialog.close());

        const settings = await desktop.getSettings();
        const startupToggle = document.getElementById("desktopStartupToggle");
        startupToggle.checked = Boolean(settings.startup);
        startupToggle.addEventListener("change", () => desktop.setStartup(startupToggle.checked));
        const closeBehavior = document.getElementById("desktopCloseBehavior");
        closeBehavior.value = settings.closeBehavior === "exit" ? "exit" : "tray";
        closeBehavior.addEventListener("change", () => {
            if (typeof desktop.setCloseBehavior === "function") {
                desktop.setCloseBehavior(closeBehavior.value);
            }
        });

        const applyCardStyle = (style) => {
            document.documentElement.classList.toggle("card-transparent", style === "transparent");
        };
        const cardStyle = document.getElementById("desktopCardStyle");
        cardStyle.value = settings.cardStyle === "transparent" ? "transparent" : "original";
        applyCardStyle(cardStyle.value);
        cardStyle.addEventListener("change", () => {
            applyCardStyle(cardStyle.value);
            if (typeof desktop.setCardStyle === "function") {
                desktop.setCardStyle(cardStyle.value);
            }
        });

        const applyBackground = (data) => {
            const backgroundLayer = document.querySelector(".desktop-background-layer");
            if (data) {
                const backgroundUrl = `url("${data}")`;
                document.documentElement.style.setProperty("--xuanrealm-desktop-background", backgroundUrl);
                if (backgroundLayer) backgroundLayer.style.backgroundImage = backgroundUrl;
            } else {
                document.documentElement.style.removeProperty("--xuanrealm-desktop-background");
                if (backgroundLayer) backgroundLayer.style.removeProperty("background-image");
            }
        };
        applyBackground(settings.backgroundData);

        const openBackgroundEditor = (data) => {
            if (!data) return;
            let editor = document.getElementById("desktopBackgroundEditor");
            if (!editor) {
                editor = document.createElement("dialog");
                editor.id = "desktopBackgroundEditor";
                editor.className = "desktop-background-editor";
                document.body.appendChild(editor);
            }
            editor.innerHTML = `
                <div class="desktop-background-editor-head"><h2>调整照片显示位置</h2><button class="desktop-background-editor-close" type="button" aria-label="关闭">×</button></div>
                <div class="desktop-background-editor-body">
                    <div class="desktop-background-editor-stage"><img alt=""></div>
                    <div class="desktop-background-editor-controls"><span>缩放</span><input type="range" min="100" max="300" value="100"><output>100%</output></div>
                    <div class="desktop-background-editor-actions"><button type="button" data-editor-action="cancel">取消</button><button class="primary" type="button" data-editor-action="save">应用</button></div>
                </div>`;

            const stage = editor.querySelector(".desktop-background-editor-stage");
            const image = stage.querySelector("img");
            const zoom = editor.querySelector('input[type="range"]');
            const zoomOutput = editor.querySelector("output");
            let naturalWidth = 0;
            let naturalHeight = 0;
            let panX = 0;
            let panY = 0;
            let dragging = false;
            let dragStartX = 0;
            let dragStartY = 0;
            let panStartX = 0;
            let panStartY = 0;

            const constrainPan = () => {
                const rect = stage.getBoundingClientRect();
                const base = Math.max(rect.width / naturalWidth, rect.height / naturalHeight);
                const zoomValue = Number(zoom.value) / 100;
                const renderedWidth = naturalWidth * base * zoomValue;
                const renderedHeight = naturalHeight * base * zoomValue;
                panX = Math.max(-(renderedWidth - rect.width) / 2, Math.min((renderedWidth - rect.width) / 2, panX));
                panY = Math.max(-(renderedHeight - rect.height) / 2, Math.min((renderedHeight - rect.height) / 2, panY));
            };

            const render = () => {
                const rect = stage.getBoundingClientRect();
                const base = Math.max(rect.width / naturalWidth, rect.height / naturalHeight);
                const zoomValue = Number(zoom.value) / 100;
                constrainPan();
                image.style.width = `${naturalWidth * base * zoomValue}px`;
                image.style.height = `${naturalHeight * base * zoomValue}px`;
                image.style.left = `calc(50% + ${panX}px)`;
                image.style.top = `calc(50% + ${panY}px)`;
                zoomOutput.textContent = `${zoom.value}%`;
            };

            image.onload = () => {
                naturalWidth = image.naturalWidth;
                naturalHeight = image.naturalHeight;
                panX = 0;
                panY = 0;
                render();
            };
            image.src = data;

            zoom.addEventListener("input", render);
            stage.addEventListener("pointerdown", (event) => {
                dragging = true;
                dragStartX = event.clientX;
                dragStartY = event.clientY;
                panStartX = panX;
                panStartY = panY;
                stage.classList.add("dragging");
                stage.setPointerCapture(event.pointerId);
            });
            stage.addEventListener("pointermove", (event) => {
                if (!dragging) return;
                panX = panStartX + event.clientX - dragStartX;
                panY = panStartY + event.clientY - dragStartY;
                render();
            });
            const stopDragging = () => {
                dragging = false;
                stage.classList.remove("dragging");
            };
            stage.addEventListener("pointerup", stopDragging);
            stage.addEventListener("pointercancel", stopDragging);

            editor.querySelector(".desktop-background-editor-close").addEventListener("click", () => editor.close());
            editor.querySelector('[data-editor-action="cancel"]').addEventListener("click", () => editor.close());
            editor.querySelector('[data-editor-action="save"]').addEventListener("click", () => {
                if (!naturalWidth || !naturalHeight) return;
                const rect = stage.getBoundingClientRect();
                const base = Math.max(rect.width / naturalWidth, rect.height / naturalHeight);
                const zoomValue = Number(zoom.value) / 100;
                const renderedWidth = naturalWidth * base * zoomValue;
                const renderedHeight = naturalHeight * base * zoomValue;
                const visibleWidth = naturalWidth * rect.width / renderedWidth;
                const visibleHeight = naturalHeight * rect.height / renderedHeight;
                let sourceX = naturalWidth / 2 - panX / renderedWidth * naturalWidth - visibleWidth / 2;
                let sourceY = naturalHeight / 2 - panY / renderedHeight * naturalHeight - visibleHeight / 2;
                sourceX = Math.max(0, Math.min(naturalWidth - visibleWidth, sourceX));
                sourceY = Math.max(0, Math.min(naturalHeight - visibleHeight, sourceY));

                const canvas = document.createElement("canvas");
                canvas.width = 1600;
                canvas.height = 900;
                const context = canvas.getContext("2d");
                context.drawImage(image, sourceX, sourceY, visibleWidth, visibleHeight, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(async (blob) => {
                    if (!blob) return;
                    const saved = await desktop.saveBackgroundFile(await blob.arrayBuffer(), ".png");
                    if (saved) {
                        applyBackground(saved);
                    } else {
                        window.alert("背景照片保存失败，请重新选择照片或更新桌面客户端。");
                    }
                    editor.close();
                }, "image/png");
            });

            if (typeof editor.showModal === "function") editor.showModal();
        };

        const backgroundFile = document.getElementById("desktopBackgroundFile");
        document.getElementById("desktopChooseBackground")?.addEventListener("click", async () => {
            if (typeof desktop.chooseBackground === "function") {
                const data = await desktop.chooseBackground();
                if (data) openBackgroundEditor(data);
                return;
            }
            backgroundFile?.click();
        });
        backgroundFile?.addEventListener("change", async () => {
            const file = backgroundFile.files?.[0];
            if (!file) return;
            const extension = `.${(file.name.split(".").pop() || "").toLowerCase()}`;
            if (![".jpg", ".jpeg", ".png"].includes(extension)) return;
            const reader = new FileReader();
            reader.onload = () => openBackgroundEditor(String(reader.result));
            reader.readAsDataURL(file);
            backgroundFile.value = "";
        });
        document.getElementById("desktopResetBackground")?.addEventListener("click", async () => {
            await desktop.resetBackground();
            applyBackground(null);
        });

        const updateDialog = document.getElementById("desktopUpdateDialog");
        const updateTitle = document.getElementById("desktopUpdateTitle");
        const updateMessage = document.getElementById("desktopUpdateMessage");
        const updateProgressWrap = document.getElementById("desktopUpdateProgressWrap");
        const updateProgressBar = document.getElementById("desktopUpdateProgressBar");
        const updatePercent = document.getElementById("desktopUpdatePercent");
        const updateActions = document.getElementById("desktopUpdateActions");
        const updateClose = updateDialog?.querySelector(".desktop-update-close");

        const getDesktopStrings = () => {
            let language = "zh";
            try {
                language = localStorage.getItem("xuanrealm.language") === "en" ? "en" : "zh";
            } catch {}
            return desktopStrings[language];
        };

        const showUpdateDialog = (status) => {
            if (!updateDialog) return;
            const strings = getDesktopStrings();
            updateTitle.textContent = strings.updateTitle;
            updateProgressWrap.hidden = status.status !== "downloading";
            updateClose.hidden = status.status === "downloading";
            updateActions.replaceChildren();

            if (status.status === "available") {
                updateTitle.textContent = `${strings.updateAvailable}${status.version ? ` ${status.version}` : ""}`;
                updateMessage.textContent = strings.updateAvailableHint;
                const laterButton = document.createElement("button");
                laterButton.type = "button";
                laterButton.textContent = strings.updateLater;
                laterButton.addEventListener("click", () => updateDialog.close());
                const downloadButton = document.createElement("button");
                downloadButton.type = "button";
                downloadButton.className = "primary";
                downloadButton.textContent = strings.updateDownload;
                downloadButton.addEventListener("click", () => desktop.downloadUpdate());
                updateActions.append(laterButton, downloadButton);
            } else if (status.status === "downloading") {
                const percent = Math.max(0, Math.min(100, Number(status.percent) || 0));
                updateTitle.textContent = strings.updateDownloading;
                updateMessage.textContent = "";
                updateProgressBar.style.width = `${percent}%`;
                updatePercent.textContent = `${Math.round(percent)}%`;
            } else if (status.status === "downloaded") {
                updateTitle.textContent = `${strings.updateDownloaded}${status.version ? ` ${status.version}` : ""}`;
                updateMessage.textContent = strings.updateDownloadedHint;
                const laterButton = document.createElement("button");
                laterButton.type = "button";
                laterButton.textContent = strings.updateLater;
                laterButton.addEventListener("click", () => updateDialog.close());
                const installButton = document.createElement("button");
                installButton.type = "button";
                installButton.className = "primary";
                installButton.textContent = strings.updateInstall;
                installButton.addEventListener("click", () => desktop.installUpdate());
                updateActions.append(laterButton, installButton);
            } else if (status.status === "error") {
                updateTitle.textContent = strings.updateError;
                updateMessage.textContent = status.message || "";
                const closeButton = document.createElement("button");
                closeButton.type = "button";
                closeButton.textContent = strings.updateLater;
                closeButton.addEventListener("click", () => updateDialog.close());
                updateActions.append(closeButton);
            } else {
                return;
            }

            if (!updateDialog.open) updateDialog.showModal();
        };

        updateClose?.addEventListener("click", () => {
            if (updateDialog.open && !updateClose.hidden) updateDialog.close();
        });
        desktop.onUpdateStatus(showUpdateDialog);
        applyDesktopLanguage();
        document.getElementById("languageToggle")?.addEventListener("click", () => {
            window.setTimeout(applyDesktopLanguage, 0);
        });
    }
};
