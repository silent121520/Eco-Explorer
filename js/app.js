
// ========================
// 全域變數
// ========================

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
    "統計與排序"
];

let page = 0;
let completedQueue = [];
let token = 0;

let spotKeyword = "";
let selectedRegion = "全部";
let selectedType = "全部";

let speciesKeyword = "";
let speciesCategory = "全部";

// ========================
// 網站共用功能
// ========================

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

// ========================
// 頁面切換
// ========================

function go(i) {

    token++;

    destroyMap();

    historyStack = [];

    page = i;

    render();

    window.scrollTo(0, 0);
}

function renderNav() {

    $("nav").innerHTML = tabs.map((name, i) => `
        <button class="${page === i ? "active" : ""}"
                onclick="go(${i})">
            ${name}
        </button>
    `).join("");
}

// ========================
// 景點卡片
// ========================

function card(s) {

    return `
        <article class="card tile">

            <div class="tile-cover">
                ${icons[s.type] || "🌿"}
            </div>

            <div class="inside">

                <span class="tag">
                    ${s.region} · ${s.type}
                </span>

                <h3>${s.name}</h3>

                <p>${s.description}</p>

                <div class="tools">

                    <button onclick="detail(${s.id})">
                        詳細資料
                    </button>

                    <button onclick="toggle(${s.id})">
                        ${fav.has(s.id) ? "♥ 已收藏" : "♡ 收藏"}
                    </button>

                    <button onclick="add(${s.id})">
                        ＋行程
                    </button>

                </div>

                <a target="_blank" rel="noopener"
                   href="${photoLink(s.name)}">
                    查找實景照片 ↗
                </a>

            </div>

        </article>
    `;
}

// ========================
// 首頁
// ========================

