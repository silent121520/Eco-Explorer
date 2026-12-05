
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
