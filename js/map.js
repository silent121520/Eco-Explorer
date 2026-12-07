
let map = null;
let markerGroup = null;
let mapRegion = "全部";

// 移除地圖

function destroyMap() {
    if (map) map.remove();
    map = markerGroup = null;
}

// 建立地圖頁面

function showMap() {
    destroyMap();

    main.innerHTML = `
        <h2>🌏 東部海岸生態地圖</h2>
        <p>探索花蓮與台東的 ${spots.length} 個景點。</p>

        <div class="tools">
            ${["全部", "花蓮", "台東"].map(region => `
                <button onclick="filterMap('${region}')">
                    ${region}景點
                </button>
            `).join("")}

            <select id="mapType" onchange="updateMapMarkers()">
                ${opts(["全部", ...types])}
            </select>

            <button onclick="resetMap()">重設地圖</button>
        </div>

        <div id="map"></div>
        <p id="mapStatus" class="muted">地圖載入中...</p>

        <div class="map-legend">
            ${Object.entries(colors).map(([name, color]) => `
                <div class="legend-item">
                    <span class="legend-dot"
                          style="background:${color}"></span>
                    ${name}
                </div>
            `).join("")}
        </div>

        <div class="card">
            <h3>地圖使用說明</h3>
            <p>可拖曳地圖、放大縮小，點擊彩色標記查看景點介紹。</p>
            <p class="muted">景點座標為近似教學資料。</p>

            <details>
                <summary>外部地圖查詢</summary>
                ${spots.map(s => `
                    <p>
                        <a target="_blank" rel="noopener"
                           href="${googleMap(s)}">
                            ${s.name} ↗
                        </a>
                    </p>
                `).join("")}
            </details>
        </div>
    `;

    // 檢查 Leaflet 是否載入

    if (!window.L) {
        $("map").innerHTML = `
            <div style="padding:30px">
                <h3>地圖套件載入失敗</h3>
                <p>請確認網路，或使用下方外部地圖。</p>
            </div>
        `;

        $("mapStatus").textContent = "Leaflet 載入失敗";
        return;
    }

    // 建立 Leaflet 地圖

    map = L.map("map", {
        minZoom: 5,
        maxZoom: 19,
        scrollWheelZoom: true
    }).setView([23.45, 121.4], 8);

    const currentMap = map;

    // OpenStreetMap 底圖

    const osm = L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }
    );

    // 地圖載入狀態

    let tileFailed = false;

    const setStatus = text => {
        if (map === currentMap && $("mapStatus")) {
            $("mapStatus").textContent = text;
        }
    };

    osm.on("loading", () => {
        tileFailed = false;
        setStatus("地圖載入中...");
    });

    osm.on("tileerror", () => {
        tileFailed = true;
        setStatus("部分地圖載入失敗，請確認網路連線。");
    });

    osm.on("load", () => {
        setStatus(tileFailed
            ? "部分地圖載入失敗"
            : "地圖載入完成");
    });

    osm.addTo(map);

    L.control.scale({
        metric: true,
        imperial: false
    }).addTo(map);

    markerGroup = L.layerGroup().addTo(map);
    mapRegion = "全部";

    updateMapMarkers();
    safetyAttachMap(map);

    setTimeout(() => {
        if (map === currentMap) map.invalidateSize();
    }, 200);
}

// 地區篩選

function filterMap(region) {
    mapRegion = region;
    updateMapMarkers();
}

// 重設地圖

function resetMap() {
    if (!map) return;

    mapRegion = "全部";
    $("mapType").value = "全部";

    updateMapMarkers();
}

// 更新景點標記

function updateMapMarkers() {
    if (!map || !markerGroup) return;

    markerGroup.clearLayers();

    const type = $("mapType").value;

    const result = spots.filter(s =>
        (mapRegion === "全部" || s.region === mapRegion) &&
        (type === "全部" || s.type === type)
    );

    result.forEach(s => {
        L.circleMarker([s.lat, s.lon], {
            radius: 9,
            color: "#ffffff",
            weight: 2,
            fillColor: colors[s.type] || "#176b58",
            fillOpacity: 0.95
        })
        .addTo(markerGroup)
        .bindTooltip(s.name)
        .bindPopup(`
            <h3>${icons[s.type] || "🌿"} ${s.name}</h3>
            <p>${s.region}｜${s.type}</p>
            <p>${s.description}</p>

            <button onclick="detail(${s.id})">
                查看詳細介紹
            </button>

            <br>

            <button onclick="add(${s.id})">
                加入旅遊行程
            </button>

            <br>

            <button onclick="enqueue(${s.id})">
                加入待探索
            </button>

            <p>
                <a target="_blank" rel="noopener"
                   href="${googleMap(s)}">
                    Google Maps 查看位置
                </a>
            </p>
        `);
    });

    if (result.length) {
        if ($("mapStatus").textContent === "沒有符合條件的景點") {
            $("mapStatus").textContent = "已更新景點標記";
        }

        map.fitBounds(
            result.map(s => [s.lat, s.lon]),
            {padding: [35, 35], maxZoom: 13}
        );
    } else {
        $("mapStatus").textContent = "沒有符合條件的景點";
    }
}

// 定位指定景點

function openSpotMap(id) {
    const s = spots[id];
    if (!s) return;

    go(2);

    if (!map) return;

    map.setView([s.lat, s.lon], 14);

    markerGroup.eachLayer(marker => {
        if (marker.getTooltip().getContent() === s.name) {
            marker.openPopup();
        }
    });
}
