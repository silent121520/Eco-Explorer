
let map = null;
let markerGroup = null;
let mapRegion = "全部";

function destroyMap() {

    if (map) {
        map.remove();
        map = null;
        markerGroup = null;
    }
}

function showMap() {

    destroyMap();

    main.innerHTML = `
        <h2>🌏 東部海岸生態地圖</h2>

        <p>探索花蓮與台東的 ${spots.length} 個景點。</p>

        <div class="tools">

            <button onclick="filterMap('全部')">全部景點</button>

            <button onclick="filterMap('花蓮')">花蓮景點</button>

            <button onclick="filterMap('台東')">台東景點</button>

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
            <p>拖曳、放大縮小，或使用右上角切換底圖。</p>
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

    map = L.map("map", {
        minZoom: 5,
        maxZoom: 19,
        scrollWheelZoom: true
    }).setView([23.45, 121.4], 8);

    const attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors ' +
        '&copy; <a href="https://carto.com/attributions">CARTO</a>';

    // 彩色地圖

    const voyager = L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
            attribution,
            subdomains: "abcd",
            maxZoom: 19
        }
    );

    // 淺色地圖

    const light = L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        {
            attribution,
            subdomains: "abcd",
            maxZoom: 19
        }
    );

    // 深色地圖

    const dark = L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        {
            attribution,
            subdomains: "abcd",
            maxZoom: 19
        }
    );

    [voyager, light, dark].forEach(layer => {

        let failed = false;

        layer.on("loading", () => {
            failed = false;

            if ($("mapStatus")) {
                $("mapStatus").textContent = "地圖載入中...";
            }
        });

        layer.on("tileerror", () => {
            failed = true;

            if ($("mapStatus")) {
                $("mapStatus").textContent =
                    "部分底圖載入失敗，請確認網路或切換底圖。";
            }
        });

        layer.on("load", () => {

            if ($("mapStatus")) {
                $("mapStatus").textContent = failed
                    ? "部分圖磚載入失敗"
                    : "地圖載入完成";
            }
        });
    });

    voyager.addTo(map);

    L.control.layers({
        "彩色地圖": voyager,
        "淺色地圖": light,
        "深色地圖": dark
    }).addTo(map);

    L.control.scale({
        metric: true,
        imperial: false
    }).addTo(map);

    markerGroup = L.layerGroup().addTo(map);

    mapRegion = "全部";

    updateMapMarkers();

    const currentMap = map;

    setTimeout(() => {
        if (map === currentMap) {
            map.invalidateSize();
        }
    }, 200);
}

function filterMap(region) {
    mapRegion = region;
    updateMapMarkers();
}

function resetMap() {

    if (!map) return;

    mapRegion = "全部";

    $("mapType").value = "全部";

    updateMapMarkers();
}

function updateMapMarkers() {

    if (!map || !markerGroup) return;

    markerGroup.clearLayers();

    const type = $("mapType").value;

    const result = spots.filter(s =>
        (mapRegion === "全部" || s.region === mapRegion) &&
        (type === "全部" || s.type === type)
    );

    result.forEach(s => {

        const marker = L.circleMarker(
            [s.lat, s.lon],
            {
                radius: 9,
                color: "#ffffff",
                weight: 2,
                fillColor: colors[s.type] || "#176b58",
                fillOpacity: 0.95
            }
        ).addTo(markerGroup);

        marker.bindTooltip(s.name);

        marker.bindPopup(`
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

        map.fitBounds(
            result.map(s => [s.lat, s.lon]),
            {
                padding: [35, 35],
                maxZoom: 13
            }
        );

    } else {

        $("mapStatus").textContent = "沒有符合條件的景點";
    }
}

function openSpotMap(id) {

    go(2);

    if (!map) return;

    const s = spots[id];

    map.setView([s.lat, s.lon], 14);

    markerGroup.eachLayer(marker => {

        if (marker.getTooltip().getContent() === s.name) {
            marker.openPopup();
        }
    });
}