function home() {

    main.innerHTML = `
        <div class="hero">

            <small>探索・學習・保育</small>

            <h2>沿著東海岸，<br>發現自然之美</h2>

            <p>
                結合花蓮與台東生態景點、
                生物圖鑑及資料結構演算法。
            </p>

            <div class="tools">

                <button onclick="go(1)">
                    開始探索 →
                </button>

                <button onclick="go(2)">
                    開啟生態地圖
                </button>

            </div>

        </div>

        <div class="grid">

            <div class="card stat">
                <h2>${spots.length}</h2>
                東部探索景點
            </div>

            <div class="card stat">
                <h2>${species.length}</h2>
                生物圖鑑
            </div>

            <div class="card stat">
                <h2>${questions.length}</h2>
                生態闖關題目
            </div>

            <div class="card stat">
                <h2>${fav.size}</h2>
                我的收藏
            </div>

        </div>

        <h2>精選探索景點</h2>

        <div class="grid">
            ${[1, 6, 16, 17, 20, 29]
                .filter(i => spots[i])
                .map(i => card(spots[i]))
                .join("")}
        </div>

        <div class="card">

            <h2>認識資料結構與演算法</h2>

            <p>
                透過景點資料學習 Array、Stack、Queue、
                Linked List、Tree、Graph、Map、Set，
                以及搜尋與排序演算法。
            </p>

            <button onclick="go(4)">
                進入路線演算法實驗室
            </button>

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

    itinerary.append(id);

    if (page === 5 && !historyStack.length) {
        render();
    } else {
        alert("已加入行程：" + spots[id].name);
    }
}

function removeTrip(index) {

    itinerary.remove(index);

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
// 生物圖鑑
// ========================

function guide() {

    main.innerHTML = `
        <h2>🐢 東部生物圖鑑</h2>

        <p>認識潮間帶、海洋生物、海岸植物及鳥類。</p>

        <p class="muted">
            本圖鑑為教學示例，不代表實際景點物種調查紀錄。
        </p>

        <div class="tools">

            <input id="sq"
                   placeholder="搜尋生物"
                   oninput="filterSpecies()">

            <select id="sc" onchange="filterSpecies()">
                ${opts(["全部", ...groups], speciesCategory)}
            </select>

        </div>

        <p id="speciesCount"></p>

        <div class="grid" id="sg"></div>
    `;

    $("sq").value = speciesKeyword;

    filterSpecies();
}

function filterSpecies() {

    speciesKeyword = $("sq").value.trim();
    speciesCategory = $("sc").value;

    const result = species.filter(s =>
        (s[0].includes(speciesKeyword) ||
         s[2].includes(speciesKeyword)) &&
        (speciesCategory === "全部" ||
         s[1] === speciesCategory)
    );

    $("speciesCount").textContent =
        "共找到 " + result.length + " 種生物資料";

    $("sg").innerHTML = result.map(s => `
        <article class="card tile">

            <div class="tile-cover">${s[3]}</div>

            <div class="inside">

                <span class="tag">${s[1]}</span>

                <h3>${s[0]}</h3>

                <p>${s[2]}</p>

                <a target="_blank" rel="noopener"
                   href="${photoLink(s[0])}">
                    查看物種照片 ↗
                </a>

            </div>

        </article>
    `).join("") || '<p>找不到符合的生物</p>';
}

// ========================
// 路線演算法頁面
// ========================

function routePage() {

    main.innerHTML = `
        <h2>🧭 Graph 路線演算法實驗室</h2>

        <p>將景點視為 Node，景點間的連線視為 Edge。</p>

        <div class="card">

            <h3>選擇起點與終點</h3>

            <div class="tools">

                起點
                <select id="a">${spotOptions(1)}</select>

                終點
                <select id="b">${spotOptions(16)}</select>

            </div>

            <div class="tools">

                <select id="alg">
                    ${opts(["Dijkstra", "BFS", "DFS"])}
                </select>

                <select id="speed">
                    <option value="500">慢速展示</option>
                    <option value="180" selected>一般速度</option>
                    <option value="30">快速展示</option>
                </select>

                <button onclick="run()">開始動態搜尋</button>

                <button onclick="compareRoutes()">
                    比較三種演算法
                </button>

                <button onclick="stopRun()">停止</button>

            </div>

        </div>

        <div class="card">

            <div id="graph"></div>

            <p>
                🟢 未拜訪節點　
                🟠 已拜訪節點　
                紅線：搜尋結果
            </p>

        </div>

        <div class="result" id="out">等待搜尋</div>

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

// ========================
// Graph 視覺化
// ========================

function draw(order, path = []) {

    if (!$("graph")) return;

    const xy = s => [
        50 + (s.lon - 120.9) * 430,
        40 + (24.25 - s.lat) * 380
    ];

    $("graph").innerHTML = `
        <svg viewBox="0 0 550 670"
             style="width:100%;max-height:670px">

            ${edges.map(([a, b]) => {

                const [x, y] = xy(spots[a]);
                const [u, v] = xy(spots[b]);

                return `
                    <line x1="${x}" y1="${y}"
                          x2="${u}" y2="${v}"
                          stroke="#b5cfc2"
                          stroke-width="1.5"/>
                `;

            }).join("")}

            ${path.slice(1).map((b, i) => {

                const [x, y] = xy(spots[path[i]]);
                const [u, v] = xy(spots[b]);

                return `
                    <line x1="${x}" y1="${y}"
                          x2="${u}" y2="${v}"
                          stroke="#e74c3c"
                          stroke-width="5"/>
                `;

            }).join("")}

            ${spots.map(s => {

                const [x, y] = xy(s);

                return `
                    <circle cx="${x}" cy="${y}" r="7"
                            stroke="white"
                            fill="${order.includes(s.id)
                                ? "#e49a46" : "#176b58"}">

                        <title>${s.name}</title>

                    </circle>

                    <text x="${x + 10}" y="${y + 3}"
                          font-size="9" fill="#173d35">
                        ${s.name}
                    </text>
                `;

            }).join("")}

        </svg>
    `;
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
        "\n搜尋完成" +
        "\n拜訪節點：" + result.visited +
        "\n路徑邊數：" + result.edges +
        "\n模擬距離：" + result.distance.toFixed(1) + " km" +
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

                        <p>拜訪節點：${r.visited}</p>

                        <p>路徑邊數：${r.edges}</p>

                        <p>模擬距離：${r.distance.toFixed(1)} km</p>

                        <p>
                            ${r.path.map(id =>
                                spots[id].name
                            ).join(" → ")}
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
        r.path.map(id => spots[id].name).join(" → ") +
        "\n模擬距離：" + r.distance.toFixed(1) + " km";
}

