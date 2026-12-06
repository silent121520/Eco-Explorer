
// ========================
// Haversine 距離公式
// ========================

function distance(a, b) {

    const R = 6371;
    const rad = d => d * Math.PI / 180;

    const h =
        Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
        Math.cos(rad(a.lat)) *
        Math.cos(rad(b.lat)) *
        Math.sin(rad(b.lon - a.lon) / 2) ** 2;

    return Math.max(
        0.1,
        Math.round(
            2 * R * Math.asin(Math.sqrt(Math.min(1, h))) * 10
        ) / 10
    );
}

// ========================
// Graph 鄰接串列
// ========================

const graph = spots.map(() => []);
const edges = [];

function link(a, b) {

    if (graph[a].some(e => e[0] === b)) {
        return;
    }

    const weight = distance(spots[a], spots[b]);

    graph[a].push([b, weight]);
    graph[b].push([a, weight]);

    edges.push([a, b]);
}

// 每個景點連接最近的三個景點

spots.forEach(s => {

    const nearest = spots
        .filter(x => x.id !== s.id)
        .sort((a, b) =>
            distance(s, a) - distance(s, b)
        )
        .slice(0, 3);

    nearest.forEach(x => link(s.id, x.id));
});

// 確保圖形連通

const north = [...spots].sort((a, b) => b.lat - a.lat);

for (let i = 1; i < north.length; i++) {
    link(north[i - 1].id, north[i].id);
}

// ========================
// Dijkstra、BFS、DFS
// ========================

function solve(start, end, algorithm) {

    const seen = new Set();
    const previous = spots.map(() => -1);
    const dist = spots.map(() => Infinity);
    const order = [];

    const work = [[start, -1]];
    let front = 0;

    dist[start] = 0;

    while (true) {

        let u;
        let parent;

        if (algorithm === "Dijkstra") {

            u = -1;

            for (let i = 0; i < spots.length; i++) {

                if (!seen.has(i) &&
                    (u === -1 || dist[i] < dist[u])) {
                    u = i;
                }
            }

            if (u === -1 || !isFinite(dist[u])) {
                break;
            }

        } else if (algorithm === "BFS") {

            if (front >= work.length) break;

            [u, parent] = work[front++];

            if (seen.has(u)) continue;

            previous[u] = parent;

        } else {

            if (work.length === 0) break;

            [u, parent] = work.pop();

            if (seen.has(u)) continue;

            previous[u] = parent;
        }

        seen.add(u);
        order.push(u);

        if (u === end) break;

        for (const [v, w] of graph[u]) {

            if (seen.has(v)) continue;

            if (algorithm === "Dijkstra") {

                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    previous[v] = u;
                }

            } else {
                work.push([v, u]);
            }
        }
    }

    const path = [];

    if (seen.has(end)) {

        for (let u = end; u !== -1; u = previous[u]) {
            path.unshift(u);
        }
    }

    const total = path.slice(1).reduce(
        (sum, v, i) =>
            sum + graph[path[i]].find(e => e[0] === v)[1],
        0
    );

    return {
        order,
        path,
        distance: total,
        visited: order.length,
        edges: Math.max(0, path.length - 1)
    };
}

// ========================
// 中文名稱比較
// ========================

const cmp = (a, b) => a.localeCompare(b, "zh-Hant");

// ========================
// Bubble Sort
// ========================

function bubbleSort(values) {

    const a = [...values];
    let comparisons = 0;
    let moves = 0;

    for (let i = 0; i < a.length - 1; i++) {

        let swapped = false;

        for (let j = 0; j < a.length - i - 1; j++) {

            comparisons++;

            if (cmp(a[j], a[j + 1]) > 0) {

                [a[j], a[j + 1]] = [a[j + 1], a[j]];

                moves++;
                swapped = true;
            }
        }

        if (!swapped) break;
    }

    return {data: a, comparisons, moves};
}

// ========================
// Insertion Sort
// ========================

