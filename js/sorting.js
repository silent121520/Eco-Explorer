
const sortLab = {
    mode: "spot",
    data: [],
    frames: [],
    step: 0,
    timer: null,
    method: "bubble",
    field: "lat",
    direction: "desc",
    view: "bar"
};

const sortInfo = {
    bubble: {
        name: "Bubble Sort 氣泡排序",
        description: "比較相鄰的兩筆資料，若順序錯誤就交換。",
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)",
        code: [
            "for (i = 0; i < n - 1; i++)",
            "    changed = false;",
            "    for (j = 0; j < n-i-1; j++)",
            "        if (compare(a[j], a[j+1]) > 0)",
            "            swap(a[j], a[j+1]);",
            "    if (!changed) break;"
        ]
    },

    insertion: {
        name: "Insertion Sort 插入排序",
        description: "取出 Key，將前方元素向右移動，再插入正確位置。",
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)",
        code: [
            "for (i = 1; i < n; i++)",
            "    key = a[i];",
            "    j = i - 1;",
            "    while (j >= 0 && compare(a[j], key) > 0)",
            "        a[j+1] = a[j];",
            "        j--;",
            "    a[j+1] = key;"
        ]
    },

    selection: {
        name: "Selection Sort 選擇排序",
        description: "每輪找出剩餘資料中的最小值或最大值，交換至正確位置。",
        best: "O(n²)",
        average: "O(n²)",
        worst: "O(n²)",
        code: [
            "for (i = 0; i < n-1; i++)",
            "    k = i;",
            "    for (j = i+1; j < n; j++)",
            "        if (compare(a[k], a[j]) > 0)",
            "            k = j;",
            "    swap(a[i], a[k]);"
        ]
    },

    merge: {
        name: "Merge Sort 合併排序",
        description: "將陣列分割成較小的子陣列，排序後再合併。",
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n log n)",
        code: [
            "if (left >= right) return;",
            "mid = floor((left + right) / 2);",
            "mergeSort(left, mid);",
            "mergeSort(mid+1, right);",
            "compare(leftArray[i], rightArray[j]);",
            "merge(leftArray, rightArray);",
            "writeBackToArray();"
        ]
    },

    quick: {
        name: "Quick Sort 快速排序",
        description: "選擇 Pivot，依照大小分割資料，再遞迴排序。",
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n²)",
        code: [
            "if (left >= right) return;",
            "pivot = a[right];",
            "i = left;",
            "for (j = left; j < right; j++)",
            "    if (compare(a[j], pivot) <= 0)",
            "        swap(a[i++], a[j]);",
            "swap(a[i], a[right]);",
            "quickSort(left, i-1);",
            "quickSort(i+1, right);"
        ]
    }
};


// ====================================
// 景點直線距離計算
// 以花蓮市中心為參考位置
// ====================================

function sortDistance(lat, lon) {

    const rad = Math.PI / 180;

    const lat1 = 23.991;
    const lon1 = 121.611;

    const dLat = (lat - lat1) * rad;
    const dLon = (lon - lon1) * rad;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * rad) *
        Math.cos(lat * rad) *
        Math.sin(dLon / 2) ** 2;

    return Math.round(
        6371 * 2 *
        Math.asin(Math.sqrt(Math.min(1, a))) * 10
    ) / 10;
}


// ====================================
// 隨機打亂資料
// Fisher-Yates Shuffle
// ====================================

function sortShuffle(array) {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [result[i], result[j]] =
            [result[j], result[i]];
    }

    return result;
}


// ====================================
// 建立排序頁面
// ====================================