// ========================
// 收藏與自訂行程
// ========================

function collection() {

    const trip = itinerary.toArray();

    main.innerHTML = `
        <h2>♥ 我的收藏</h2>

        <div class="grid">

            ${[...fav]
                .filter(id => spots[id])
                .map(id => card(spots[id]))
                .join("") || '<p>尚無收藏景點</p>'}

        </div>

        <div class="card">

            <h2>Linked List 自訂旅遊行程</h2>

            <p>每個景點是一個 Node，透過 next 連接。</p>

           
${trip.map(id => `
    <span class="node">${spots[id].name}</span>
`).join(" → ") || "<p>尚未加入景點</p>"}

            <h3>行程內容</h3>

            ${trip.map((id, index) => `
                <div class="tools">

                    ${index + 1}. ${spots[id].name}

                    <button onclick="removeTrip(${index})">
                        移除節點
                    </button>

                </div>
            `).join("") || '<p>尚未建立行程</p>'}

            <div class="tools">

                <select id="addSpot">
                    ${spotOptions()}
                </select>

                <button onclick="add(Number($('addSpot').value))">
                    新增行程節點
                </button>

            </div>

            <p>目前節點數量：${itinerary.size}</p>

        </div>

        <div class="card">

    
<h2>🌿 我的待探索清單（Queue）</h2>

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

<div class="result">

    <strong>💡 資料結構小知識</strong>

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

</div>

        </div>
    `;
}

// ========================
// 統計與排序
// ========================

function stats() {

    main.innerHTML = `
        <h2>📊 資料結構與演算法實驗室</h2>

        <div class="grid">

            <div class="card stat">
                <h2>${spots.length}</h2>
                景點數量
            </div>

            <div class="card stat">
                <h2>${species.length}</h2>
                生物數量
            </div>

            <div class="card stat">
                <h2>${fav.size}</h2>
                收藏數量
            </div>

            <div class="card stat">
                <h2>${edges.length}</h2>
                Graph 邊線數量
            </div>

        </div>

        <div class="card">

            <h3>互動資料統計</h3>

            <select id="chartType" onchange="chart()">
                ${opts(["生物分類", "景點類型", "地區"])}
            </select>

            <div id="bars"></div>

        </div>

        <div class="card">

            <h3>Tree 生物分類樹</h3>

            ${renderTree(speciesTree)}

        </div>

        <div class="card">

            <h3>Sorting 排序演算法</h3>

            <div class="tools">

                <button onclick="sort('bubble')">
                    Bubble Sort
                </button>

                <button onclick="sort('insertion')">
                    Insertion Sort
                </button>

                <button onclick="compareSort()">
                    比較兩種排序
                </button>

            </div>

            <div class="result" id="sorted">等待排序</div>

        </div>

        <div class="card">

            <h3>Searching 搜尋演算法</h3>

            <input id="key" placeholder="輸入完整景點名稱">

            <div class="tools">

                <button onclick="search('linear')">
                    Linear Search
                </button>

                <button onclick="search('binary')">
                    Binary Search
                </button>

                <button onclick="search('hash')">
                    Hash Map 查詢
                </button>

            </div>

            <div class="result" id="found">等待搜尋</div>

        </div>
    `;

    chart();
}

function chart() {

    const type = $("chartType").value;

    const labels =
        type === "生物分類" ? groups :
        type === "景點類型" ? types :
        ["花蓮", "台東"];

    const total =
        type === "生物分類" ? species.length : spots.length;

    $("bars").innerHTML = labels.map(label => {

        const count = type === "生物分類"
            ? species.filter(s => s[1] === label).length
            : spots.filter(s =>
                (type === "景點類型" ? s.type : s.region)
                === label
            ).length;

        const percent = total ? count / total * 100 : 0;

        return `
            <p>${label}：${count} 筆（${percent.toFixed(1)}%）</p>

            <div class="bar-track">

                <div class="bar" style="width:${percent}%"></div>

            </div>
        `;

    }).join("");
}

function sort(kind) {

    const values = spots.map(s => s.name);

    const result = kind === "bubble"
        ? bubbleSort(values)
        : insertionSort(values);

    $("sorted").textContent =
        (kind === "bubble" ? "Bubble Sort" : "Insertion Sort") +
        "\n比較次數：" + result.comparisons +
        "\n" + (kind === "bubble" ? "交換" : "位移") +
        "次數：" + result.moves +
        "\n\n排序結果：\n" +
        result.data.join(" → ");
}

