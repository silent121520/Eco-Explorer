
// Haversine 距離公式（公里）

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
        Math.round(2 * R * Math.asin(Math.sqrt(Math.min(1, h))) * 10) / 10
    );
}

// Graph 鄰接串列

const graph = spots.map(() => []);
const edges = [];

function link(a, b) {
    if (graph[a].some(([v]) => v === b)) return;

    const weight = distance(spots[a], spots[b]);

    graph[a].push([b, weight]);
    graph[b].push([a, weight]);
    edges.push([a, b]);
}

// 每個景點連接最近的三個景點

spots.forEach(s => {
    spots
        .filter(x => x.id !== s.id)
        .map(x => ({
            id: x.id,
            weight: distance(s, x)
        }))
        .sort((a, b) => a.weight - b.weight)
        .slice(0, 3)
        .forEach(x => link(s.id, x.id));
});

// 依緯度連接景點，確保 Graph 連通

const north = [...spots].sort((a, b) => b.lat - a.lat);

for (let i = 1; i < north.length; i++) {
    link(north[i - 1].id, north[i].id);
}

// Dijkstra、BFS、DFS

function solve(start, end, algorithm) {
    const seen = new Set();
    const previous = spots.map(() => -1);
    const dist = spots.map(() => Infinity);
    const order = [];

    const work = [[start, -1]];
    let front = 0;

    dist[start] = 0;

    while (true) {
        let u, parent;

        if (algorithm === "Dijkstra") {

            // 尋找尚未拜訪且距離最短的節點
            u = -1;

            for (let i = 0; i < spots.length; i++) {
                if (!seen.has(i) &&
                    (u === -1 || dist[i] < dist[u])) {
                    u = i;
                }
            }

            if (u === -1 || !Number.isFinite(dist[u])) break;

        } else {

            // BFS 使用 Queue，DFS 使用 Stack
            if (algorithm === "BFS") {
                if (front >= work.length) break;
                [u, parent] = work[front++];
            } else {
                if (!work.length) break;
                [u, parent] = work.pop();
            }

            if (seen.has(u)) continue;
            previous[u] = parent;
        }

        seen.add(u);
        order.push(u);

        if (u === end) break;

        // 搜尋相鄰節點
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

    // 還原搜尋路徑
    const path = [];

    if (seen.has(end)) {
        for (let u = end; u !== -1; u = previous[u]) {
            path.push(u);
        }

        path.reverse();
    }

    // 計算路徑總距離
    const total = path.slice(1).reduce(
        (sum, v, i) =>
            sum + graph[path[i]].find(([id]) => id === v)[1],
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

// 中文名稱比較

const cmp = (a, b) => a.localeCompare(b, "zh-Hant");

// Linear Search 線性搜尋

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

// Binary Search 二元搜尋

const sortedSpots = [...spots].sort(
    (a, b) => cmp(a.name, b.name)
);

function binarySearch(key) {
    let left = 0;
    let right = sortedSpots.length - 1;
    const steps = [];

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const spot = sortedSpots[mid];
        const value = cmp(spot.name, key);

        steps.push(spot.name);

        if (value === 0) {
            return {result: spot, steps};
        }

        if (value < 0) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return {result: null, steps};
}

// Hash Map Search 雜湊搜尋

function hashSearch(key) {
    return {
        result: hash.get(key) || null,
        steps: [`Map.get(${key})`]
    };
}