function sortingPage() {

    sortPause();

    main.innerHTML = `
        <div class="sl-page">

            <div class="sl-banner">
                <small>ECO EXPLORER / ALGORITHM LAB</small>

                <h1>智慧景點排序與演算法實驗室</h1>

                <p>
                    結合東部景點探索，
                    學習資料排序與演算法的運作原理。
                </p>
            </div>

            <div class="sl-card">

                <h2>01　排序設定</h2>

                <div class="sl-settings">

                    <label>
                        資料模式

                        <select id="slMode"
                                onchange="sortChangeMode()">

                            <option value="spot">
                                智慧景點排序
                            </option>

                            <option value="number">
                                自訂數字排序
                            </option>

                        </select>
                    </label>

                    <label>
                        排序演算法

                        <select id="slMethod"
                                onchange="sortPrepare()">

                            ${Object.entries(sortInfo)
                                .map(([key, info]) => `
                                    <option value="${key}">
                                        ${info.name}
                                    </option>
                                `).join("")}

                        </select>
                    </label>

                    <label id="slFieldBox">
                        排序依據

                        <select id="slField"
                                onchange="sortPrepare()">

                            <option value="lat">
                                景點緯度
                            </option>

                            <option value="distance">
                                距離花蓮市中心
                            </option>

                            <option value="name">
                                景點名稱
                            </option>

                        </select>
                    </label>

                    <label>
                        排序方向

                        <select id="slDirection"
                                onchange="sortPrepare()">

                            <option value="desc">
                                由大到小
                            </option>

                            <option value="asc">
                                由小到大
                            </option>

                        </select>
                    </label>

                    <label id="slCountBox">
                        景點數量

                        <select id="slCount"
                                onchange="sortLoadData()">

                            ${[5, 8, 10, 15, 20]
                                .filter(n => n <= spots.length)
                                .map(n => `
                                    <option value="${n}"
                                        ${n === 8 ? "selected" : ""}>
                                        ${n} 個景點
                                    </option>
                                `).join("")}

                            <option value="${spots.length}">
                                全部景點
                            </option>

                        </select>
                    </label>

                </div>

                <div id="slNumberBox" hidden>

                    <label>輸入自訂數字</label>

                    <input id="slNumbers"
                           value="38, 12, 45, 7, 26, 19"
                           placeholder="例如：8, 3, 5, 1, 9">

                    <button onclick="sortLoadData()">
                        載入數字
                    </button>

                    <p class="sl-note">
                        請輸入 2～30 筆數字，以逗號分隔。
                    </p>

                </div>

                <div class="sl-buttons">

                    <button onclick="sortLoadData()">
                        重新抽取資料
                    </button>

                    <button onclick="sortRandomize()">
                        隨機打亂資料
                    </button>

                </div>

                <p id="slCondition" class="sl-note"></p>

            </div>


            <div class="sl-card">

                <h2>02　排序視覺化</h2>

                <div class="sl-buttons">

                    <button onclick="sortChangeView('bar')">
                        橫向長條圖
                    </button>

                    <button onclick="sortChangeView('array')">
                        陣列方塊
                    </button>

                </div>

                <div class="sl-legend">
                    <span>🟠 目前操作</span>
                    <span>🟢 一般資料</span>
                    <span>🔵 排序完成</span>
                </div>

                <div id="slChart"></div>

                <div id="slAux"></div>

                <div id="slMessage" class="sl-message"></div>

                <input type="range"
                       id="slProgress"
                       min="0"
                       value="0"
                       oninput="sortSeek(this.value)">

                <p id="slStep"></p>

                <div class="sl-buttons">

                    <button onclick="sortPrevious()">
                        ← 上一步
                    </button>

                    <button onclick="sortNext()">
                        下一步 →
                    </button>

                    <button onclick="sortPlay()">
                        ▶ 自動播放
                    </button>

                    <button onclick="sortPause()">
                        ⏸ 暫停
                    </button>

                    <button onclick="sortRestart()">
                        ↻ 重新開始
                    </button>

                    <button onclick="sortFinish()">
                        直接完成
                    </button>

                </div>

                <label>
                    播放速度

                    <select id="slSpeed"
                            onchange="sortChangeSpeed()">

                        <option value="1200">慢速</option>
                        <option value="600" selected>一般</option>
                        <option value="250">快速</option>
                        <option value="80">極速</option>

                    </select>
                </label>

            </div>


            <div class="sl-card">

                <h2>03　即時執行數據</h2>

                <div class="sl-metrics">

                    <div>
                        <strong id="slComparisons">0</strong>
                        <span>比較次數</span>
                    </div>

                    <div>
                        <strong id="slWrites">0</strong>
                        <span>陣列寫入次數</span>
                    </div>

                    <div>
                        <strong id="slPercent">0%</strong>
                        <span>執行進度</span>
                    </div>

                </div>

                <p class="sl-note">
                    只統計目前演算法的執行過程。
                    交換兩個元素計為兩次主陣列寫入，
                    不包含動畫快照與輔助陣列。
                </p>

            </div>


            <div class="sl-card">

                <h2>04　演算法原理與程式碼</h2>

                <div id="slTeaching"></div>

                <div id="slCode" class="sl-code"></div>

            </div>


            <div class="sl-card">

                <h2>05　最終排序結果</h2>

                <div id="slResult">
                    完成排序後將顯示結果。
                </div>

            </div>

        </div>
    `;

    sortLab.mode = "spot";
    sortLab.view = "bar";

    sortLoadData();
}