function compareSort() {

    const values = spots.map(s => s.name);

    const b = bubbleSort(values);
    const i = insertionSort(values);

    $("sorted").textContent =
        "Bubble Sort\n" +
        "比較：" + b.comparisons + " 次\n" +
        "交換：" + b.moves + " 次\n\n" +
        "Insertion Sort\n" +
        "比較：" + i.comparisons + " 次\n" +
        "位移：" + i.moves + " 次\n\n" +
        "兩者最壞時間複雜度皆為 O(n²)。\n" +
        "交換與位移是不同操作，不直接等同執行時間。";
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
            guide();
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
    stats();
    mountSortLab();
    break;
    }
}

// 啟動網站

render();

// ========================
// Sorting 排序演算法實驗室
// ========================

let sortFrames = [];
let sortStep = 0;
let sortTimer = null;
let sortSample = [];

// 建立排序操作介面

function sortLabHTML() {

    return `
        <section class="sort-lab">

            <h2>📊 Sorting 排序演算法實驗室</h2>

            <div class="sort-intro">

                <h3>為什麼需要排序？</h3>

                <p>
                    假設你想從台東一路玩到花蓮，
                    就可以利用景點緯度進行排序，
                    讓景點依照地理位置排列。
                </p>

                <p>
                    緯度越大代表位置越偏北，
                    緯度越小代表位置越偏南。
                </p>

                <small>
                    此功能為地理位置排序教學，
                    並非實際道路導航。
                </small>

            </div>

            <div class="sort-controls">

                <label>排序演算法</label>

                <select id="sortMethod"
                        onchange="resetSortLab()">

                    <option value="bubble">
                        Bubble Sort 氣泡排序
                    </option>

                    <option value="insertion">
                        Insertion Sort 插入排序
                    </option>

                </select>

                <label>排序方向</label>

                <select id="sortDirection"
                        onchange="resetSortLab()">

                    <option value="asc">
                        南 → 北（緯度小到大）
                    </option>

                    <option value="desc">
                        北 → 南（緯度大到小）
                    </option>

                </select>

                <label>景點數量</label>

                <select id="sortCount"
                        onchange="shuffleSortLab()">

                    <option value="5">5 個景點</option>
                    <option value="8">8 個景點</option>
                    <option value="10">10 個景點</option>
                    <option value="30">全部景點</option>

                </select>

            </div>

            <div class="sort-controls">

                <label>播放速度</label>

                <select id="sortSpeed"
                        onchange="changeSortSpeed()">

                    <option value="1200">慢速</option>
                    <option value="600" selected>一般</option>
                    <option value="150">快速</option>

                </select>

                <button onclick="shuffleSortLab()">
                    🔀 隨機排列
                </button>

                <button onclick="resetSortLab()">
                    ↻ 重新開始
                </button>

            </div>

            <h3>景點排序視覺化</h3>

            <div id="sortChart"
                 class="sort-chart">
            </div>

            <div class="sort-legend">

                <span>
                    <i class="sort-dot"
                       style="background:#76b29d"></i>
                    一般景點
                </span>

                <span>
                    <i class="sort-dot"
                       style="background:#f4ad42"></i>
                    正在比較或移動
                </span>

                <span>
                    <i class="sort-dot"
                       style="background:#20845b"></i>
                    排序完成
                </span>

            </div>

            <div class="sort-metrics">

                <div class="sort-metric">

                    比較次數

                    <strong id="sortComparisons">0</strong>

                    <small>比較景點緯度的次數</small>

                </div>

                <div class="sort-metric">

                    <span id="sortMoveLabel">
                        交換次數
                    </span>

                    <strong id="sortMoves">0</strong>

                    <small id="sortMoveExplain">
                        交換景點位置的次數
                    </small>

                </div>

                <div class="sort-metric">

                    目前步驟

                    <strong id="sortStepText">0</strong>

                    <small>排序執行進度</small>

                </div>

            </div>

            <div class="sort-message">

                <strong>💡 目前正在做什麼？</strong>

                <p id="sortMessage">
                    請開始排序
                </p>

            </div>

            <div class="sort-progress">

                <div id="sortProgress"
                     class="sort-progress-fill"
                     style="width:0%">
                </div>

            </div>

            <div class="sort-controls">

                <button onclick="playSortLab()">
                    ▶ 自動播放
                </button>

                <button onclick="pauseSortLab()">
                    ⏸ 暫停
                </button>

                <button id="sortPrev"
                        onclick="previousSortLab()">
                    ← 上一步
                </button>

                <button id="sortNext"
                        onclick="nextSortLab()">
                    下一步 →
                </button>

                <button onclick="finishSortLab()">
                    完成排序
                </button>

            </div>

            <h3>排序結果</h3>

            <div style="overflow-x:auto">

                <table class="sort-table">

                    <thead>
                        <tr>
                            <th>順序</th>
                            <th>景點名稱</th>
                            <th>縣市</th>
                            <th>緯度</th>
                        </tr>
                    </thead>

                    <tbody id="sortResult"></tbody>

                </table>

            </div>

            <h3>兩種演算法效率比較</h3>

            <button onclick="compareSortLab()">
                比較相同景點資料
            </button>

            <div id="sortCompare"></div>

            <div class="sort-teaching">

                <div>

                    <h3>Bubble Sort 氣泡排序</h3>

                    <p>
                        就像同學按照身高排隊，
                        每次比較相鄰的兩個人，
                        順序錯誤就交換位置。
                    </p>

                    <p>原始：5、3、8、1</p>
                    <p>第一步：3、5、8、1</p>
                    <p>最後：1、3、5、8</p>

                    <p>最佳：O(n)，有提前終止機制</p>
                    <p>平均：O(n²)</p>
                    <p>最差：O(n²)</p>

                </div>

                <div>

                    <h3>Insertion Sort 插入排序</h3>

                    <p>
                        就像整理手上的撲克牌，
                        每次拿到一張新牌，
                        將它插入已排序區域的正確位置。
                    </p>

                    <p>原始：5、3、8、1</p>
                    <p>插入 3：3、5、8、1</p>
                    <p>插入 1：1、3、5、8</p>

                    <p>最佳：O(n)</p>
                    <p>平均：O(n²)</p>
                    <p>最差：O(n²)</p>

                </div>

            </div>

        </section>
    `;
}

