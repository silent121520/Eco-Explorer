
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

    detail(queue.shift());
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

            <span class="node">HEAD</span> →

            ${trip.map(id => `
                <span class="node">${spots[id].name}</span> →
            `).join("")}

            <span class="node">NULL</span>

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

            <h2>Queue 待探索景點</h2>

            <p>FIFO：First In First Out，先進先出。</p>

            FRONT →

            ${queue.map(id => `
                <span class="node">${spots[id].name}</span>
            `).join(" → ") || "空佇列"}

            ← REAR

            <div class="tools">

                <select id="queueSpot">
                    ${spotOptions()}
                </select>

                <button onclick="enqueue(Number($('queueSpot').value))">
                    Enqueue 加入
                </button>

                <button onclick="dequeue()">
                    Dequeue 取出
                </button>

            </div>

            <p>目前佇列長度：${queue.length}</p>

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
            break;
    }
}

// 啟動網站

render();