// ====================================
// 切換資料模式
// ====================================

function sortChangeMode() {

    sortLab.mode = $("slMode").value;

    const isSpot = sortLab.mode === "spot";

    $("slFieldBox").hidden = !isSpot;
    $("slCountBox").hidden = !isSpot;
    $("slNumberBox").hidden = isSpot;

    sortLoadData();
}


// ====================================
// 載入景點或自訂數字
// ====================================

function sortLoadData() {

    sortPause();

    if ($("slMode").value === "spot") {

        const count = Number($("slCount").value);

        sortLab.data = sortShuffle(spots)
            .slice(0, count)
            .map(s => ({
                id: s.id,
                name: s.name,
                lat: Number(s.lat),
                distance: sortDistance(
                    Number(s.lat),
                    Number(s.lon)
                )
            }));

    } else {

        const text = $("slNumbers").value.trim();

        const numbers = text
            .split(/[,，\s]+/)
            .filter(Boolean)
            .map(Number);

        if (
            numbers.length < 2 ||
            numbers.length > 30 ||
            numbers.some(n => !Number.isFinite(n))
        ) {
            alert("請輸入 2～30 筆有效數字");
            return;
        }

        sortLab.data = numbers.map((value, index) => ({
            id: index,
            name: "資料 " + (index + 1),
            value
        }));
    }

    sortPrepare();
}


function sortRandomize() {

    sortLab.data = sortShuffle(sortLab.data);

    sortPrepare();
}


// ====================================
// 產生五種排序演算法的動畫步驟
// ====================================