// 隨機選擇景點

function shuffleSortLab() {

    pauseSortLab();

    const count = Number($("sortCount").value);

    const shuffled = [...spots];

    // Fisher-Yates 隨機洗牌

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
        [shuffled[j], shuffled[i]];
    }

    sortSample = shuffled.slice(0, count);

    resetSortLab();
}

// 重新開始排序

function resetSortLab() {

    pauseSortLab();

    if (!$("sortChart")) return;

    const method = $("sortMethod").value;
    const direction = $("sortDirection").value;

    sortFrames = createSortFrames(
        sortSample,
        method,
        direction
    );

    sortStep = 0;

    $("sortCompare").innerHTML = "";

    drawSortLab();
}

// 繪製目前排序畫面

function drawSortLab() {

    if (!$("sortChart") || !sortFrames.length) {

        pauseSortLab();
        return;
    }

    const frame = sortFrames[sortStep];

    const method = $("sortMethod").value;

    const min = Math.min(
        ...sortSample.map(s => s.lat)
    );

    const max = Math.max(
        ...sortSample.map(s => s.lat)
    );

    $("sortChart").innerHTML = frame.data.map(
        (s, i) => {

            const height =
                45 + (s.lat - min) /
                Math.max(max - min, 0.01) * 150;

            const color = frame.done
                ? "finished"
                : frame.active.includes(i)
                    ? "comparing"
                    : "";

            return `
                <div class="sort-column">

                    <div class="sort-value">
                        ${s.lat.toFixed(2)}°
                    </div>

                    <div class="sort-bar ${color}"
                         style="height:${height}px">
                    </div>

                    <div class="sort-name">
                        ${s.name}
                    </div>

                    <small>第 ${i + 1} 位</small>

                </div>
            `;

        }
    ).join("");

    $("sortComparisons").textContent =
        frame.comparisons;

    $("sortMoves").textContent =
        frame.moves;

    $("sortMoveLabel").textContent =
        method === "bubble"
            ? "交換次數"
            : "右移次數";

    $("sortMoveExplain").textContent =
        method === "bubble"
            ? "交換兩個景點位置的次數"
            : "既有景點向右搬移的次數";

    $("sortStepText").textContent =
        sortStep + "/" + (sortFrames.length - 1);

    $("sortMessage").textContent =
        frame.message;

    $("sortProgress").style.width =
        sortStep /
        Math.max(1, sortFrames.length - 1)
        * 100 + "%";

    $("sortPrev").disabled = sortStep === 0;

    $("sortNext").disabled =
        sortStep === sortFrames.length - 1;

    $("sortResult").innerHTML = frame.data.map(
        (s, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${s.name}</td>
                <td>${s.region}</td>
                <td>${s.lat.toFixed(2)}°</td>
            </tr>
        `
    ).join("");
}

// 下一步

function nextSortLab() {

    if (sortStep < sortFrames.length - 1) {

        sortStep++;
        drawSortLab();

    } else {

        pauseSortLab();
    }
}

// 上一步

function previousSortLab() {

    pauseSortLab();

    if (sortStep > 0) {

        sortStep--;
        drawSortLab();
    }
}

// 自動播放

function playSortLab() {

    pauseSortLab();

    if (!sortFrames.length) return;

    if (sortStep === sortFrames.length - 1) {

        sortStep = 0;
        drawSortLab();
    }

    const speed = Number($("sortSpeed").value);

    sortTimer = setInterval(() => {

        if (!$("sortChart")) {

            pauseSortLab();
            return;
        }

        nextSortLab();

        if (sortStep >= sortFrames.length - 1) {

            pauseSortLab();
        }

    }, speed);
}

// 暫停播放

function pauseSortLab() {

    clearInterval(sortTimer);

    sortTimer = null;
}

// 調整速度

function changeSortSpeed() {

    if (sortTimer !== null) {

        playSortLab();
    }
}

// 直接完成排序

function finishSortLab() {

    pauseSortLab();

    if (!sortFrames.length) return;

    sortStep = sortFrames.length - 1;

    drawSortLab();
}

// 比較兩種排序演算法

function compareSortLab() {

    const direction = $("sortDirection").value;

    const bubble = createSortFrames(
        sortSample,
        "bubble",
        direction
    ).at(-1);

    const insertion = createSortFrames(
        sortSample,
        "insertion",
        direction
    ).at(-1);

    let explanation;

    if (bubble.comparisons > insertion.comparisons) {

        explanation =
            "本次資料中，Insertion Sort 的比較次數較少。";

    } else if (
        bubble.comparisons < insertion.comparisons
    ) {

        explanation =
            "本次資料中，Bubble Sort 的比較次數較少。";

    } else {

        explanation =
            "本次兩種演算法的比較次數相同。";
    }

    $("sortCompare").innerHTML = `

        <table class="sort-table">

            <thead>

                <tr>
                    <th>比較項目</th>
                    <th>Bubble Sort</th>
                    <th>Insertion Sort</th>
                </tr>

            </thead>

            <tbody>

                <tr>
                    <td>景點數量</td>
                    <td>${sortSample.length}</td>
                    <td>${sortSample.length}</td>
                </tr>

                <tr>
                    <td>比較次數</td>
                    <td>${bubble.comparisons}</td>
                    <td>${insertion.comparisons}</td>
                </tr>

                <tr>
                    <td>交換／右移次數</td>
                    <td>${bubble.moves} 次交換</td>
                    <td>${insertion.moves} 次右移</td>
                </tr>

                <tr>
                    <td>平均時間複雜度</td>
                    <td>O(n²)</td>
                    <td>O(n²)</td>
                </tr>

            </tbody>

        </table>

        <div class="sort-message">

            ${explanation}

            <p>
                交換與右移的計算方式不同，
                不能直接視為相同的運算成本。
                比較次數也不等於實際執行時間。
            </p>

        </div>
    `;
}

// 將排序實驗室加入統計頁面

function mountSortLab() {

    if ($("sortChart")) return;

    main.insertAdjacentHTML(
        "beforeend",
        sortLabHTML()
    );

    shuffleSortLab();
}
