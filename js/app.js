const $ = id => document.getElementById(id);
const main = $("main");
const tabs = [
    "首頁",
    "景點探索",
    "真實地圖",
    "生物圖鑑",
    "路線演算法",
    "收藏與行程",
    "生態闖關",
    "智慧行程規劃",
    "排序演算法",
    "安全預警"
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
    const groups = [
        {
            name: "🏠 首頁",
            pages: [0]
        },
        {
            name: "🌿 生態探索",
            pages: [1, 2, 3, 6]
        },
        {
            name: "🧭 智慧旅遊",
            pages: [4, 5, 7, 8]
        },
        {
            name: "🛡️ 智慧防災",
            pages: [9]
        }
    ];
    const current = groups.find(g =>
        g.pages.includes(page)
    ) || groups[0];
    $("nav").innerHTML = `
        <div class="eco-main-nav">
            ${groups.map(g => `
                <button
                    class="eco-nav-btn
                    ${g === current ? "active" : ""}"
                    onclick="go(${g.pages[0]})">
                    ${g.name}
                </button>
            `).join("")}
        </div>
        ${current.pages.length > 1 ? `
            <div class="eco-sub-nav">
                ${current.pages.map(i => `
                    <button
                        class="${page === i ? "active" : ""}"
                        onclick="go(${i})">
                        ${tabs[i]}
                    </button>
                `).join("")}
            </div>
        ` : ""}
    `;
}
function home() {
    main.innerHTML = `
        <div class="eco-home">
            <!-- 首頁主視覺 -->
            <section class="eco-home-hero">
                <div class="eco-home-eyebrow">
                    EXPLORE EASTERN TAIWAN
                </div>
                <h1>
                    探索花東，<br>
                    從自然出發。
                </h1>
                <p>
                    結合生態教育、智慧旅遊與環境安全，
                    透過資料結構與演算法，
                    開啟不一樣的花東探索旅程。
                </p>
                <div class="eco-home-actions">
                    <button onclick="go(1)">
                        開始探索 →
                    </button>
                    <button onclick="go(2)">
                        開啟互動地圖
                    </button>
                </div>
                <div class="eco-home-tags">
                    <span>🌿 生態教育</span>
                    <span>🧭 智慧旅遊</span>
                    <span>🛡️ 環境安全</span>
                </div>
            </section>
            <!-- 動態資料統計 -->
            <div class="eco-home-stats">
                <div>
                    <span>📍</span>
                    <strong>${spots.length}</strong>
                    <p>花東探索景點</p>
                </div>
                <div>
                    <span>🐢</span>
                    <strong>${ecoSpecies.length}</strong>
                    <p>生物圖鑑資料</p>
                </div>
                <div>
                    <span>🎯</span>
                    <strong>${questions.length}</strong>
                    <p>生態闖關題庫</p>
                </div>
                <div>
                    <span>💚</span>
                    <strong>${fav.size}</strong>
                    <p>我的收藏景點</p>
                </div>
            </div>
            <!-- 三大核心主題 -->
            <div class="eco-section-title">
                <small>DISCOVER YOUR JOURNEY</small>
                <h2>選擇你的探索方式</h2>
                <p>
                    三大核心主題，帶你認識不一樣的花東。
                </p>
            </div>
            <div class="eco-theme-grid">
                <!-- 生態探索 -->
                <article class="eco-theme-card">
                    <div class="eco-theme-cover eco-cover-nature">
                        <span>01 / ECO EXPLORATION</span>
                        <div>🌿</div>
                    </div>
                    <div class="eco-theme-body">
                        <h2>生態探索</h2>
                        <p>
                            認識花東自然景觀、生物多樣性
                            與生態保育知識。
                        </p>
                        <div class="eco-theme-links">
                            <button onclick="go(1)">
                                📍 景點探索
                            </button>
                            <button onclick="go(2)">
                                🗺️ 真實地圖
                            </button>
                            <button onclick="go(3)">
                                🐢 生物圖鑑
                            </button>
                            <button onclick="go(6)">
                                🎯 生態闖關
                            </button>
                        </div>
                        <button class="eco-theme-enter"
                                onclick="go(1)">
                            開始探索 →
                        </button>
                    </div>
                </article>
                <!-- 智慧旅遊 -->
                <article class="eco-theme-card">
                    <div class="eco-theme-cover eco-cover-travel">
                        <span>02 / SMART TRAVEL</span>
                        <div>🧭</div>
                    </div>
                    <div class="eco-theme-body">
                        <h2>智慧旅遊</h2>
                        <p>
                            運用資料結構與演算法，
                            建立個人化探索行程。
                        </p>
                        <div class="eco-theme-links">
                            <button onclick="go(4)">
                                🧭 路線演算法
                            </button>
                            <button onclick="go(5)">
                                💚 收藏與行程
                            </button>
                            <button onclick="go(7)">
                                🧭 智慧行程規劃
                            </button>
                            <button onclick="go(8)">
                                🔢 排序演算法
                            </button>
                        </div>
                        <button class="eco-theme-enter"
                                onclick="go(4)">
                            規劃旅程 →
                        </button>
                    </div>
                </article>
                <!-- 智慧防災 -->
                <article class="eco-theme-card">
                    <div class="eco-theme-cover eco-cover-safety">
                        <span>03 / SMART SAFETY</span>
                        <div>🛡️</div>
                    </div>
                    <div class="eco-theme-body">
                        <h2>智慧防災</h2>
                        <p>
                            認識花東潛在環境風險，
                            學習防災知識與演算法應用。
                        </p>
                        <div class="eco-theme-links">
                            <button onclick="go(9)">
                                ⚠️ 危險地帶
                            </button>
                            <button onclick="go(9)">
                                🗺️ 風險地圖
                            </button>
                            <button onclick="go(9)">
                                🌊 災害模擬
                            </button>
                            <button onclick="go(9)">
                                💻 防災演算法
                            </button>
                        </div>
                        <button class="eco-theme-enter"
                                onclick="go(9)">
                            進入安全中心 →
                        </button>
                    </div>
                </article>
            </div>
            <!-- 精選景點 -->
            <div class="eco-section-title">
                <small>FEATURED DESTINATIONS</small>
                <h2>精選探索景點</h2>
                <p>
                    從山脈到海岸，發現花東的自然之美。
                </p>
            </div>
            <div class="grid">
                ${[1, 6, 16, 17, 20, 29]
                    .filter(i => spots[i])
                    .map(i => card(spots[i]))
                    .join("")}
            </div>
            <div class="eco-home-more">
                <button onclick="go(1)">
                    查看所有探索景點 →
                </button>
            </div>

            <p class="eco-home-notice">
                本平台為資料結構課程專題，
                地理範圍限定花蓮縣與臺東縣。
                路線及災害模擬僅供教學使用，
                不作為實際導航或災害預測依據。
            </p>
        </div>
    `;
}
// ========================
// 景點探索
// ========================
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
            <div class="tile-cover">
                ${icons[s.type] || "🌿"}
            </div>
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
function add(id) {
    if (!spots[id]) return;
    itinerary.append(id);
    saveItinerary();
    if (page === 5 && !historyStack.length) {
        render();
    } else {
        alert("已加入行程：" + spots[id].name);
    }
}
function removeTrip(index) {
    itinerary.remove(index);
    saveItinerary();
    render();
}
function enqueue(id) {
    queue.push(id);
    alert("已加入待探索：" + spots[id].name);
    if (page === 5 && !historyStack.length) {
        render();
    }
}
function dequeue() {
    if (!queue.length) {
        alert("目前沒有待探索景點");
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
    if (!confirm("確定要清除所有探索紀錄嗎？")) {
        return;
    }
    queue.length = 0;
    completedQueue.length = 0;
    render();
}
// ========================
// 路線演算法頁面
// ========================
function routePage() {
    main.innerHTML = `
        <h2>🧭 智慧路線規劃</h2>
        <p>選擇出發景點、目的地及規劃目標，系統將自動搜尋教學路網中的路徑。</p>
        <div class="card">
            <h3>選擇起點與終點</h3>
            <div class="tools">
                起點
                <select id="a">${spotOptions(1)}</select>
                終點
                <select id="b">${spotOptions(16)}</select>
            </div>
            <div class="tools">
                <label for="alg">規劃目標</label>
                <select id="alg" onchange="routeGoalChanged()">
                    <option value="Dijkstra">總距離最短（Dijkstra）</option>
                    <option value="BFS">轉接次數最少（BFS）</option>
                    <option value="DFS">深入探索連接關係（DFS）</option>
                </select>
                <select id="speed">
                    <option value="500">慢速展示</option>
                    <option value="180" selected>一般速度</option>
                    <option value="30">快速展示</option>
                </select>
                <button onclick="run()">自動規劃路線</button>
                <button onclick="compareRoutes()">
                    比較三種規劃結果
                </button>
                <button onclick="stopRun()">停止</button>
            </div>
            <p id="routeGoalNote" class="muted">${routeGoalText("Dijkstra")}</p>
        </div>
        <div class="card">
            <div id="graph"></div>
            <p>
                🟢 未拜訪節點
                🟠 已拜訪節點
                紅線：搜尋結果
            </p>
        </div>
        <div class="result" id="out">請設定起點、終點與規劃目標，再按下自動規劃路線</div>
        <div id="comparison"></div>
        <div class="card">
            <h3>演算法說明</h3>
            <p>Dijkstra：尋找權重總和最小的路徑。</p>
            <p>BFS：使用 Queue，尋找邊數最少的路徑。</p>
            <p>DFS：使用 Stack，優先深入探索節點。</p>
            <small class="muted">
                距離為教學圖形的直線距離權重，
                不是實際道路距離。
            </small>
        </div>
    `;
    draw([], []);
}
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
    $("out").textContent = "規劃目標已更新，請重新規劃路線。";
    draw([], []);
}
// ========================
// Graph 視覺化
// ========================
function draw(order = [], path = []) {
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
                    <text
                        x="${x}"
                        y="${y + 4}"
                        text-anchor="middle"
                        font-size="11"
                        font-weight="bold"
                        fill="white"
                        pointer-events="none"
                    >
                        ${index + 1}
                    </text>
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
                    alert(spots[index].name);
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
    <p>調整景點順序，系統會自動更新距離、地圖與風險分析。<button onclick="go(7)">自動規劃新行程</button></p>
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
<h3>🛡️ 行程環境風險分析</h3>
<p>
    根據目前的旅遊行程，
    自動查詢各景點的環境風險與安全建議。
</p>
<div id="ecoTripHazards"></div>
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
        renderTripHazards();
    }
}
// ========================
// 統計與排序
// ========================
// 智慧行程自動規劃：使用現有 spots、itinerary、safetyHazards。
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
        <div class="card"><h2>🧭 智慧行程自動規劃</h2><p>選擇旅遊需求，系統自動篩選景點、安排順序並比對環境風險資料。</p>
        <div class="grid">
        <label>旅遊地區<select id="apRegion">${opts(['全部', ...new Set(spots.map(s=>s.region))])}</select></label>
        <label>生態偏好<select id="apType">${opts(['全部', ...new Set(spots.map(s=>s.type))])}</select></label>
        <label>最多景點數<select id="apCount">${opts(['2','3','4','5','6','8','10'],'4')}</select></label>
        <label>旅遊方向<select id="apDirection"><option value="south">北到南</option><option value="north">南到北</option></select></label>
        </div><div class="tools"><button onclick="generateAutoPlan()">自動產生行程</button></div></div>
        <div class="card" id="apResult">請先設定旅遊需求。</div>
        <div class="card"><h3>🔍 景點搜尋效率挑戰</h3><p>選擇同一個景點，比較三種搜尋方式。</p><select id="apSearch">${spotOptions()}</select><button onclick="autoSearchCompare()">開始比較</button><div id="apSearchResult"></div></div>
        <details class="card"><summary>系統使用的資料結構與演算法</summary><p>階層式條件樹：依地區及生態類型取得候選景點。Insertion Sort：依緯度排序。Hash Map：比對風險資料。Set：合併行程時去除重複景點。Linked List：儲存正式行程。</p></details>
    </section>`;
}
function generateAutoPlan() {
    const selected = buildAutoPlan(spots, $('apRegion').value, $('apType').value, Number($('apCount').value), $('apDirection').value);
    autoPlanIds = selected.map(s=>s.id);
    const hazards = new Map((typeof safetyHazards === 'undefined' ? [] : safetyHazards).map(h=>[h.name,h]));
    const aliases = new Map([['太魯閣','太魯閣周邊'],['馬太鞍溪','馬太鞍溪周邊'],['富山漁業資源保育區','富山保育區'],['小野柳風景區','小野柳'],['加路蘭遊憩區','加路蘭'],['磯崎海水浴場','磯崎海岸']]);
    const rows = selected.map(s=>({s,h:hazards.get(aliases.get(s.name)||s.name)}));
    const km = selected.reduce((sum,s,i)=>sum+(i?distance(selected[i-1],s):0),0);
    $('apResult').innerHTML = rows.length ? `<h3>自動規劃結果</h3><div class="grid"><div class="stat"><h2>${rows.length}</h2>推薦景點</div><div class="stat"><h2>${km.toFixed(1)} km</h2>累計直線距離</div><div class="stat"><h2>${rows.filter(x=>x.h&&x.h.score>=80).length}</h2>高分風險案例</div></div>${rows.map(({s,h},i)=>`<div class="eco-trip-row"><strong>${i+1}. ${s.name}</strong><div>${s.region}｜${s.type}<br>${h?`${h.type}｜教學風險 ${h.score} 分<br>${h.advice}`:'尚無風險資料（不代表安全）'}</div></div>`).join('')}<p>未評估：${rows.filter(x=>!x.h).length} 個景點。排序與距離不是實際道路導航，風險資料不是即時警報。</p><div class="tools"><button onclick="saveAutoPlan(false)">合併至我的行程</button><button onclick="saveAutoPlan(true)">取代原有行程</button></div>` : '<p>沒有符合條件的景點，請調整需求。</p>';
}
function saveAutoPlan(replace) {
    if (!autoPlanIds.length) return;
    if (replace && !confirm('確定取代原有行程？')) return;
    const ids = [...new Set([...(replace?[]:itinerary.toArray()), ...autoPlanIds])];
    rebuildItinerary(ids);
    openCollection("trip");
}
function autoSearchCompare() {
    const key = spots[Number($('apSearch').value)].name;
    const results = [['Linear Search',linearSearch(key),'比較次數'],['Binary Search',binarySearch(key),'比較次數'],['Hash Map',hashSearch(key),'查詢呼叫次數']];
    $('apSearchResult').innerHTML = results.map(([name,r,unit])=>`<p><strong>${name}</strong>：${r.result?r.result.name:'找不到'}｜${unit} ${r.steps.length}</p><div class="bar-track"><div class="bar" style="width:${Math.min(100,r.steps.length/spots.length*100)}%"></div></div>`).join('')+'<small>Binary Search 需要預先排序；Map 呼叫次數與比較次數不是相同的成本指標。</small>';
}

function search(kind) {
    const key = $("key").value.trim();
    if (!key) {
        $("found").textContent = "請先輸入完整景點名稱";
        return;
    }
    const r =
        kind === "linear" ? linearSearch(key) :
        kind === "binary" ? binarySearch(key) :
                            hashSearch(key);
    const complexity =
        kind === "linear" ? "O(n)" :
        kind === "binary" ? "O(log n)，不含預先排序" :
        "一般雜湊表平均 O(1) 的概念";
    $("found").textContent =
        "搜尋結果：" +
        (r.result
            ? r.result.name + "｜" + r.result.region +
              "｜" + r.result.type
            : "找不到景點") +
        "\n" +
        (kind === "hash" ? "Map 呼叫次數：" : "比較次數：") +
        r.steps.length +
        "\n時間複雜度：" + complexity +
        "\n\n搜尋過程：\n" +
        r.steps.join(" → ");
}
// ========================
// 網站主要控制
// ========================
function render() {
    destroyTripMap();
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
            routePage();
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
case 9:
    safetyPage();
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
            <div class="eco-species-cover">
                <span>${s.emoji}</span>
            </div>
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
    if (!confirm("確定要清除全部旅遊行程嗎？")) {
        return;
    }
    rebuildItinerary([]);
    render();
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
// =====================================
// 智慧旅遊行程環境風險分析
// =====================================
function renderTripHazards() {
    const container = $("ecoTripHazards");
    if (!container) return;
    // 確認防災資料已載入
    if (typeof safetyHazards === "undefined") {
        container.innerHTML =
            "<p>環境風險資料尚未載入。</p>";
        return;
    }
    // 取得 Linked List 行程
    const ids = itinerary.toArray();
    // 如果沒有旅遊行程
    if (ids.length === 0) {
        container.innerHTML = `
            <div class="eco-risk-empty">
                尚未加入景點，請先建立旅遊行程。
            </div>
        `;
        return;
    }
    // 建立 Hash Map
    // 使用景點名稱作為 Key
    const hazardMap = new Map(
        safetyHazards.map(h => [h.name, h])
    );
    // 處理不同資料中的景點名稱
    const aliases = new Map([
        ["太魯閣", "太魯閣周邊"],
        ["馬太鞍溪", "馬太鞍溪周邊"],
        ["富山漁業資源保育區", "富山保育區"],
        ["小野柳風景區", "小野柳"],
        ["加路蘭遊憩區", "加路蘭"],
        ["磯崎海水浴場", "磯崎海岸"]
    ]);
    // 查詢每個行程景點的風險資料
    const results = ids.map((id, index) => {
        const spot = spots[id];
        if (!spot) return null;
        const name =
            aliases.get(spot.name) || spot.name;
        const hazard =
            hazardMap.get(name) || null;
        return {
            index: index + 1,
            spot: spot,
            hazard: hazard
        };
    }).filter(Boolean);
    // 統計已有資料的景點數量
    const matched = results.filter(
        item => item.hazard !== null
    );
    // 統計尚無資料的景點數量
    const unknown = results.length - matched.length;
    // 使用 Set 儲存不重複的風險類型
    const riskTypes = new Set(
        matched.map(item => item.hazard.type)
    );
    // 產生風險分析畫面
    container.innerHTML = `
        <div class="eco-risk-stats">
            <div>
                <strong>${results.length}</strong>
                <span>行程景點</span>
            </div>
            <div>
                <strong>${matched.length}</strong>
                <span>已有風險資料</span>
            </div>
            <div>
                <strong>${unknown}</strong>
                <span>尚無資料</span>
            </div>
        </div>
        <div class="eco-risk-types">
            <strong>環境風險類型：</strong>
            ${[...riskTypes].map(type => `
                <span>${type}</span>
            `).join("") || "尚無對應資料"}
        </div>
        ${results.map(item => {
            const s = item.spot;
            const h = item.hazard;
            // 找不到風險資料
            if (!h) {
                return `
                    <div class="eco-risk-card">
                        <h3>
                            ${item.index}. ${s.name}
                        </h3>
                        <span class="eco-risk-unknown">
                            尚無風險資料
                        </span>
                        <p>
                            目前資料庫尚未收錄此景點，
                            不代表沒有環境風險。
                        </p>
                    </div>
                `;
            }
            // 依照教學分數區分等級
            const level = h.score >= 80
                ? "高"
                : h.score >= 60
                    ? "中"
                    : "較低";
            const color = h.score >= 80
                ? "#b93838"
                : h.score >= 60
                    ? "#d99a35"
                    : "#176b58";
            return `
                <div class="eco-risk-card"
                     style="border-left:5px solid ${color}">
                    <div class="eco-risk-heading">
                        <h3>
                            ${item.index}. ${s.name}
                        </h3>
                        <strong style="color:${color}">
                            ${level}（教學）
                        </strong>
                    </div>
                    <p>
                        ⚠️ ${h.type}
                    </p>
                    <div class="eco-risk-track">
                        <div class="eco-risk-fill"
                             style="
                                width:${h.score}%;
                                background:${color};
                             ">
                        </div>
                    </div>
                    <small>
                        教學分數：${h.score} / 100
                    </small>
                    <div class="eco-risk-advice">
                        💡 ${h.advice}
                    </div>
                </div>
            `;
        }).join("")}
        <div class="eco-risk-warning">
            本分析使用環境風險教學案例，
            並非即時災害預警或官方風險評估。
            出發前請查詢最新官方資訊。
        </div>
        <div class="tools">
            <button onclick="go(9)">
                前往智慧防災中心
            </button>
            <a href="https://www.cwa.gov.tw/"
               target="_blank"
               rel="noopener noreferrer">
                中央氣象署
            </a>
            <a href="https://www.thb.gov.tw/"
               target="_blank"
               rel="noopener noreferrer">
                公路局
            </a>
        </div>
    `;
}
function card(s) {
    return `
        <div class="card tile">
            <div class="tile-cover">
                🌿
            </div>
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