function sortGenerateFrames(data, method, field, direction) {

    const a = [...data];
    const frames = [];

    let comparisons = 0;
    let writes = 0;
    let aux = null;

    function compare(x, y) {

        let result;

        if (field === "name") {

            result = x.name.localeCompare(
                y.name,
                "zh-Hant"
            );

        } else {

            result = x[field] - y[field];
        }

        return direction === "asc"
            ? result
            : -result;
    }

    function snapshot(active, message, line, done = false) {

        frames.push({
            data: [...a],
            active: [...active],
            message,
            comparisons,
            writes,
            aux,
            line,
            done
        });
    }

    function check(x, y, active, line) {

        comparisons++;

        snapshot(
            active,
            "比較「" + x.name + "」與「" + y.name + "」",
            line
        );

        return compare(x, y);
    }

    function swap(i, j, line) {

        if (i === j) return;

        [a[i], a[j]] = [a[j], a[i]];

        writes += 2;

        snapshot(
            [i, j],
            "交換兩筆資料的位置。",
            line
        );
    }

    snapshot([], "原始資料，等待開始排序。", -1);


    // Bubble Sort 氣泡排序

    if (method === "bubble") {

        for (let i = 0; i < a.length - 1; i++) {

            let changed = false;

            for (let j = 0; j < a.length - i - 1; j++) {

                if (check(a[j], a[j + 1], [j, j + 1], 3) > 0) {

                    swap(j, j + 1, 4);

                    changed = true;
                }
            }

            if (!changed) {

                snapshot([], "本輪沒有交換，提前結束。", 5);

                break;
            }
        }
    }


    // Insertion Sort 插入排序

    if (method === "insertion") {

        for (let i = 1; i < a.length; i++) {

            const key = a[i];

            let j = i - 1;

            aux = key;

            snapshot(
                [i],
                "取出 " + key.name + " 作為 Key。",
                1
            );

            while (
                j >= 0 &&
                check(a[j], key, [j, j + 1], 3) > 0
            ) {

                a[j + 1] = a[j];

                writes++;

                snapshot(
                    [j, j + 1],
                    "將前方元素向右移動一格。",
                    4
                );

                j--;
            }

            a[j + 1] = key;

            writes++;

            aux = null;

            snapshot(
                [j + 1],
                "將 Key 插入正確位置。",
                6
            );
        }
    }


    // Selection Sort 選擇排序

    if (method === "selection") {

        for (let i = 0; i < a.length - 1; i++) {

            let k = i;

            for (let j = i + 1; j < a.length; j++) {

                if (check(a[k], a[j], [k, j], 3) > 0) {

                    k = j;

                    snapshot(
                        [k],
                        "找到目前更適合的元素。",
                        4
                    );
                }
            }

            swap(i, k, 5);
        }
    }


    // Merge Sort 合併排序

    if (method === "merge") {

        function mergeSort(left, right) {

            if (left >= right) return;

            const mid = Math.floor((left + right) / 2);

            snapshot(
                Array.from(
                    { length: right - left + 1 },
                    (_, i) => left + i
                ),
                "將目前陣列分割成左右兩部分。",
                1
            );

            mergeSort(left, mid);
            mergeSort(mid + 1, right);

            const L = a.slice(left, mid + 1);
            const R = a.slice(mid + 1, right + 1);

            const merged = [];

            let i = 0;
            let j = 0;

            while (i < L.length && j < R.length) {

                if (
                    check(
                        L[i],
                        R[j],
                        [left + i, mid + 1 + j],
                        4
                    ) <= 0
                ) {

                    merged.push(L[i++]);

                } else {

                    merged.push(R[j++]);
                }
            }

            merged.push(...L.slice(i));
            merged.push(...R.slice(j));

            merged.forEach((item, index) => {

                a[left + index] = item;

                writes++;

                snapshot(
                    [left + index],
                    "將合併後的資料寫回主陣列。",
                    6
                );
            });
        }

        mergeSort(0, a.length - 1);
    }


    // Quick Sort 快速排序

    if (method === "quick") {

        function quickSort(left, right) {

            if (left >= right) return;

            const pivot = a[right];

            aux = pivot;

            snapshot(
                [right],
                "選擇 " + pivot.name + " 作為 Pivot。",
                1
            );

            let i = left;

            for (let j = left; j < right; j++) {

                if (
                    check(a[j], pivot, [j, right], 4) <= 0
                ) {

                    swap(i, j, 5);

                    i++;
                }
            }

            swap(i, right, 6);

            aux = null;

            snapshot(
                [i],
                "Pivot 已到達分割位置。",
                6
            );

            quickSort(left, i - 1);
            quickSort(i + 1, right);
        }

        quickSort(0, a.length - 1);
    }

    aux = null;

    snapshot([], "排序完成！", -1, true);

    return frames;
}


// ====================================
// 初始化排序
// ====================================

