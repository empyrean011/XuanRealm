window.serverDashboard = {
    init() {
        const grid = document.getElementById("serverGrid");
        if (!grid) return;

        const overviewView = document.getElementById("overview");
        const favoritesView = document.getElementById("favorites");
        const overviewNavLink = document.getElementById("overviewNavLink");
        const favoritesNavLink = document.getElementById("favoritesNavLink");
        const breadcrumbTitle = document.getElementById("breadcrumbTitle");
        const searchInput = document.getElementById("serverSearch");
        const emptyState = document.getElementById("emptyState");
        const favoritesGrid = document.getElementById("favoritesGrid");
        const favoritesEmpty = document.getElementById("favoritesEmpty");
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
        const discordLoginButton = document.getElementById("discordLoginButton");
        let currentUser;
        let discordLoginConfigured;
        let loginPollTimer;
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
        let currentCommunity = "all";
        let ascending = false;
        let toastTimer;
        const refreshInProgress = new Set();
        let refreshCycleInProgress = false;
        const refreshButton = document.getElementById("showMoreButton");
        const refreshButtonLabel = refreshButton.querySelector(".refresh-button-label");
        let refreshCooldownUntil = 0;
        let refreshCooldownTimer;
        let serverCards = [];

        const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#39;"
        })[character]);

        const showToast = (message) => {
            toast.textContent = message;
            toast.classList.add("visible");
            window.clearTimeout(toastTimer);
            toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2300);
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
            currentUser = user;
            if (user) {
                const name = user.name || "玩家一号";
                const provider = user.provider || "账户";
                profileName.textContent = name;
                profileCaption.textContent = `${provider} 账户`;
                profileCaption.hidden = false;
                avatarPlaceholder.hidden = true;
                setAvatar(avatarInitial, avatarImage, name, user.avatarUrl);
            } else {
                profileName.textContent = "点击登录";
                profileCaption.textContent = "";
                profileCaption.hidden = true;
                avatarPlaceholder.hidden = false;
                avatarInitial.hidden = true;
                avatarImage.removeAttribute("src");
                avatarImage.hidden = true;
            }

            if (user) {
                const name = user.name || "玩家一号";
                const provider = user.provider || "账户";
                document.getElementById("accountName").textContent = name;
                document.getElementById("accountProvider").textContent = `${provider} 账户`;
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
                loginDialogStatus.textContent = "暂时无法读取账户状态，请稍后重试。";
            }
        };

        const loadLoginProviders = async () => {
            try {
                const response = await fetch("/auth/providers", { cache: "no-store" });
                if (!response.ok) throw new Error(`Provider request failed with status ${response.status}.`);
                const providers = await response.json();
                discordLoginConfigured = Boolean(providers.discord);
                return discordLoginConfigured;
            } catch (error) {
                console.error("Unable to load configured login providers.", error);
                return undefined;
            }
        };

        const startProviderLogin = (provider, existingTab = null) => {
            if (loginPollTimer) {
                existingTab?.close();
                showToast("登录流程已在另一个标签页中进行。");
                return;
            }

            const loginUrl = `/auth/${provider}`;
            const authTab = existingTab || window.open(loginUrl, "_blank");
            if (!authTab) {
                loginDialogStatus.textContent = "新标签页未能打开，请允许浏览器弹出窗口后重试。";
                return;
            }
            authTab.opener = null;
            if (existingTab) authTab.location.href = loginUrl;
            loginDialogStatus.textContent = "请在新标签页完成登录，成功后此页面会自动更新。";

            const deadline = Date.now() + 120_000;
            let pollInProgress = false;
            loginPollTimer = window.setInterval(async () => {
                if (pollInProgress) return;
                if (Date.now() >= deadline) {
                    window.clearInterval(loginPollTimer);
                    loginPollTimer = undefined;
                    loginDialogStatus.textContent = "等待登录超时，请重试。";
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
                        showToast(`已通过 ${user.provider} 登录。`);
                    } else if (authTab.closed) {
                        window.clearInterval(loginPollTimer);
                        loginPollTimer = undefined;
                        loginDialogStatus.textContent = "";
                    }
                } catch (error) {
                    window.clearInterval(loginPollTimer);
                    loginPollTimer = undefined;
                    loginDialogStatus.textContent = "无法确认登录状态，请重新打开登录窗口。";
                    console.error("Unable to verify the completed sign-in.", error);
                } finally {
                    pollInProgress = false;
                }
            }, 1200);
        };

        const favoriteStorageKey = "xuanrealm.favoriteMaps";
        let favoriteMaps = [];
        try {
            const savedFavorites = localStorage.getItem(favoriteStorageKey);
            if (savedFavorites) {
                const parsedFavorites = JSON.parse(savedFavorites);
                if (!Array.isArray(parsedFavorites)) throw new Error("Saved favorites must be an array.");
                favoriteMaps = parsedFavorites
                    .filter((favorite) => favorite && typeof favorite.mapName === "string")
                    .map((favorite) => ({
                        mapName: favorite.mapName,
                        imageUrl: typeof favorite.imageUrl === "string"
                            ? favorite.imageUrl
                            : typeof favorite.mapImageUrl === "string"
                                ? favorite.mapImageUrl
                                : ""
                    }));
                if (JSON.stringify(parsedFavorites) !== JSON.stringify(favoriteMaps)) {
                    localStorage.setItem(favoriteStorageKey, JSON.stringify(favoriteMaps));
                }
            }
        } catch (error) {
            console.error("Unable to load saved map favorites.", error);
            showToast("读取收藏失败，请检查浏览器存储设置。");
        }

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
            button.setAttribute("aria-label", `${isFavorite ? "取消收藏" : "收藏"}地图 ${mapName}`);
            button.title = isFavorite ? "从我的收藏中移除" : "添加到我的收藏";
        };

        const syncFavoriteButtons = () => {
            document.querySelectorAll(".server-card").forEach(ensureFavoriteButton);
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
        };

        const persistFavorites = (favorites) => {
            try {
                localStorage.setItem(favoriteStorageKey, JSON.stringify(favorites));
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
                loginDialogStatus.textContent = "收藏地图前请先登录您的账号。";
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
            const showFavorites = window.location.hash === "#favorites";
            const nextPage = showFavorites ? "favorites" : "overview";
            overviewView.hidden = showFavorites;
            favoritesView.hidden = !showFavorites;
            overviewNavLink.classList.toggle("active", !showFavorites);
            favoritesNavLink.classList.toggle("active", showFavorites);
            breadcrumbTitle.textContent = showFavorites ? "我的收藏" : "服务器总览";
            document.title = `${breadcrumbTitle.textContent} - XuanRealm`;
            if (showFavorites) renderFavorites();

            if (currentPage !== nextPage) {
                currentPage = nextPage;
                window.scrollTo(0, 0);
            }
        };

        const startRefreshCooldown = () => {
            refreshCooldownUntil = Date.now() + 5000;
            refreshButton.classList.add("is-cooling-down");
            window.clearInterval(refreshCooldownTimer);

            const updateLabel = () => {
                const secondsRemaining = Math.ceil((refreshCooldownUntil - Date.now()) / 1000);
                if (secondsRemaining <= 0) {
                    refreshButtonLabel.textContent = "刷新服务器列表";
                    refreshButton.setAttribute("aria-label", "刷新服务器列表");
                    refreshButton.classList.remove("is-cooling-down");
                    window.clearInterval(refreshCooldownTimer);
                    return;
                }

                refreshButtonLabel.textContent = `请等待 ${secondsRemaining} 秒`;
                refreshButton.setAttribute("aria-label", `请等待 ${secondsRemaining} 秒后刷新`);
            };

            updateLabel();
            refreshCooldownTimer = window.setInterval(updateLabel, 200);
        };

        const updateCards = () => {
            const query = searchInput.value.trim().toLocaleLowerCase();
            let shown = 0;

            serverCards = Array.from(grid.querySelectorAll(".server-card"));
            serverCards.forEach((card) => {
                const communityMatches = currentCommunity === "all" || card.dataset.community === currentCommunity;
                const searchableText = `${card.dataset.search || ""} ${card.textContent}`.toLocaleLowerCase();
                const searchMatches = !query || searchableText.includes(query);
                card.hidden = !communityMatches || !searchMatches;
                if (!card.hidden) shown += 1;
            });

            shownCount.textContent = shown.toString();
            emptyState.hidden = shown !== 0;
        };

        const setCommunity = (community) => {
            currentCommunity = community;
            const communityName = community === "all" ? "全部社区" : community;
            currentCommunityName.textContent = communityName;
            currentCommunityDot.className = `community-dot ${community === "all" ? "dot-all" : community.toLocaleLowerCase()}`;
            currentCommunityDot.textContent = community === "all" ? "✳" : community.charAt(0);
            communitySelector.setAttribute("aria-label", `当前筛选：${communityName}。展开社区选项`);
            activeFilters.forEach((filter) => {
                const selected = filter.dataset.filter === community;
                filter.classList.toggle("selected", selected);
                filter.setAttribute("aria-pressed", selected.toString());
                if (communityOptions.contains(filter)) filter.hidden = selected;
            });
            const selectedCount = community === "all"
                ? grid.querySelectorAll(".server-card").length
                : grid.querySelectorAll(`.server-card[data-community="${community}"]`).length;
            currentCommunityCount.textContent = selectedCount.toString();
            updateCards();
        };

        const setCommunityOptionsOpen = (isOpen) => {
            communitySelector.setAttribute("aria-expanded", isOpen.toString());
            communitySelector.setAttribute("aria-label", `当前筛选：${currentCommunityName.textContent}。${isOpen ? "收起" : "展开"}社区选项`);
            communityOptions.classList.toggle("is-open", isOpen);
            communityOptions.setAttribute("aria-hidden", (!isOpen).toString());
            communityOptions.inert = !isOpen;
            if (isOpen) {
                const sidebarRect = sidebar.getBoundingClientRect();
                const optionsTop = communityOptions.getBoundingClientRect().top;
                const availableHeight = sidebarRect.bottom - 16 - sidebarBottom.getBoundingClientRect().height - optionsTop - 8;
                communityOptions.style.maxHeight = `${Math.max(0, Math.min(300, availableHeight))}px`;
            } else {
                communityOptions.style.maxHeight = "0px";
            }
        };

        const sortCards = () => {
            serverCards = Array.from(grid.querySelectorAll(".server-card"));
            serverCards.sort((left, right) => {
                const difference = Number(left.dataset.players) - Number(right.dataset.players);
                return ascending ? difference : -difference;
            }).forEach((card) => grid.appendChild(card));
        };

        const updateCommunityCounts = () => {
            const cards = Array.from(grid.querySelectorAll(".server-card"));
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
            document.querySelectorAll('[data-community-count="all"]').forEach((element) => {
                element.textContent = totalCount.toString();
            });
            currentCommunityCount.textContent = (currentCommunity === "all" ? totalCount : countFor(currentCommunity).length).toString();
            document.getElementById("totalServerCount").textContent = totalCount.toString();
            document.getElementById("visibleCount").textContent = totalCount.toString();
        };

        const serverCardMarkup = (server) => {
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
                ? `<a class="connect-button" href="${connectUrl}">连接<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></a>`
                : '<a class="connect-button disabled-connect" href="#" aria-disabled="true">离线</a>';

            return `<article class="server-card live-server-card" data-community="${community}" data-players="${server.players}" data-search="${escapeHtml(`${name} ${mapSearch} ${community} 僵尸逃跑`)}" data-map-name="${escapeHtml(server.map)}">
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
                        <button class="copy-ip" type="button" data-ip="${ip}" aria-label="复制服务器 IP"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg></button>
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

                grid.querySelectorAll(".live-server-card").forEach((card) => {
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

        const refreshLiveServers = async (community, forceRefresh = false) => {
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
                const refreshQuery = forceRefresh ? "&forceRefresh=true" : "";
                const response = await fetch(`?handler=${handler}${refreshQuery}`, { cache: "no-store" });
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || `Server status request failed with status ${response.status}.`);

                grid.querySelectorAll(`[data-community="${community}"]`).forEach((card) => card.remove());
                grid.insertAdjacentHTML("beforeend", result.servers.map(serverCardMarkup).join(""));
                syncFavoriteButtons();
                updateCommunityCounts();
                sortCards();
                updateCards();

                document.getElementById("emptyState").querySelector("strong").textContent = "暂无匹配的服务器";
                document.getElementById("emptyState").querySelector("p").textContent = "试试其他关键词或切换社区筛选。";
                loadMapImages(result.servers);
                return true;
            } catch (error) {
                document.getElementById("emptyState").querySelector("strong").textContent = `${community} 实时数据暂不可用`;
                document.getElementById("emptyState").querySelector("p").textContent = error.message || "请稍后重试，或检查网络连接。";
                if (serverCards.length === 0) document.getElementById("emptyState").hidden = false;
                console.error(`Unable to refresh ${community} server status.`, error);
                return false;
            } finally {
                refreshInProgress.delete(community);
            }
        };

        const refreshAllLiveServers = async (forceRefresh = false) => {
            if (refreshCycleInProgress) return;
            refreshCycleInProgress = true;
            const updatedLabel = document.getElementById("communityUpdatedLabel");
            if (forceRefresh) {
                updatedLabel.innerHTML = '<span class="live-dot"></span>正在重新获取服务器数据...';
            }

            try {
                const communities = ["EXG", "FYS", "UB", "ZED", "GFL", "PSE"];
                const results = await Promise.all(communities.map(async (community) => ({
                    community,
                    succeeded: await refreshLiveServers(community, forceRefresh)
                })));
                const failedCommunities = results
                    .filter((result) => !result.succeeded)
                    .map((result) => result.community);

                if (failedCommunities.length > 0) {
                    updatedLabel.innerHTML = `<span class="status-error-dot"></span>社区服务器数据更新失败`;
                    return;
                }

                const updatedAt = new Date();
                updatedLabel.innerHTML = `<span class="live-dot"></span>社区服务器实时更新于 ${updatedAt.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
                if (forceRefresh) showToast("服务器列表已获取最新数据。");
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
            if (!communitySelector.parentElement.contains(event.target)) setCommunityOptionsOpen(false);
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && communitySelector.getAttribute("aria-expanded") === "true") {
                setCommunityOptionsOpen(false);
                communitySelector.focus();
            }
        });

        searchInput.addEventListener("input", updateCards);
        sortButton.addEventListener("click", () => {
            ascending = !ascending;
            sortButton.classList.toggle("ascending", ascending);
            sortCards();
            updateCards();
        });

        grid.addEventListener("click", async (event) => {
            const button = event.target.closest(".copy-ip");
            if (!button) return;

            const ip = button.dataset.ip;
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(ip);
                } else {
                    const temporaryInput = document.createElement("textarea");
                    temporaryInput.value = ip;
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
                showToast(`已复制服务器地址：${ip}`);
                window.setTimeout(() => button.classList.remove("copied"), 1000);
            } catch (error) {
                showToast("复制失败，请手动复制服务器地址。");
                console.error("Unable to copy server address.", error);
            }
        });

        document.addEventListener("click", async (event) => {
            const button = event.target.closest(".favorite-toggle");
            const card = button?.closest(".server-card");
            if (card) await toggleFavorite(card);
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
        loginDialog.addEventListener("click", (event) => {
            if (event.target === loginDialog) loginDialog.close();
        });

        steamLoginButton.addEventListener("click", () => startProviderLogin("steam"));
        discordLoginButton.addEventListener("click", async () => {
            if (loginPollTimer) {
                showToast("登录流程已在另一个标签页中进行。");
                return;
            }

            const authTab = window.open("about:blank", "_blank");
            if (!authTab) {
                loginDialogStatus.textContent = "新标签页未能打开，请允许浏览器弹出窗口后重试。";
                return;
            }
            authTab.opener = null;

            const configured = discordLoginConfigured ?? await loadLoginProviders();
            if (configured === undefined) {
                authTab.close();
                loginDialogStatus.textContent = "暂时无法读取 Discord 登录状态，请稍后重试。";
                return;
            }

            if (configured) {
                startProviderLogin("discord", authTab);
                return;
            }

            authTab.location.href = "https://discord.com/login";
            loginDialogStatus.textContent = "请在新标签页完成登录，成功后此页面会自动更新";
        });

        document.getElementById("logoutButton").addEventListener("click", async () => {
            accountDialogStatus.textContent = "";
            try {
                const response = await fetch("/auth/logout", { method: "POST", cache: "no-store" });
                if (!response.ok) throw new Error(`Logout request failed with status ${response.status}.`);
                updateAccountDisplay(null);
                showToast("已退出登录。");
            } catch (error) {
                accountDialogStatus.textContent = "退出登录失败，请稍后重试。";
                console.error("Unable to sign out.", error);
            }
        });

        refreshButton.addEventListener("click", () => {
            const secondsRemaining = Math.ceil((refreshCooldownUntil - Date.now()) / 1000);
            if (secondsRemaining > 0) {
                showToast(`请勿连续刷新，请等待 ${secondsRemaining} 秒后再试。`);
                return;
            }

            if (refreshCycleInProgress) {
                showToast("服务器列表正在更新，请稍后再试。");
                return;
            }

            startRefreshCooldown();
            refreshAllLiveServers(true);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && document.activeElement !== searchInput) {
                event.preventDefault();
                searchInput.focus();
            }
        });

        grid.querySelectorAll('[data-community="EXG"]').forEach((card) => card.remove());
        grid.querySelectorAll('[data-community="FYS"]').forEach((card) => card.remove());
        grid.querySelectorAll('[data-community="UB"]').forEach((card) => card.remove());
        grid.querySelectorAll('[data-community="ZED"]').forEach((card) => card.remove());
        grid.querySelectorAll('[data-community="GFL"]').forEach((card) => card.remove());
        syncFavoriteButtons();
        renderFavorites();
        updatePageView();
        updateCards();
        updateCommunityCounts();
        setCommunity("all");
        loadLoginProviders();
        refreshAccountDisplay();
        refreshAllLiveServers();
        window.setInterval(refreshAllLiveServers, 30_000);
    }
};