function insertionSort(values) {

    const a = [...values];
    let comparisons = 0;
    let moves = 0;

    for (let i = 1; i < a.length; i++) {

        const key = a[i];
        let j = i - 1;

        while (j >= 0) {

            comparisons++;

            if (cmp(a[j], key) <= 0) break;

            a[j + 1] = a[j];
            j--;
            moves++;
        }

        a[j + 1] = key;
    }

    return {data: a, comparisons, moves};
}

// ========================
// Linear Search
// ========================

function linearSearch(key) {

    const steps = [];

    for (const s of spots) {

        steps.push(s.name);

        if (s.name === key) {
            return {result: s, steps};
        }
    }

    return {result: null, steps};
}

// ========================
// Binary Search
// ========================

const sortedSpots = [...spots].sort(
    (a, b) => cmp(a.name, b.name)
);

function binarySearch(key) {

    let left = 0;
    let right = sortedSpots.length - 1;

    const steps = [];

    while (left <= right) {

        const mid = Math.floor((left + right) / 2);
        const value = cmp(sortedSpots[mid].name, key);

        steps.push(sortedSpots[mid].name);

        if (value === 0) {
            return {result: sortedSpots[mid], steps};
        }

        if (value < 0) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return {result: null, steps};
}

// ========================
// Hash Map Search
// ========================

function hashSearch(key) {

    return {
        result: hash.get(key) || null,
        steps: ["Map.get(" + key + ")"]
    };
}

// ========================
// Sorting 排序視覺化
// ========================

function createSortFrames(values, method, direction) {

    const a = [...values];
    const frames = [];

    let comparisons = 0;
    let moves = 0;

    function compare(a, b) {
        return direction === "asc"
            ? a.lat - b.lat
            : b.lat - a.lat;
    }

    function record(active, message, done = false) {

        frames.push({
            data: [...a],
            active: [...active],
            comparisons,
            moves,
            message,
            done
        });
    }

    record([], "目前為原始景點順序，尚未開始排序。");

    // Bubble Sort 氣泡排序法

    if (method === "bubble") {

        for (let i = 0; i < a.length - 1; i++) {

            let swapped = false;

            for (let j = 0; j < a.length - i - 1; j++) {

                comparisons++;

                record(
                    [j, j + 1],
                    "比較 " + a[j].name +
                    "（" + a[j].lat + "°）與 " +
                    a[j + 1].name +
                    "（" + a[j + 1].lat + "°）"
                );

                if (compare(a[j], a[j + 1]) > 0) {

                    [a[j], a[j + 1]] =
                    [a[j + 1], a[j]];

                    moves++;
                    swapped = true;

                    record(
                        [j, j + 1],
                        "順序錯誤，交換兩個景點的位置。"
                    );

                } else {

                    record(
                        [j, j + 1],
                        "目前順序正確，不需要交換。"
                    );
                }
            }

            record([], "完成第 " + (i + 1) + " 輪比較。");

            if (!swapped) break;
        }

    } else {

        // Insertion Sort 插入排序法

        for (let i = 1; i < a.length; i++) {

            const key = a[i];

            let j = i - 1;

            record(
                [i],
                "取出 " + key.name +
                "，尋找適合的插入位置。"
            );

            while (j >= 0) {

                comparisons++;

                record(
                    [j, j + 1],
                    "比較 " + a[j].name +
                    " 與待插入的 " + key.name
                );

                if (compare(a[j], key) <= 0) {
                    break;
                }

                // 將較大的資料向右移動
                // 同時保留待插入景點的視覺位置

                a[j + 1] = a[j];
                a[j] = key;

                moves++;

                record(
                    [j, j + 1],
                    "將 " + a[j + 1].name +
                    " 向右移動，為 " +
                    key.name + " 騰出位置。"
                );

                j--;
            }

            a[j + 1] = key;

            record(
                [j + 1],
                key.name + " 已插入正確位置。"
            );
        }
    }

    record(
        [],
        direction === "asc"
            ? "排序完成！景點已由南到北排列。"
            : "排序完成！景點已由北到南排列。",
        true
    );

    return frames;
}