function sortPrepare() {

    sortPause();

    sortLab.mode = $("slMode").value;
    sortLab.method = $("slMethod").value;

    sortLab.field = sortLab.mode === "spot"
        ? $("slField").value
        : "value";

    sortLab.direction = $("slDirection").value;

    sortLab.frames = sortGenerateFrames(
        sortLab.data,
        sortLab.method,
        sortLab.field,
        sortLab.direction
    );

    sortLab.step = 0;

    $("slProgress").max = sortLab.frames.length - 1;

    let condition = "";

    if (sortLab.field === "lat") {

        condition = sortLab.direction === "desc"
            ? "目前條件：景點由北往南排列。"
            : "目前條件：景點由南往北排列。";

    } else if (sortLab.field === "distance") {

        condition = sortLab.direction === "asc"
            ? "目前條件：距離花蓮市中心由近到遠。"
            : "目前條件：距離花蓮市中心由遠到近。";

        condition += " 距離為直線距離，非道路里程。";

    } else if (sortLab.field === "name") {

        condition = "目前條件：依景點名稱的中文語系順序排列。";

    } else {

        condition = "目前條件：自訂數字排序。";
    }

    $("slCondition").textContent = condition;

    sortDraw();
}


// ====================================
// 格式化資料
// ====================================

function sortFormat(item) {

    if (sortLab.field === "lat") {
        return item.lat.toFixed(3) + "° N";
    }

    if (sortLab.field === "distance") {
        return item.distance + " km";
    }

    if (sortLab.field === "name") {
        return item.name;
    }

    return String(item.value);
}


// ====================================
// 顯示排序畫面
// ====================================

function sortDraw() {

    if (!$("slChart")) {

        sortPause();

        return;
    }

    const frame = sortLab.frames[sortLab.step];

    if (!frame) return;

    const field = sortLab.field;

    const numeric = field !== "name";

    const values = numeric
        ? sortLab.data.map(s => s[field])
        : [0, 1];

    const min = Math.min(...values);
    const max = Math.max(...values);

    function width(item) {

        if (!numeric) return 100;

        if (max === min) return 100;

        return 15 + (
            (item[field] - min) /
            (max - min)
        ) * 85;
    }

    function state(index) {

        if (frame.done) return "finished";

        if (frame.active.includes(index)) return "active";

        return "";
    }


    // 橫向長條圖

    if (sortLab.view === "bar") {

        $("slChart").innerHTML = `
            <div class="sl-bars">

                ${frame.data.map((item, index) => `
                    <div class="sl-bar-row">

                        <span class="sl-index">
                            ${index}
                        </span>

                        <span class="sl-name">
                            ${item.name}
                        </span>

                        <div class="sl-track">

                            <div class="sl-fill ${state(index)}"
                                 style="width:${width(item)}%">
                            </div>

                        </div>

                        <strong class="sl-value">
                            ${sortFormat(item)}
                        </strong>

                    </div>
                `).join("")}

            </div>
        `;


    // 陣列方塊

    } else {

        $("slChart").innerHTML = `
            <div class="sl-array">

                ${frame.data.map((item, index) => `
                    <div class="sl-node ${state(index)}">

                        <small>Index [${index}]</small>

                        <span>${item.name}</span>

                        <strong>${sortFormat(item)}</strong>

                    </div>
                `).join("")}

            </div>
        `;
    }


    // Key 或 Pivot

    $("slAux").innerHTML = frame.aux
        ? `
            <div class="sl-key">

                <strong>
                    ${sortLab.method === "quick" ? "Pivot" : "Key"}
                </strong>

                ：${frame.aux.name}

                (${sortFormat(frame.aux)})

            </div>
        `
        : "";


    // 執行步驟

    $("slMessage").textContent = frame.message;

    $("slProgress").value = sortLab.step;

    $("slStep").textContent =
        "步驟 " + sortLab.step +
        " / " + (sortLab.frames.length - 1);


    // 即時數據

    $("slComparisons").textContent = frame.comparisons;

    $("slWrites").textContent = frame.writes;

    $("slPercent").textContent =
        Math.round(
            sortLab.step /
            Math.max(1, sortLab.frames.length - 1) * 100
        ) + "%";


    // 演算法原理

    const info = sortInfo[sortLab.method];

    $("slTeaching").innerHTML = `

        <h3>${info.name}</h3>

        <p>${info.description}</p>

        <div class="sl-complexity">

            <div>
                <small>最佳情況</small>
                <strong>${info.best}</strong>
            </div>

            <div>
                <small>平均情況</small>
                <strong>${info.average}</strong>
            </div>

            <div>
                <small>最差情況</small>
                <strong>${info.worst}</strong>
            </div>

        </div>

        <p class="sl-note">
            以下為教學用虛擬程式碼，
            橘色表示目前對應的執行步驟。
        </p>
    `;


    // 程式碼同步顯示

    $("slCode").innerHTML = info.code.map((line, index) => `

        <div class="sl-code-line
                    ${frame.line === index ? "current" : ""}">

            <span>${index + 1}</span>

            <code>${line
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")}</code>

        </div>

    `).join("");


    // 最終排序結果

    if (frame.done) {

        $("slResult").innerHTML = `

            <h3>🎉 排序完成</h3>

            ${frame.data.map((item, index) => `

                <div class="sl-result-row">

                    <strong class="sl-rank">
                        ${index + 1}
                    </strong>

                    <span>${item.name}</span>

                    <strong>${sortFormat(item)}</strong>

                    ${sortLab.mode === "spot" ? `

                        <button onclick="detail(${item.id})">
                            詳細介紹
                        </button>

                        <button onclick="add(${item.id})">
                            ＋ 行程
                        </button>

                    ` : ""}

                </div>

            `).join("")}

            ${sortLab.mode === "spot" ? `

                <button class="sl-add-all"
                        onclick="sortAddAll()">

                    將排序結果全部加入旅遊行程

                </button>

            ` : ""}
        `;

    } else {

        $("slResult").innerHTML =
            '<p class="sl-note">完成排序後將顯示完整結果。</p>';
    }
}


