const $ = id => document.getElementById(id);
const main = $("main");
const tabs = [
    "首頁",
    "景點探索",
    "互動地圖",
    "生物圖鑑",
    "智慧路線規劃",
    "旅遊管理中心",
    "生態闖關",
    "智慧行程與路線規劃",
    "景點排序實驗室"
];
let page = 0;
let ecoTripMap = null;
let completedQueue = [];
let token = 0;
let spotKeyword = "";
let selectedRegion = "全部";
let selectedType = "全部";
function opts(values, selected = "") {
    return values.map(value => `
        <option value="${value}"
                ${value === selected ? "selected" : ""}>
            ${value}
        </option>
    `).join("");
}
function spotOptions(selected = 0) {
    return spots.map(s => `
        <option value="${s.id}"
                ${s.id === selected ? "selected" : ""}>
            ${s.name}
        </option>
    `).join("");
}
function googleMap(s) {
    return "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(s.name + " " + s.region);
}
function photoLink(name) {
    return "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=" +
        encodeURIComponent(name);
}
function go(i) {
    token++;
    destroyMap();
    historyStack = [];
    page = i;
    window.scrollTo(0, 0);
    render();
}
function renderNav() {
    // 兩大功能：各自的分頁，以及切換到另一個功能的按鈕
    const groups = [
        {
            name: "🌿 生態景點探索",
            pages: [1, 2, 3, 6],
            switchTo: { label: "🧭 智慧行程與路線規劃 →", page: 7 }
        },
        {
            name: "🧭 智慧行程與路線規劃",
            pages: [7, 5, 8],
            switchTo: { label: "🌿 生態景點探索 →", page: 1 }
        }
    ];
    const current = groups.find(g => g.pages.includes(page));
    // 首頁不顯示分頁列（上方主選單已移除，改由右上角 🏠 回首頁）
    if (!current) {
        $("nav").innerHTML = "";
        return;
    }
    $("nav").innerHTML = `
        <div class="eco-sub-nav">
            ${current.pages.map(i => `
                <button
                    class="${page === i ? "active" : ""}"
                    onclick="go(${i})">
                    ${tabs[i]}
                </button>
            `).join("")}
            <button class="eco-switch-btn"
                    onclick="go(${current.switchTo.page})">
                ${current.switchTo.label}
            </button>
        </div>
    `;
}
function home() {
    const modules = [
        {title:"智慧行程與路線規劃", cover:"travel", icon:"🧭", en:"SMART TRAVEL", problem:"景點資訊分散、移動路線不易安排，人工排行程耗時。", solution:"依需求推薦景點、自動排序，並以 Dijkstra 規劃整趟行程路線。", links:[[7,"行程與路線規劃"],[5,"旅遊管理中心"],[8,"景點排序實驗室"]]},
        {title:"生態景點探索", cover:"nature", icon:"🌿", en:"ECO EXPLORE", problem:"景點與生態資料分散，不易查找比較。", solution:"依地區、類型篩選景點，並在地圖上查看位置。", links:[[1,"景點探索"],[2,"互動地圖"],[3,"生物圖鑑"],[6,"生態闖關"]]}
    ];
    main.innerHTML = `
        <div class="eco-home">
            <section class="eco-home-hero">
                <div class="eco-home-eyebrow">ECO EXPLORER / EAST TAIWAN</div>
                <h1>花東生態觀光<br>智慧自動化平台</h1>
                <p>整合花東景點與環境資訊，運用資料結構與演算法，自動規劃旅遊行程及搜尋路線。</p>
                <div class="eco-home-actions">
                    <button onclick="go(7)">開始自動規劃 →</button>
                    <button onclick="go(1)">探索花東景點</button>
                </div>
            </section>
            <div class="eco-theme-grid eco-theme-grid-2" style="margin-top:32px">
                ${modules.map((m,i)=>`
                    <article class="eco-theme-card">
                        <div class="eco-theme-cover eco-cover-${m.cover}"><div>${m.icon}</div></div>
                        <div class="eco-theme-body">
                            <h2>${m.title}</h2>
                            <div class="eco-theme-links">${m.links.map(([id,label])=>`<button onclick="go(${id})">${label}</button>`).join("")}</div>
                            <button class="eco-theme-enter" onclick="go(${m.links[0][0]})">開始使用 →</button>
                        </div>
                    </article>
                `).join("")}
            </div>
            <div class="eco-section-title"><small>FEATURED DESTINATIONS</small><h2>精選探索景點</h2></div>
            <div class="grid">${[1,6,16,17,20,29].filter(i=>spots[i]).map(i=>card(spots[i])).join("")}</div>
            <div class="eco-home-more"><button onclick="go(1)">查看所有探索景點 →</button></div>
            <p class="eco-home-notice">本平台為東部產業自動化課程專題。路線採教學路網，距離為近似直線距離，不作為實際導航依據。</p>
        </div>
    `;
}
function explore() {
    main.innerHTML = `
        <h2>🌊 景點探索</h2>
        <div class="tools">
            <input id="q"
                   placeholder="搜尋景點名稱"
                   oninput="filterSpots()">
            <select id="region" onchange="filterSpots()">
                ${opts(["全部", "花蓮", "台東"], selectedRegion)}
            </select>
            <select id="type" onchange="filterSpots()">
                ${opts(["全部", ...types], selectedType)}
            </select>
        </div>
        <p id="spotCount"></p>
        <div class="grid" id="cards"></div>
    `;
    $("q").value = spotKeyword;
    filterSpots();
}
function filterSpots() {
    spotKeyword = $("q").value.trim();
    selectedRegion = $("region").value;
    selectedType = $("type").value;
    const result = spots.filter(s =>
        (s.name.includes(spotKeyword) ||
         s.description.includes(spotKeyword)) &&
        (selectedRegion === "全部" ||
         s.region === selectedRegion) &&
        (selectedType === "全部" ||
         s.type === selectedType)
    );
    $("spotCount").textContent =
        "共找到 " + result.length + " 個景點";
    $("cards").innerHTML =
        result.map(card).join("") ||
        '<p class="empty">沒有符合的景點</p>';
}
// ========================
// Stack 景點詳細資料
// ========================
function detail(id) {
    token++;
    destroyMap();
    historyStack.push(id);
    showDetail(id);
}
function showDetail(id) {
    const s = spots[id];
    main.innerHTML = `
        <button onclick="back()">← 返回上一頁</button>
        <div class="card">
            ${photoFigure(spotPhotos[s.name], s.name, "tile-cover tile-photo detail-photo") ||
              `<div class="tile-cover">${icons[s.type] || "🌿"}</div>`}
            <h2>${s.name}</h2>
            <span class="tag">
                ${s.region}｜${s.type}
            </span>
            <p>${s.description}</p>
            <h3>地理位置</h3>
            <p>緯度：${s.lat}</p>
            <p>經度：${s.lon}</p>
            <h3>生態保育提醒</h3>
            <p>
                不捕捉野生動物、不採集生物、
                不留下垃圾，遵守現場安全規定。
            </p>
            <div class="tools">
                <button onclick="toggle(${id})">
                    ${fav.has(id) ? "取消收藏" : "加入收藏"}
                </button>
                <button onclick="add(${id})">
                    加入行程
                </button>
                <button onclick="enqueue(${id})">
                    加入待探索 Queue
                </button>
                <button onclick="openSpotMap(${id})">
                    在地圖中查看
                </button>
            </div>
            <p>
                <a target="_blank" rel="noopener"
                   href="${googleMap(s)}">
                    Google Maps 查詢景點 ↗
                </a>
            </p>
            <p>
                <a target="_blank" rel="noopener"
                   href="${photoLink(s.name)}">
                    查看實景照片 ↗
                </a>
            </p>
            <h3>附近景點（近似直線距離）</h3>
            <div class="tools">
                ${spots
                    .filter(x => x.id !== id)
                    .sort((a, b) =>
                        distance(s, a) - distance(s, b)
                    )
                    .slice(0, 3)
                    .map(x => `
                        <button onclick="detail(${x.id})">
                            ${x.name}
                        </button>
                    `).join("")}
            </div>
            <div class="result">
                Stack 瀏覽紀錄：
                ${historyStack.map(i => spots[i].name).join(" → ")}
            </div>
        </div>
    `;
}
function back() {
    historyStack.pop();
    if (historyStack.length) {
        showDetail(
            historyStack[historyStack.length - 1]
        );
    } else {
        render();
    }
}
// ========================
// 收藏、行程及 Queue
// ========================
function toggle(id) {
    if (fav.has(id)) {
        fav.delete(id);
    } else {
        fav.add(id);
    }
    saveFavorites();
    if (historyStack.length) {
        showDetail(historyStack[historyStack.length - 1]);
    } else {
        render();
    }
}
// 頁面下方提示訊息（取代瀏覽器跳出視窗，避免被瀏覽器擋掉而看似沒有反應）
let toastTimer = null;
function showToast(message, actionLabel, action) {
    let box = $("ecoToast");
    if (!box) {
        box = document.createElement("div");
        box.id = "ecoToast";
        box.className = "eco-toast";
        box.setAttribute("role", "status");
        box.setAttribute("aria-live", "polite");
        document.body.appendChild(box);
    }
    box.innerHTML = "";
    const text = document.createElement("span");
    text.textContent = message;
    box.appendChild(text);
    if (actionLabel && action) {
        const btn = document.createElement("button");
        btn.textContent = actionLabel;
        btn.onclick = () => { box.classList.remove("show"); action(); };
        box.appendChild(btn);
    }
    box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("show"), 3500);
}
// 頁面內確認視窗（取代瀏覽器 confirm，避免被擋掉而看似沒有反應）
function showConfirm(message, onOk, okLabel = "確定") {
    const old = $("ecoConfirm");
    if (old) old.remove();
    const wrap = document.createElement("div");
    wrap.id = "ecoConfirm";
    wrap.className = "eco-confirm";
    wrap.innerHTML = `
        <div class="eco-confirm-box" role="dialog" aria-modal="true">
            <p></p>
            <div class="eco-confirm-actions">
                <button class="eco-confirm-cancel">取消</button>
                <button class="eco-confirm-ok"></button>
            </div>
        </div>
    `;
    wrap.querySelector("p").textContent = message;
    wrap.querySelector(".eco-confirm-ok").textContent = okLabel;
    const close = () => {
        wrap.remove();
        document.removeEventListener("keydown", onKey);
    };
    const onKey = e => { if (e.key === "Escape") close(); };
    wrap.querySelector(".eco-confirm-cancel").onclick = close;
    wrap.querySelector(".eco-confirm-ok").onclick = () => { close(); onOk(); };
    wrap.onclick = e => { if (e.target === wrap) close(); };
    document.addEventListener("keydown", onKey);
    document.body.appendChild(wrap);
    wrap.querySelector(".eco-confirm-ok").focus();
}
function add(id, silent = false) {
    if (!spots[id]) return;
    itinerary.append(id);
    saveItinerary();
    if (page === 5 && !historyStack.length) {
        render();
    } else if (!silent) {
        showToast("✓ 已加入行程：" + spots[id].name + "（共 " + itinerary.toArray().length + " 個景點）",
            "查看行程", () => openCollection("trip"));
    }
}
function removeTrip(index) {
    itinerary.remove(index);
    saveItinerary();
    render();
}
function enqueue(id) {
    queue.push(id);
    showToast("✓ 已加入待探索清單：" + spots[id].name + "（共 " + queue.length + " 個）",
        "查看清單", () => openCollection("queue"));
    if (page === 5 && !historyStack.length) {
        render();
    }
}
function dequeue() {
    if (!queue.length) {
        showToast("目前沒有待探索景點");
        return;
    }
    // 取出最早加入的景點
    const id = queue.shift();
    // 加入已完成探索紀錄
    completedQueue.push(id);
    // 更新網站畫面
    render();
}
// 清除探索紀錄
function resetQueue() {
    showConfirm("確定要清除所有探索紀錄嗎？", () => {
        queue.length = 0;
        completedQueue.length = 0;
        render();
        showToast("✓ 已清除探索紀錄，可以重新開始探索");
    });
}
// ========================
// 路線演算法頁面
// ========================
function routeGoalText(algorithm) {
    return {
        Dijkstra: "推薦：在目前教學路網中找出總權重最小的路徑。",
        BFS: "適合比較轉接次數：找出邊數最少的路徑，不保證距離最短。",
        DFS: "適合觀察探索過程：沿分支深入搜尋，不保證距離或邊數最少。"
    }[algorithm];
}
function routeGoalChanged() {
    token++;
    $("routeGoalNote").textContent = routeGoalText($("alg").value);
    $("comparison").innerHTML = "";
    showTripRoute($("alg").value);
}
// ========================
// Graph 視覺化
// ========================
// ========================
// 路網地圖：在台灣地圖上顯示景點路網與搜尋過程
// ========================
let routeMap = null;
let routeLayers = null;
let routeShowNames = false;
function destroyRouteMap() {
    if (routeMap) routeMap.remove();
    routeMap = null;
    routeLayers = null;
}
function draw(order = [], path = []) {
    const box = $("graph");
    if (!box || !spots.length) return;
    // 地圖套件未載入時，改用原本的節點示意圖
    if (!window.L) return drawSvg(order, path);
    if (routeMap && !document.getElementById("routeMap")) destroyRouteMap();
    if (!routeMap) buildRouteMap(box);
    updateRouteMap(order, path);
}
function buildRouteMap(box) {
    box.innerHTML = `
        <div class="tools">
            <button id="routeFitAll">⛶ 完整路網</button>
            <button id="routeFitPath">🔍 聚焦路線</button>
            <button id="routeToggleNames">顯示全部名稱</button>
        </div>
        <div id="routeMap"></div>
        <div class="route-map-legend">
            <span><i style="background:#176b58"></i>未探索節點</span>
            <span><i style="background:#e49a46"></i>已探索節點</span>
            <span><i style="background:#e74c3c"></i>結果路徑節點</span>
            <span><b style="border-top:4px solid #e74c3c"></b>結果路徑</span>
            <span><b style="border-top:2px dashed #5f8f7d"></b>教學路網連線</span>
        </div>
        <p class="muted" style="text-align:center">
            滾輪或雙指縮放、拖曳移動，滑鼠移到節點可查看名稱。<br>
            路網連線為景點間的直線示意，非實際道路導航。
        </p>
    `;
    routeMap = L.map("routeMap", { minZoom: 6, maxZoom: 16, scrollWheelZoom: true });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(routeMap);
    const latlng = id => [spots[id].lat, spots[id].lon];
    // 教學路網的邊（Graph edges）
    edges.forEach(([a, b]) => {
        L.polyline([latlng(a), latlng(b)], {
            color: "#5f8f7d", weight: 2, opacity: 0.6, dashArray: "5 6", interactive: false
        }).addTo(routeMap);
    });
    const pathLine = L.polyline([], {
        color: "#e74c3c", weight: 5, opacity: 0.9, lineCap: "round"
    }).addTo(routeMap);
    // 景點節點
    const markers = spots.map(s => L.circleMarker([s.lat, s.lon], {
        radius: 7, color: "#ffffff", weight: 2, fillColor: "#176b58", fillOpacity: 1
    }).addTo(routeMap));
    routeLayers = { pathLine, markers, path: [] };
    const allBounds = L.latLngBounds(spots.map(s => [s.lat, s.lon]));
    routeMap.fitBounds(allBounds, { padding: [30, 30] });
    $("routeFitAll").onclick = () => routeMap.fitBounds(allBounds, { padding: [30, 30] });
    $("routeFitPath").onclick = () => {
        const p = routeLayers.path;
        if (p.length > 1) routeMap.fitBounds(L.latLngBounds(p.map(latlng)), { padding: [50, 50] });
    };
    $("routeToggleNames").onclick = () => {
        routeShowNames = !routeShowNames;
        $("routeToggleNames").textContent = routeShowNames ? "只顯示路線名稱" : "顯示全部名稱";
        updateRouteMap(routeLayers.order || [], routeLayers.path);
    };
    setTimeout(() => routeMap && routeMap.invalidateSize(), 200);
}
function updateRouteMap(order, path) {
    if (!routeLayers) return;
    routeLayers.order = order;
    routeLayers.path = path;
    const visited = new Set(order);
    const inPath = new Set(path);
    routeLayers.markers.forEach((m, id) => {
        const onPath = inPath.has(id);
        m.setStyle({
            fillColor: onPath ? "#e74c3c" : visited.has(id) ? "#e49a46" : "#176b58",
            radius: onPath ? 9 : 7
        });
        // 路徑上的景點固定顯示名稱，其他景點滑鼠移入時顯示
        const label = routeShowNames || onPath;
        if (m._ecoLabel !== label) {
            m.unbindTooltip();
            m.bindTooltip(spots[id].name, {
                permanent: label, direction: "right", offset: [8, 0], className: "route-label"
            });
            m._ecoLabel = label;
        }
        if (onPath) m.bringToFront();
    });
    routeLayers.pathLine.setLatLngs(path.map(id => [spots[id].lat, spots[id].lon]));
}
function drawSvg(order = [], path = []) {
    const graph = $("graph");
    if (!graph || !spots.length) return;
    // =========================
    // 1. 設定圖形大小
    // =========================
    const width = 1000;
    const height = Math.max(900, spots.length * 55);
    const minLon = Math.min(...spots.map(s => s.lon));
    const maxLon = Math.max(...spots.map(s => s.lon));
    const minLat = Math.min(...spots.map(s => s.lat));
    const maxLat = Math.max(...spots.map(s => s.lat));
    const positions = new Map();
    // =========================
    // 2. 建立景點位置
    // =========================
    spots.forEach(s => {
        const x = 150 +
            (s.lon - minLon) /
            (maxLon - minLon || 1) *
            (width - 300);
        const y = 60 +
            (maxLat - s.lat) /
            (maxLat - minLat || 1) *
            (height - 120);
        positions.set(s.id, { x, y });
    });
    // =========================
    // 3. 避免節點及文字重疊
    // =========================
    const arranged = [...positions.values()]
        .sort((a, b) => a.y - b.y);
    for (let i = 1; i < arranged.length; i++) {
        if (arranged[i].y - arranged[i - 1].y < 55) {
            arranged[i].y =
                arranged[i - 1].y + 55;
        }
    }
    const graphHeight = Math.max(
        height,
        ...arranged.map(p => p.y + 70)
    );
    const xy = id => {
        const p = positions.get(id);
        return [p.x, p.y];
    };
    // 避免景點名稱中的特殊符號破壞 SVG
    const escapeText = value => String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    // =========================
    // 4. 建立操作介面
    // =========================
    // 只有第一次進入頁面才建立操作介面。
    // 動畫播放時不重新建立，保留縮放位置。
    if (!graph.querySelector("#routeSvg")) {
        graph.innerHTML = `
            <div style="
                display:flex;
                flex-wrap:wrap;
                align-items:center;
                gap:8px;
                margin-bottom:12px;
            ">
                <button id="routeZoomIn">
                    ＋ 放大
                </button>
                <button id="routeZoomOut">
                    － 縮小
                </button>
                <button id="routeReset">
                    ⛶ 完整路網
                </button>
                <button id="routeToggleNames">
                    隱藏名稱
                </button>
                <strong id="routeZoomText"
                        style="margin-left:auto">
                    100%
                </strong>
            </div>
            <div style="
                background:#f3f8f5;
                border:1px solid #c6dcd0;
                border-radius:14px;
                overflow:hidden;
            ">
                <svg id="routeSvg"
                     viewBox="0 0 ${width} ${graphHeight}"
                     style="
                         display:block;
                         width:100%;
                         height:650px;
                         cursor:grab;
                         touch-action:none;
                         user-select:none;
                     ">
                    <g id="routeGraphContent"></g>
                </svg>
            </div>
            <div style="
                display:flex;
                flex-wrap:wrap;
                justify-content:center;
                gap:18px;
                margin-top:15px;
                font-size:14px;
            ">
                <span>
                    <span style="color:#176b58">●</span>
                    未探索節點
                </span>
                <span>
                    <span style="color:#e49a46">●</span>
                    已探索節點
                </span>
                <span>
                    <span style="color:#e74c3c">●</span>
                    結果路徑節點
                </span>
                <span>
                    <span style="color:#e74c3c">━</span>
                    結果路徑
                </span>
            </div>
            <p style="
                text-align:center;
                font-size:13px;
                color:#71857a;
                margin-top:12px;
            ">
                滾輪縮放｜按住滑鼠拖曳｜
                手機雙指縮放｜點擊節點查看名稱
                <br>
                本圖為演算法示意，非實際道路導航。
            </p>
        `;
        // =========================
        // 5. 縮放及拖曳設定
        // =========================
        const svg = $("routeSvg");
        let zoom = 1;
        let offsetX = 0;
        let offsetY = 0;
        let showNames = true;
        const minZoom = 0.5;
        const maxZoom = 8;
        const pointers = new Map();
        // 更新圖形顯示範圍
        function updateView() {
            const w = width / zoom;
            const h = graphHeight / zoom;
            svg.setAttribute(
                "viewBox",
                `${offsetX} ${offsetY} ${w} ${h}`
            );
            $("routeZoomText").textContent =
                Math.round(zoom * 100) + "%";
            svg.querySelectorAll(".route-name")
                .forEach(label => {
                    label.style.display =
                        showNames && zoom >= 0.8
                            ? "" : "none";
                });
        }
        // 將滑鼠位置轉換成 SVG 座標
        function getPoint(clientX, clientY) {
            const point = svg.createSVGPoint();
            point.x = clientX;
            point.y = clientY;
            return point.matrixTransform(
                svg.getScreenCTM().inverse()
            );
        }
        // 執行縮放
        function changeZoom(factor, clientX, clientY) {
            const oldZoom = zoom;
            const newZoom = Math.max(
                minZoom,
                Math.min(maxZoom, zoom * factor)
            );
            const point = getPoint(clientX, clientY);
            const ratio = oldZoom / newZoom;
            offsetX = point.x -
                (point.x - offsetX) * ratio;
            offsetY = point.y -
                (point.y - offsetY) * ratio;
            zoom = newZoom;
            updateView();
        }
        // 以畫面中心縮放
        function centerZoom(factor) {
            const rect = svg.getBoundingClientRect();
            changeZoom(
                factor,
                rect.left + rect.width / 2,
                rect.top + rect.height / 2
            );
        }
        // 放大按鈕
        $("routeZoomIn").onclick = () => {
            centerZoom(1.25);
        };
        // 縮小按鈕
        $("routeZoomOut").onclick = () => {
            centerZoom(0.8);
        };
        // 恢復完整路網
        $("routeReset").onclick = () => {
            zoom = 1;
            offsetX = 0;
            offsetY = 0;
            updateView();
        };
        // 顯示或隱藏景點名稱
        $("routeToggleNames").onclick = () => {
            showNames = !showNames;
            $("routeToggleNames").textContent =
                showNames
                    ? "隱藏名稱"
                    : "顯示名稱";
            updateView();
        };
        // =========================
        // 6. 滑鼠滾輪縮放
        // =========================
        svg.addEventListener("wheel", e => {
            e.preventDefault();
            changeZoom(
                e.deltaY < 0 ? 1.12 : 0.89,
                e.clientX,
                e.clientY
            );
        }, { passive: false });
        // =========================
        // 7. 滑鼠及觸控拖曳
        // =========================
        svg.addEventListener("pointerdown", e => {
            if (e.pointerType === "mouse" &&
                e.button !== 0) return;
            pointers.set(e.pointerId, {
                x: e.clientX,
                y: e.clientY
            });
            svg.setPointerCapture(e.pointerId);
            svg.style.cursor = "grabbing";
        });
        svg.addEventListener("pointermove", e => {
            if (!pointers.has(e.pointerId)) return;
            const previous = pointers.get(e.pointerId);
            const before = [...pointers.values()];
            pointers.set(e.pointerId, {
                x: e.clientX,
                y: e.clientY
            });
            const after = [...pointers.values()];
            // 單指或滑鼠拖曳
            if (pointers.size === 1) {
                const a = getPoint(
                    previous.x,
                    previous.y
                );
                const b = getPoint(
                    e.clientX,
                    e.clientY
                );
                offsetX -= b.x - a.x;
                offsetY -= b.y - a.y;
                updateView();
            }
            // 手機雙指縮放
            else if (pointers.size === 2) {
                const oldDistance = Math.hypot(
                    before[0].x - before[1].x,
                    before[0].y - before[1].y
                );
                const newDistance = Math.hypot(
                    after[0].x - after[1].x,
                    after[0].y - after[1].y
                );
                const oldCenter = getPoint(
                    (before[0].x + before[1].x) / 2,
                    (before[0].y + before[1].y) / 2
                );
                const newCenter = getPoint(
                    (after[0].x + after[1].x) / 2,
                    (after[0].y + after[1].y) / 2
                );
                offsetX -= newCenter.x - oldCenter.x;
                offsetY -= newCenter.y - oldCenter.y;
                updateView();
                if (oldDistance > 0 &&
                    newDistance > 0) {
                    changeZoom(
                        newDistance / oldDistance,
                        (after[0].x + after[1].x) / 2,
                        (after[0].y + after[1].y) / 2
                    );
                }
            }
        });
        function stopDragging(e) {
            pointers.delete(e.pointerId);
            if (!pointers.size) {
                svg.style.cursor = "grab";
            }
        }
        svg.addEventListener(
            "pointerup",
            stopDragging
        );
        svg.addEventListener(
            "pointercancel",
            stopDragging
        );
        svg.addEventListener(
            "lostpointercapture",
            stopDragging
        );
        // 提供動畫更新時使用
        svg.refreshRouteView = updateView;
    }
    // =========================
    // 8. 繪製 Graph 邊線
    // =========================
    $("routeGraphContent").innerHTML = `
        ${edges.map(([a, b]) => {
            const [x, y] = xy(a);
            const [u, v] = xy(b);
            return `
                <line
                    x1="${x}"
                    y1="${y}"
                    x2="${u}"
                    y2="${v}"
                    stroke="#b5cfc2"
                    stroke-width="1.5"
                    opacity="0.7"
                />
            `;
        }).join("")}
        <!-- 演算法結果路徑 -->
        ${path.slice(1).map((b, i) => {
            const [x, y] = xy(path[i]);
            const [u, v] = xy(b);
            return `
                <line
                    x1="${x}"
                    y1="${y}"
                    x2="${u}"
                    y2="${v}"
                    stroke="#e74c3c"
                    stroke-width="5"
                    stroke-linecap="round"
                />
            `;
        }).join("")}
        <!-- 景點節點 -->
        ${spots.map((s, index) => {
            const [x, y] = xy(s.id);
            const visited = order.includes(s.id);
            const inPath = path.includes(s.id);
            const color = inPath
                ? "#e74c3c"
                : visited
                    ? "#e49a46"
                    : "#176b58";
            const labelWidth = Math.max(
                80,
                s.name.length * 15 + 20
            );
            return `
                <g>
                    <title>
                        ${escapeText(s.name)}
                    </title>
                    <circle
                        cx="${x}"
                        cy="${y}"
                        r="13"
                        fill="${color}"
                        stroke="white"
                        stroke-width="2"
                    />
                    <!-- 景點名稱 -->
                    <g class="route-name">
                        <rect
                            x="${x + 19}"
                            y="${y - 13}"
                            width="${labelWidth}"
                            height="26"
                            rx="6"
                            fill="white"
                            stroke="#c6dcd0"
                        />
                        <text
                            x="${x + 29}"
                            y="${y + 5}"
                            font-size="14"
                            fill="#173d35"
                        >
                            ${escapeText(s.name)}
                        </text>
                    </g>
                </g>
            `;
        }).join("")}
    `;
    // 點擊節點時顯示名稱
    $("routeGraphContent")
        .querySelectorAll("circle")
        .forEach((circle, index) => {
            let startX = 0;
            let startY = 0;
            circle.addEventListener("pointerdown", e => {
                startX = e.clientX;
                startY = e.clientY;
            });
            circle.addEventListener("pointerup", e => {
                if (Math.hypot(
                    e.clientX - startX,
                    e.clientY - startY
                ) < 5) {
                    showToast(spots[index].name);
                }
            });
        });
    // 保留目前的縮放及拖曳位置
    $("routeSvg").refreshRouteView();
}
// ========================
// 動態搜尋
// ========================
async function run() {
    const currentToken = ++token;
    const start = Number($("a").value);
    const end = Number($("b").value);
    const algorithm = $("alg").value;
    const speed = Number($("speed").value);
    const result = solve(start, end, algorithm);
    $("comparison").innerHTML = "";
    for (let i = 0; i < result.order.length; i++) {
        if (currentToken !== token) return;
        const current = result.order.slice(0, i + 1);
        draw(current);
        $("out").textContent =
            algorithm +
            "\n目前拜訪：" + spots[result.order[i]].name +
            "\n已拜訪節點：" + current.length +
            "\n拜訪順序：\n" +
            current.map(id => spots[id].name).join(" → ");
        await new Promise(resolve => setTimeout(resolve, speed));
    }
    if (currentToken !== token) return;
    draw(result.order, result.path);
    $("out").textContent =
        "演算法：" + algorithm +
        "\n規劃完成" +
        "\n規劃目標：" + routeGoalText(algorithm) +
        "\n拜訪節點：" + result.visited +
        "\n景點間連線數：" + result.edges +
        "\n模擬距離：" + (result.path.length ? result.distance.toFixed(1) + " km" : "無法計算") +
        "\n搜尋路徑：\n" +
        (result.path.length
            ? result.path.map(id => spots[id].name).join(" → ")
            : "無法到達");
}
function stopRun() {
    token++;
    if ($("out")) {
        $("out").textContent += "\n搜尋已停止";
    }
}
function compareRoutes() {
    token++;
    const start = Number($("a").value);
    const end = Number($("b").value);
    $("comparison").innerHTML = `
        <h2>演算法比較結果</h2>
        <div class="grid">
            ${["Dijkstra", "BFS", "DFS"].map(alg => {
                const r = solve(start, end, alg);
                return `
                    <div class="card">
                        <h3>${alg}</h3>
                        <p>${routeGoalText(alg)}</p>
                        <p>拜訪節點：${r.visited}</p>
                        <p>景點間連線數：${r.edges}</p>
                        <p>模擬距離：${r.path.length ? r.distance.toFixed(1) + " km" : "無法計算"}</p>
                        <p>
                            ${r.path.map(id =>
                                spots[id].name
                            ).join(" → ") || "無可通行路徑"}
                        </p>
                        <button onclick="displayRoute('${alg}', ${start}, ${end})">
                            顯示此路徑
                        </button>
                    </div>
                `;
            }).join("")}
        </div>
    `;
    $("out").textContent = "三種演算法比較完成";
}
function displayRoute(algorithm, start, end) {
    token++;
    const r = solve(start, end, algorithm);
    draw(r.order, r.path);
    $("out").textContent =
        algorithm +
        "\n" +
        (r.path.map(id => spots[id].name).join(" → ") || "無可通行路徑") +
        "\n模擬距離：" + (r.path.length ? r.distance.toFixed(1) + " km" : "無法計算");
}
// ========================
// 收藏與自訂行程
// ========================
let collectionView = "trip";
function openCollection(view) {
    if (!["trip", "favorites", "queue"].includes(view)) return;
    collectionView = view;
    if (page !== 5) go(5);
    else render();
}
function collection() {
    const trip = itinerary.toArray();
    main.innerHTML = `
        <h2>🧭 我的旅遊管理中心</h2>
        <p>集中管理旅遊行程、收藏及待探索景點。</p>
        <div class="tools" role="group" aria-label="旅遊管理分類">
            ${[["trip","我的行程",trip.length],["favorites","我的收藏",fav.size],["queue","待探索清單",queue.length]].map(([key,label,count]) => `<button aria-pressed="${collectionView===key}" ${collectionView===key?'disabled':''} onclick="openCollection('${key}')">${label} (${count})</button>`).join("")}
        </div>
        ${collectionView === "favorites" ? `
        <h2>♥ 我的收藏</h2>
        <div class="grid">${[...fav].map(id => spots[id]).filter(Boolean).map(card).join("") || "<p>尚未收藏景點</p>"}</div>
        ` : collectionView === "trip" ? `
<div class="card eco-trip">
    <h2>🧭 我的旅遊行程</h2>
    <p>調整景點順序，系統會自動更新距離與地圖。<button onclick="go(7)">自動規劃新行程</button> <button onclick="planMyTripRoute()">規劃此行程路線 →</button></p>
    <div class="eco-trip-stats">
        <div>
            <span>行程景點</span>
            <strong>${trip.length} 個</strong>
        </div>
        <div>
            <span>累計直線距離</span>
            <strong>${tripDistance().toFixed(1)} km</strong>
        </div>
    </div>
    <div class="tools">
        <select id="tripSpot">
            ${spotOptions()}
        </select>
        <button onclick="add(Number($('tripSpot').value))">
            加入景點
        </button>
    </div>
    <div class="tools">
        <button onclick="sortTrip('south')">
            ↓ 由北到南
        </button>
        <button onclick="sortTrip('north')">
            ↑ 由南到北
        </button>
        <button class="eco-trip-delete"
                onclick="clearTrip()">
            清除全部行程
        </button>
    </div>
    <h3>我的旅遊行程</h3>
    ${trip.map((id, index) => `
        <div class="eco-trip-row">
            <div class="eco-trip-number">
                ${index + 1}
            </div>
            <div class="eco-trip-name">
                <strong>${spots[id].name}</strong>
                <small>
                    ${spots[id].region}｜
                    ${spots[id].type}
                </small>
            </div>
            <div class="eco-trip-actions">
                <button
                    onclick="moveTrip(${index}, -1)"
                    ${index === 0 ? "disabled" : ""}>
                    ↑
                </button>
                <button
                    onclick="moveTrip(${index}, 1)"
                    ${index === trip.length - 1
                        ? "disabled" : ""}>
                    ↓
                </button>
                <button onclick="detail(${id})">
                    詳細
                </button>
                <button onclick="openSpotMap(${id})">
                    地圖
                </button>
                <button
                    class="eco-trip-delete"
                    onclick="removeTrip(${index})">
                    刪除
                </button>
            </div>
        </div>
    `).join("") || "<p>尚未加入任何景點</p>"}
<h3>🗺️ 我的旅遊行程地圖</h3>
<p>
    依照目前的行程順序，
    自動顯示景點位置及連線。
</p>
<div id="ecoTripMap"></div>
<div class="eco-trip-map-legend">
    🟢 行程景點　━ 行程順序
</div>
<p class="muted">
    地圖連線為景點間的直線示意，
    並非實際道路導航。
</p>
    <details><summary>查看 Linked List 行程結構</summary>
    <div class="eco-trip-chain">
        ${trip.map(id => `
            <span class="node">
                ${spots[id].name}
            </span>
        `).join(" → ") || "尚未建立行程"}
    </div>
    </details>
    <p class="muted">
        行程會自動儲存在目前瀏覽器。
        距離為景點間的近似直線距離，
        並非實際道路行駛距離。
    </p>
</div>
        ` : `
        <div class="card">
<h2>🌿 我的待探索清單</h2>
<p>
    將想去的景點加入待探索清單，
    依照加入的先後順序完成探索。
</p>
<div class="grid">
    <div class="card stat">
        <h2>${queue.length}</h2>
        待探索景點
    </div>
    <div class="card stat">
        <h2>${completedQueue.length}</h2>
        已完成探索
    </div>
    <div class="card stat">
        <h2>
            ${Math.round(
                completedQueue.length /
                Math.max(
                    1,
                    queue.length + completedQueue.length
                ) * 100
            )}%
        </h2>
        探索完成進度
    </div>
</div>
<h3>📍 加入想去的景點</h3>
<div class="tools">
    <select id="queueSpot">
        ${spotOptions()}
    </select>
    <button onclick="enqueue(Number($('queueSpot').value))">
        ＋ 加入待探索
    </button>
</div>
<h3>接下來要探索的景點</h3>
${queue.map((id, index) => `
    <div style="
        background:${index === 0 ? '#dff2e7' : '#f4f7f4'};
        padding:16px;
        margin:10px 0;
        border-radius:12px;
        border-left:5px solid ${index === 0 ? '#176b58' : '#b5cfc2'};
    ">
        <strong>
            ${index + 1}. ${spots[id].name}
        </strong>
        <p>
            ${spots[id].region}｜
            ${spots[id].type}
        </p>
        <small>
            ${index === 0
                ? "📍 下一個探索景點"
                : "等待探索"}
        </small>
        <div class="tools">
            <button onclick="detail(${id})">
                查看景點資料
            </button>
            <button onclick="openSpotMap(${id})">
                查看地圖
            </button>
        </div>
    </div>
`).join("") || `
    <p class="empty">
        ${completedQueue.length
            ? "🎉 所有待探索景點皆已完成！"
            : "目前沒有待探索景點，請先加入景點。"}
    </p>
`}
<div class="tools">
    <button onclick="dequeue()"
        ${queue.length === 0 ? "disabled" : ""}>
        ✓ 完成目前景點，前往下一站
    </button>
</div>
<h3>探索完成進度</h3>
<div style="
    height:16px;
    background:#e1eae4;
    border-radius:20px;
    overflow:hidden;
">
    <div style="
        height:100%;
        background:#176b58;
        width:${completedQueue.length /
            Math.max(
                1,
                queue.length + completedQueue.length
            ) * 100}%;
    ">
    </div>
</div>
<h3>🏆 已完成探索紀錄</h3>
${completedQueue.map((id, index) => `
    <div style="
        padding:12px;
        margin:8px 0;
        background:#eaf5ee;
        border-radius:10px;
        color:#176b58;
    ">
        ✓ ${index + 1}. ${spots[id].name}
    </div>
`).join("") || "<p>目前尚未完成任何景點。</p>"}
<div class="tools">
    <button onclick="resetQueue()">
        ↻ 重新開始探索
    </button>
</div>
<details class="result">
    <summary>💡 Queue 資料結構小知識</summary>
    <p>
        Queue 就像排隊一樣，
        最先加入的景點會最先被完成。
    </p>
    <p>
        FIFO（First In First Out）：先進先出。
    </p>
    <p>Enqueue：將景點加入清單尾端。</p>
    <p>Dequeue：將第一個景點移出清單。</p>
    <p>Peek：查看下一個要探索的景點。</p>
</details>
        </div>
        `}
    `;
    if (collectionView === "trip") {
        renderTripMap();
    }
}
// ========================
// 統計與排序
// ========================
// 智慧行程自動規劃：使用現有 spots、itinerary。
let autoPlanIds = [];
function buildAutoPlan(data, region, type, count, direction) {
    // Decision Tree：地區 → 生態偏好 → 候選景點
    const tree = new Map();
    for (const s of data) {
        if (!tree.has(s.region)) tree.set(s.region, new Map());
        const branch = tree.get(s.region);
        if (!branch.has(s.type)) branch.set(s.type, []);
        branch.get(s.type).push(s);
    }
    const candidates = [];
    for (const [r, branch] of tree) {
        if (region !== '全部' && r !== region) continue;
        for (const [t, leaves] of branch) {
            if (type === '全部' || t === type) candidates.push(...leaves);
        }
    }
    // Insertion Sort：依緯度排列，不代表道路最短路徑。
    for (let i = 1; i < candidates.length; i++) {
        const key = candidates[i];
        let j = i - 1;
        while (j >= 0 && (direction === 'south' ? candidates[j].lat < key.lat : candidates[j].lat > key.lat)) {
            candidates[j + 1] = candidates[j--];
        }
        candidates[j + 1] = key;
    }
    return candidates.slice(0, count);
}
function plannerPage() {
    autoPlanIds = [];
    main.innerHTML = `<section class="eco-trip">
        <div class="card"><h2>🧭 智慧行程與路線規劃</h2><p>選擇旅遊需求，系統自動篩選景點、安排順序，並在景點路網上規劃整趟行程的路線。</p>
        <h3>STEP 1　設定旅遊需求</h3>
        <div class="grid">
        <label>旅遊地區<select id="apRegion">${opts(['全部', ...new Set(spots.map(s=>s.region))])}</select></label>
        <label>生態偏好<select id="apType">${opts(['全部', ...new Set(spots.map(s=>s.type))])}</select></label>
        <label>最多景點數<select id="apCount">${opts(['2','3','4','5','6','8','10'],'4')}</select></label>
        <label>旅遊方向<select id="apDirection"><option value="south">北到南</option><option value="north">南到北</option></select></label>
        </div><div class="tools"><button onclick="generateAutoPlan()">自動產生行程與路線</button></div></div>
        <div class="card" id="apResult"><h3>STEP 2　自動規劃結果</h3><p>請先設定旅遊需求。</p></div>
        <div class="card">
            <h3>STEP 3　行程路線規劃</h3>
            <p>依行程順序，逐段計算相鄰兩個景點之間的路徑，再串成整趟路線。</p>
            <div class="tools">
                <label for="trSource">路線來源</label>
                <select id="trSource" onchange="tripSourceChanged()">
                    <option value="plan">本次自動規劃結果</option>
                    <option value="trip">我的行程（旅遊管理中心）</option>
                </select>
                <label for="alg">規劃目標</label>
                <select id="alg" onchange="routeGoalChanged()">
                    <option value="Dijkstra">總距離最短（Dijkstra）</option>
                    <option value="BFS">轉接次數最少（BFS）</option>
                    <option value="DFS">深入探索連接關係（DFS）</option>
                </select>
                <select id="speed">
                    <option value="300">慢速展示</option>
                    <option value="120" selected>一般速度</option>
                    <option value="25">快速展示</option>
                </select>
            </div>
            <div class="tools">
                <button onclick="runTripRoute()">▶ 動畫展示行程路線</button>
                <button onclick="compareTripRoutes()">比較三種規劃結果</button>
                <button onclick="stopRun()">停止</button>
            </div>
            <p id="routeGoalNote" class="muted">${routeGoalText("Dijkstra")}</p>
        </div>
        <div class="card"><div id="graph"></div></div>
        <div class="result" id="out">產生行程後，系統會自動規劃路線並顯示在路網圖上。</div>
        <div id="comparison"></div>
        <details class="card">
            <summary>自訂起點與終點路線搜尋</summary>
            <p>不經過行程，直接查詢任兩個景點之間的路徑（使用上方的規劃目標與速度）。</p>
            <div class="tools">
                起點 <select id="a">${spotOptions(1)}</select>
                終點 <select id="b">${spotOptions(16)}</select>
                <button onclick="run()">搜尋路線</button>
                <button onclick="compareRoutes()">比較三種演算法</button>
            </div>
        </details>
    </section>`;
    draw([], []);
}
// ========================
// 行程路線整合：逐段規劃
// ========================
function tripRouteIds() {
    const source = $("trSource") ? $("trSource").value : "plan";
    return source === "trip" ? itinerary.toArray() : autoPlanIds;
}
function tripSourceChanged() {
    token++;
    $("comparison").innerHTML = "";
    showTripRoute($("alg").value);
}
// 將行程中相鄰景點逐段搜尋，再串成整趟路線
function planTripRoute(ids, algorithm) {
    const legs = [];
    const order = [];
    const path = [];
    let total = 0;
    let visited = 0;
    let edgeCount = 0;
    let ok = true;
    for (let i = 1; i < ids.length; i++) {
        const r = solve(ids[i - 1], ids[i], algorithm);
        legs.push({ from: ids[i - 1], to: ids[i], r });
        r.order.forEach(id => order.includes(id) || order.push(id));
        if (!r.path.length) { ok = false; continue; }
        path.push(...(path.length ? r.path.slice(1) : r.path));
        total += r.distance;
        visited += r.visited;
        edgeCount += r.edges;
    }
    return { legs, order, path, distance: total, visited, edges: edgeCount, ok };
}
function tripRouteText(algorithm, plan) {
    return "演算法：" + algorithm +
        "\n規劃目標：" + routeGoalText(algorithm) +
        "\n行程景點：" + (plan.legs.length + 1) + " 個（" + plan.legs.length + " 段）" +
        "\n總模擬距離：" + plan.distance.toFixed(1) + " km" +
        "\n景點間連線數：" + plan.edges +
        "\n累計拜訪節點：" + plan.visited +
        "\n\n各段路線：\n" +
        plan.legs.map((leg, i) =>
            "第 " + (i + 1) + " 段　" + spots[leg.from].name + " → " + spots[leg.to].name +
            "（" + (leg.r.path.length ? leg.r.distance.toFixed(1) + " km" : "無法到達") + "）\n　" +
            (leg.r.path.map(id => spots[id].name).join(" → ") || "無可通行路徑")
        ).join("\n");
}
function noTripMessage() {
    return $("trSource").value === "trip"
        ? "我的行程至少需要 2 個景點，請先到旅遊管理中心加入景點。"
        : "請先在 STEP 1 產生至少 2 個景點的行程。";
}
function showTripRoute(algorithm) {
    token++;
    const ids = tripRouteIds();
    if (ids.length < 2) {
        draw([], []);
        $("out").textContent = noTripMessage();
        return;
    }
    const plan = planTripRoute(ids, algorithm);
    draw(plan.order, plan.path);
    $("out").textContent = tripRouteText(algorithm, plan);
}
async function runTripRoute() {
    const currentToken = ++token;
    const ids = tripRouteIds();
    const algorithm = $("alg").value;
    const speed = Number($("speed").value);
    $("comparison").innerHTML = "";
    if (ids.length < 2) {
        $("out").textContent = noTripMessage();
        return;
    }
    const plan = planTripRoute(ids, algorithm);
    const seen = [];
    const done = [];
    for (let i = 0; i < plan.legs.length; i++) {
        const leg = plan.legs[i];
        for (const id of leg.r.order) {
            if (currentToken !== token) return;
            if (!seen.includes(id)) seen.push(id);
            draw(seen, done);
            $("out").textContent =
                algorithm + "　規劃第 " + (i + 1) + " / " + plan.legs.length + " 段：" +
                spots[leg.from].name + " → " + spots[leg.to].name +
                "\n目前拜訪：" + spots[id].name;
            await new Promise(resolve => setTimeout(resolve, speed));
        }
        done.push(...(done.length ? leg.r.path.slice(1) : leg.r.path));
        draw(seen, done);
    }
    if (currentToken !== token) return;
    draw(plan.order, plan.path);
    $("out").textContent = "規劃完成\n" + tripRouteText(algorithm, plan);
}
function compareTripRoutes() {
    token++;
    const ids = tripRouteIds();
    if (ids.length < 2) {
        $("out").textContent = noTripMessage();
        return;
    }
    $("comparison").innerHTML = `
        <h2>整趟行程：三種演算法比較</h2>
        <div class="grid">
            ${["Dijkstra", "BFS", "DFS"].map(alg => {
                const r = planTripRoute(ids, alg);
                return `
                    <div class="card">
                        <h3>${alg}</h3>
                        <p>${routeGoalText(alg)}</p>
                        <p>總模擬距離：<strong>${r.distance.toFixed(1)} km</strong></p>
                        <p>景點間連線數：${r.edges}</p>
                        <p>累計拜訪節點：${r.visited}</p>
                        <button onclick="showTripRoute('${alg}')">顯示此路線</button>
                    </div>
                `;
            }).join("")}
        </div>
    `;
    $("out").textContent = "整趟行程三種演算法比較完成";
}
function generateAutoPlan() {
    const selected = buildAutoPlan(spots, $('apRegion').value, $('apType').value, Number($('apCount').value), $('apDirection').value);
    autoPlanIds = selected.map(s=>s.id);
    const km = selected.reduce((sum,s,i)=>sum+(i?distance(selected[i-1],s):0),0);
    $('apResult').innerHTML = selected.length ? `<h3>STEP 2　自動規劃結果</h3><div class="grid"><div class="stat"><h2>${selected.length}</h2>推薦景點</div><div class="stat"><h2>${km.toFixed(1)} km</h2>累計直線距離</div></div>${selected.map((s,i)=>`<div class="eco-trip-row"><strong>${i+1}. ${s.name}</strong><div>${s.region}｜${s.type}<br>${s.description}</div></div>`).join('')}<p>累計距離為景點間直線距離；STEP 3 會依路網計算實際經過的路線。</p><div class="tools"><button onclick="saveAutoPlan(false)">合併至我的行程</button><button onclick="saveAutoPlan(true)">取代原有行程</button></div>` : '<h3>STEP 2　自動規劃結果</h3><p>沒有符合條件的景點，請調整需求。</p>';
    if ($("trSource")) $("trSource").value = "plan";
    if ($("comparison")) $("comparison").innerHTML = "";
    showTripRoute($("alg") ? $("alg").value : "Dijkstra");
}
function saveAutoPlan(replace) {
    if (!autoPlanIds.length) return;
    const apply = () => {
        const ids = [...new Set([...(replace?[]:itinerary.toArray()), ...autoPlanIds])];
        rebuildItinerary(ids);
        openCollection("trip");
    };
    if (replace) showConfirm("確定要用這次的規劃結果取代原有行程嗎？", apply);
    else apply();
}
function planMyTripRoute() {
    go(7);
    $("trSource").value = "trip";
    showTripRoute($("alg").value);
    $("graph").scrollIntoView({ behavior: "smooth" });
}
// ========================
// 網站主要控制
// ========================
function render() {
    destroyTripMap();
    destroyRouteMap();
    sortPause();
    renderNav();
    switch (page) {
        case 0:
            home();
            break;
        case 1:
            explore();
            break;
        case 2:
            showMap();
            break;
        case 3:
    ecoGuide();
    break;
        case 4:
            page = 7;
            renderNav();
            plannerPage();
            break;
        case 5:
            collection();
            break;
        case 6:
            quiz();
            break;
        case 7:
    plannerPage();
    break;
case 8:
    sortingPage();
    break;
    }
}
// ==========================
let ecoCategory = "全部";
let ecoCollected = new Set();
try {
    ecoCollected = new Set(
        JSON.parse(
            localStorage.getItem("ecoCollected") || "[]"
        )
    );
} catch (e) {
    ecoCollected = new Set();
}
// 建立新版圖鑑頁面
function ecoGuide() {
    const categories = [
        "全部",
        ...new Set(
            ecoSpecies.map(s => s.category)
        )
    ];
    ecoCategory = "全部";
    main.innerHTML = `
        <div class="eco-guide">
            <div class="eco-guide-banner">
                <h1>🌿 東部生態圖鑑</h1>
                <p>
                    認識東部的自然生態，
                    發現不同生物的生活秘密。
                </p>
                <p>
                    共 ${ecoSpecies.length} 筆生態圖鑑
                </p>
            </div>
            <div class="eco-collection">
                <h3>🏆 我的圖鑑蒐集進度</h3>
                <div id="ecoProgress"></div>
            </div>
            <input
                id="ecoSearch"
                class="eco-search"
                placeholder="🔍 搜尋生物名稱、棲息環境..."
                oninput="renderEcoSpecies()"
            >
            <div class="eco-categories">
                ${categories.map(c => `
                    <button
                        data-category="${c}"
                        onclick="changeEcoCategory('${c}')"
                    >
                        ${c}
                    </button>
                `).join("")}
                <button
                    data-category="已蒐集"
                    onclick="changeEcoCategory('已蒐集')"
                >
                    ⭐ 已蒐集
                </button>
            </div>
            <p id="ecoCount"></p>
            <div id="ecoSpeciesGrid"
                 class="eco-species-grid">
            </div>
            <div class="eco-note">
                <h3>🌱 生態觀察守則</h3>
                <p>不捕捉、不餵食、不干擾野生動物。</p>
                <p>觀察潮間帶時，應注意潮汐及海浪。</p>
                <p>圖鑑內容為生態教育資料，不代表每個景點都能觀察到這些生物。</p>
            </div>
        </div>
    `;
    renderEcoSpecies();
}
// 切換生物分類
function changeEcoCategory(category) {
    ecoCategory = category;
    renderEcoSpecies();
}
// 顯示圖鑑資料
function renderEcoSpecies() {
    const grid = document.getElementById(
        "ecoSpeciesGrid"
    );
    if (!grid) return;
    const keyword = document.getElementById(
        "ecoSearch"
    ).value.trim().toLowerCase();
    const filtered = ecoSpecies.filter(s => {
        const categoryMatch =
            ecoCategory === "全部" ||
            s.category === ecoCategory ||
            (
                ecoCategory === "已蒐集" &&
                ecoCollected.has(s.name)
            );
        const searchText = [
            s.name,
            s.english,
            s.category,
            s.habitat,
            s.description,
            s.fact
        ].join(" ").toLowerCase();
        return categoryMatch &&
            searchText.includes(keyword);
    });
    document.querySelectorAll(
        ".eco-categories button"
    ).forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === ecoCategory
        );
    });
    document.getElementById(
        "ecoCount"
    ).textContent =
        "目前顯示 " + filtered.length + " 筆生物資料";
    grid.innerHTML = filtered.map(s => `
        <article class="eco-species-card">
            ${photoFigure(speciesPhotos[s.name], s.name, "eco-species-cover eco-species-photo") ||
              `<div class="eco-species-cover"><span>${s.emoji}</span></div>`}
            <div class="eco-species-content">
                <span class="eco-tag">
                    ${s.category}
                </span>
                <h2>${s.name}</h2>
                <p class="eco-english">
                    ${s.english}
                </p>
                <p>
                    <strong>棲息環境：</strong>
                    ${s.habitat}
                </p>
                <p>
                    <strong>生物特色：</strong>
                    ${s.description}
                </p>
                <div class="eco-fact">
                    <strong>💡 生態冷知識</strong>
                    <p>${s.fact}</p>
                </div>
                <div class="eco-species-buttons">
                    <a
                        href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(s.english)}&title=Special:MediaSearch&type=image"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        📷 查看生物照片
                    </a>
                    <button
                        onclick="toggleEcoCollected(${s.id})"
                        class="${ecoCollected.has(s.name)
                            ? "eco-collected"
                            : ""}"
                    >
                        ${ecoCollected.has(s.name)
                            ? "✓ 已蒐集"
                            : "＋ 蒐集圖鑑"}
                    </button>
                </div>
            </div>
        </article>
    `).join("") || `
        <div class="eco-empty">
            找不到符合條件的生物。
        </div>
    `;
    updateEcoProgress();
}
// 蒐集或取消蒐集圖鑑
function toggleEcoCollected(id) {
    const name = ecoSpecies[id].name;
    if (ecoCollected.has(name)) {
        ecoCollected.delete(name);
    } else {
        ecoCollected.add(name);
    }
    try {
        localStorage.setItem(
            "ecoCollected",
            JSON.stringify([...ecoCollected])
        );
    } catch (e) {
        console.warn("無法儲存圖鑑紀錄");
    }
    renderEcoSpecies();
}
// 更新蒐集進度
function updateEcoProgress() {
    const total = ecoSpecies.length;
    const count = ecoSpecies.filter(
        s => ecoCollected.has(s.name)
    ).length;
    const percent = Math.round(
        count / total * 100
    );
    document.getElementById(
        "ecoProgress"
    ).innerHTML = `
        <div class="eco-progress-text">
            <strong>${count} / ${total} 筆</strong>
            <strong>${percent}%</strong>
        </div>
        <div class="eco-progress-bar">
            <div style="width:${percent}%"></div>
        </div>
        <p>
            還有 ${total - count} 筆圖鑑等待蒐集！
        </p>
    `;
}
// ===================================
// 智慧旅遊行程規劃
// ===================================
// 向上或向下移動景點
function moveTrip(index, direction) {
    const ids = itinerary.toArray();
    const target = index + direction;
    if (target < 0 || target >= ids.length) {
        return;
    }
    [ids[index], ids[target]] =
        [ids[target], ids[index]];
    rebuildItinerary(ids);
    render();
}
// 依照地理位置排序
function sortTrip(direction) {
    const ids = itinerary.toArray();
    // 使用 Insertion Sort 插入排序
    for (let i = 1; i < ids.length; i++) {
        const key = ids[i];
        let j = i - 1;
        while (
            j >= 0 &&
            (
                direction === "south"
                    ? spots[ids[j]].lat < spots[key].lat
                    : spots[ids[j]].lat > spots[key].lat
            )
        ) {
            ids[j + 1] = ids[j];
            j--;
        }
        ids[j + 1] = key;
    }
    rebuildItinerary(ids);
    render();
}
// 計算行程累計直線距離
function tripDistance() {
    const ids = itinerary.toArray();
    let total = 0;
    for (let i = 1; i < ids.length; i++) {
        total += distance(
            spots[ids[i - 1]],
            spots[ids[i]]
        );
    }
    return total;
}
// 清除全部行程
function clearTrip() {
    showConfirm("確定要清除全部旅遊行程嗎？", () => {
        rebuildItinerary([]);
        render();
        showToast("✓ 已清除全部行程");
    });
}
// =====================================
// 智慧旅遊行程地圖
// =====================================
// 清除舊的行程地圖
function destroyTripMap() {
    if (ecoTripMap) {
        ecoTripMap.remove();
        ecoTripMap = null;
    }
}
// 繪製行程地圖
function renderTripMap() {
    destroyTripMap();
    const container = $("ecoTripMap");
    if (!container) return;
    // 確認 Leaflet 已載入
    if (typeof L === "undefined") {
        container.textContent = "地圖載入失敗";
        return;
    }
    // 取得 Linked List 的行程資料
    const ids = itinerary.toArray();
    // 建立花東地圖
    ecoTripMap = L.map("ecoTripMap", {
        minZoom: 7,
        maxZoom: 19
    }).setView([23.45, 121.4], 9);
    // 載入 OpenStreetMap
    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    ).addTo(ecoTripMap);
    // 儲存所有行程景點座標
    const points = [];
    // 依照行程順序加入景點
    ids.forEach((id, index) => {
        const s = spots[id];
        if (!s) return;
        const position = [
            Number(s.lat),
            Number(s.lon)
        ];
        if (!position.every(Number.isFinite)) return;
        points.push(position);
        // 建立數字編號標記
        const icon = L.divIcon({
            className: "eco-trip-marker-wrapper",
            html: `
                <div class="eco-trip-marker">
                    ${index + 1}
                </div>
            `,
            iconSize: [34, 34],
            iconAnchor: [17, 17]
        });
        // 景點標記
        L.marker(position, { icon })
            .addTo(ecoTripMap)
            .bindPopup(`
                <strong>
                    第 ${index + 1} 站
                </strong>
                <h3>${s.name}</h3>
                <p>${s.region}｜${s.type}</p>
                <button onclick="detail(${id})">
                    景點詳細介紹
                </button>
            `);
    });
    // 繪製景點之間的連線
    if (points.length >= 2) {
        L.polyline(points, {
            color: "#176b58",
            weight: 5,
            opacity: 0.85
        }).addTo(ecoTripMap);
        // 自動縮放至完整行程
        ecoTripMap.fitBounds(points, {
            padding: [40, 40],
            maxZoom: 14
        });
    } else if (points.length === 1) {
        ecoTripMap.setView(points[0], 13);
    }
    // 加入比例尺
    L.control.scale({
        metric: true,
        imperial: false
    }).addTo(ecoTripMap);
    // 確保地圖尺寸正確
    requestAnimationFrame(() => {
        if (ecoTripMap && $("ecoTripMap")) {
            ecoTripMap.invalidateSize();
        }
    });
}
function card(s) {
    return `
        <div class="card tile">
            ${photoFigure(spotPhotos[s.name], s.name, "tile-cover tile-photo") ||
              '<div class="tile-cover">🌿</div>'}
            <div class="inside">
                <h3>${s.name}</h3>
                <span class="tag">
                    ${s.region}
                </span>
                <span class="tag">
                    ${s.type}
                </span>
                <p>${s.description || ""}</p>
                <div class="tools">
                    <button onclick="detail(${s.id})">
                        詳細介紹
                    </button>
                    <button onclick="toggle(${s.id})">
                        ${fav.has(s.id)
                            ? "♥ 已收藏"
                            : "♡ 收藏"}
                    </button>
                    <button onclick="add(${s.id})">
                        加入行程
                    </button>
                    <button onclick="openSpotMap(${s.id})">
                        查看地圖
                    </button>
                    <button onclick="enqueue(${s.id})">
                        加入探索佇列
                    </button>
                </div>
            </div>
        </div>
    `;
}

render();