// ====================================
// 動畫控制
// ====================================

function sortChangeView(view) {

    sortLab.view = view;

    sortDraw();
}

function sortNext() {

    if (sortLab.step < sortLab.frames.length - 1) {

        sortLab.step++;

        sortDraw();
    }

    if (sortLab.step >= sortLab.frames.length - 1) {

        sortPause();
    }
}

function sortPrevious() {

    sortPause();

    sortLab.step = Math.max(0, sortLab.step - 1);

    sortDraw();
}

function sortSeek(value) {

    sortPause();

    sortLab.step = Number(value);

    sortDraw();
}

function sortPlay() {

    sortPause();

    if (sortLab.step >= sortLab.frames.length - 1) {

        sortLab.step = 0;

        sortDraw();
    }

    sortLab.timer = setInterval(() => {

        if (!$("slChart")) {

            sortPause();

            return;
        }

        sortNext();

    }, Number($("slSpeed").value));
}

function sortPause() {

    clearInterval(sortLab.timer);

    sortLab.timer = null;
}

function sortChangeSpeed() {

    if (sortLab.timer !== null) {

        sortPlay();
    }
}

function sortRestart() {

    sortPause();

    sortLab.step = 0;

    sortDraw();
}

function sortFinish() {

    sortPause();

    sortLab.step = sortLab.frames.length - 1;

    sortDraw();
}


// ====================================
// 將排序結果加入原本的旅遊行程
// ====================================

function sortAddAll() {

    if (sortLab.mode !== "spot") return;

    const frame = sortLab.frames[sortLab.step];

    if (!frame || !frame.done) return;

    frame.data.forEach(item => {

        add(item.id);

    });
}
