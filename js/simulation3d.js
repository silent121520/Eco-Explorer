
// Eco Explorer 災害模擬實驗室
// 教學模型，非真實災害預測

let ecoSimFrame = 0;
let ecoSimCleanup = null;

// 停止模擬
function ecoSimStop() {
    cancelAnimationFrame(ecoSimFrame);
    ecoSimFrame = 0;

    if (ecoSimCleanup) {
        ecoSimCleanup();
        ecoSimCleanup = null;
    }
}

// 建立模擬實驗室
function ecoSimMount() {
    ecoSimStop();

    const host = document.getElementById("ecoSim");
    if (!host) return;

    host.innerHTML = `
        <div class="es-lab">

            <h2>3D 災害模擬實驗室</h2>
            <p>花東示意地形｜教學模型，非真實災害預測</p>

            <div class="sf-tools">
                <select id="esMode">
                    <option value="flood">馬太鞍溪・洪水</option>
                    <option value="rock">清水斷崖・落石</option>
                    <option value="wave">七星潭・長浪</option>
                </select>

                <button id="esPlay">開始</button>
                <button id="esReset">重設</button>
            </div>

            <canvas id="esCanvas"
                    aria-label="立體災害示意圖"></canvas>

            <label>
                情境強度
                <output id="esIntensityText">50</output>
                <input id="esIntensity" type="range"
                       min="0" max="100" value="50">
            </label>

            <label>
                模擬時間
                <output id="esTimeText">0</output>
                <input id="esTime" type="range"
                       min="0" max="60" value="0">
            </label>

            <label>
                視角
                <input id="esAngle" type="range"
                       min="0" max="360" value="35">
            </label>

            <label>
                縮放
                <input id="esZoom" type="range"
                       min="60" max="180" value="100">
            </label>

            <div id="esStats" aria-live="polite"></div>
            <p id="esExplain"></p>

        </div>
    `;

    // 統一取得 HTML 元素

    const $e = id => document.getElementById(id);

    const c = $e("esCanvas");
    const ctx = c.getContext("2d");

    if (!ctx) return;

    const modeInput = $e("esMode");
    const playButton = $e("esPlay");
    const resetButton = $e("esReset");

    const intensityInput = $e("esIntensity");
    const timeInput = $e("esTime");
    const angleInput = $e("esAngle");
    const zoomInput = $e("esZoom");

    const intensityText = $e("esIntensityText");
    const timeText = $e("esTimeText");
    const stats = $e("esStats");
    const explain = $e("esExplain");

    // 模擬狀態

    const N = 26;

    let time = 0;
    let playing = false;
    let last = 0;
    let drag = null;
    let angle = 35;

    // 地形高度快取

    const terrainCache = new Map();

    function height(x, y, mode) {
        const key = `${mode}:${x}:${y}`;

        if (!terrainCache.has(key)) {

            const mountain =
                8 * Math.exp(-((x - 4) ** 2) / 24) *
                (0.85 + 0.15 * Math.cos(y * 0.4));

            const surface =
                0.4 * Math.sin(y * 0.7 + x * 0.3);

            const valley = mode === "wave"
                ? Math.max(0, x - 13) * 0.5
                : 2.8 * Math.exp(
                    -((x - 15 - 1.5 * Math.sin(y * 0.3)) ** 2) / 5
                );

            terrainCache.set(
                key,
                Math.max(-2, mountain + surface - valley)
            );
        }

        return terrainCache.get(key);
    }

    // 初始化地形網格

    const cells = [];

    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            cells.push({x, y, depth: 0});
        }
    }

    let previousAngle = null;

    // 更新網格繪製順序

    function sortCells(sin, cos) {
        if (previousAngle === angle) return;

        cells.forEach(cell => {
            cell.depth = cell.x * sin + cell.y * cos;
        });

        cells.sort((a, b) => a.depth - b.depth);

        previousAngle = angle;
    }

    // BFS 洪水與海水覆蓋模型

    let modelKey = "";
    let modelResult = null;

    function model(mode, strength, t) {

        const key = `${mode}:${strength}:${t}`;

        if (key === modelKey && modelResult) {
            return modelResult;
        }

        const level = -1 + strength / 100 * t / 60 * 4;

        const wet = new Set();
        const queue = [];

        function add(x, y) {
            if (x < 0 || y < 0 || x >= N || y >= N) return;

            const k = y * N + x;

            if (wet.has(k) || height(x, y, mode) >= level) return;

            wet.add(k);
            queue.push([x, y]);
        }

        // 洪水：使用 BFS 搜尋相鄰低窪網格

        if (mode === "flood") {

            for (let y = 0; y < N; y++) {
                add(Math.round(15 + 1.5 * Math.sin(y * 0.3)), y);
            }

            for (let i = 0; i < queue.length; i++) {

                const [x, y] = queue[i];

                add(x + 1, y);
                add(x - 1, y);
                add(x, y + 1);
                add(x, y - 1);
            }

        } else if (mode === "wave") {

            // 長浪：判斷海水覆蓋範圍

            for (let y = 0; y < N; y++) {
                for (let x = 14; x < N; x++) {
                    if (height(x, y, mode) < level) {
                        wet.add(y * N + x);
                    }
                }
            }
        }

        modelKey = key;
        modelResult = {level, wet};

        return modelResult;
    }

    // 繪製多邊形

    function poly(points, color) {
        ctx.beginPath();

        points.forEach((v, i) => {
            if (i) ctx.lineTo(...v);
            else ctx.moveTo(...v);
        });

        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();

        ctx.strokeStyle = "#163b3b44";
        ctx.lineWidth = 0.5;
        ctx.stroke();
    }

    // 繪製線條

    function line(points, color, width) {
        ctx.beginPath();

        points.forEach((v, i) => {
            if (i) ctx.lineTo(...v);
            else ctx.moveTo(...v);
        });

        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
    }

    // 繪製模擬畫面

    function draw() {

        if (!c.isConnected) return;

        const w = c.clientWidth;
        const h = c.clientHeight;

        if (!w || !h) return;

        const mode = modeInput.value;
        const strength = Number(intensityInput.value);

        const {level, wet} = model(mode, strength, time);

        const d = Math.min(window.devicePixelRatio || 1, 2);

        const cw = Math.round(w * d);
        const ch = Math.round(h * d);

        if (c.width !== cw || c.height !== ch) {
            c.width = cw;
            c.height = ch;
        }

        ctx.setTransform(d, 0, 0, d, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // 視角與縮放

        const a = angle * Math.PI / 180;
        const sin = Math.sin(a);
        const cos = Math.cos(a);

        const s = Math.min(w / 39, h / 27) *
            (Number(zoomInput.value) / 100);

        // 立體投影

        function p(x, y, z) {
            x -= 13;
            y -= 13;

            return [
                w / 2 + (x * cos - y * sin) * s,
                h * 0.59 + (x * sin + y * cos) * 0.5 * s
                - z * s * 0.85
            ];
        }

        sortCells(sin, cos);

        // 繪製地形與水域

        for (const {x, y} of cells) {

            const z = height(x, y, mode);
            const water = wet.has(y * N + x);

            const shade = Math.round(
                65 + Math.max(0, z) * 9
            );

            function zz(X, Y) {
                const z = height(X, Y, mode);
                return water ? Math.max(z, level) : z;
            }

            poly([
                p(x, y, zz(x, y)),
                p(x + 1, y, zz(x + 1, y)),
                p(x + 1, y + 1, zz(x + 1, y + 1)),
                p(x, y + 1, zz(x, y + 1))
            ], water
                ? "#348eb8"
                : `rgb(${shade},${shade + 35},${shade - 10})`
            );

            // 長浪波紋

            if (water && mode === "wave" &&
                Math.sin(x * 1.3 - time * 0.7 + y * 0.1) > 0.8) {

                line([
                    p(x, y, level + 0.05),
                    p(x, y + 1, level + 0.05)
                ], "#b9e8f4", 1.5);
            }
        }

        // 道路封閉判斷

        const blocked =
            mode === "rock"
                ? time * strength >= 1800
                : mode === "flood"
                    ? wet.has(13 * N + 11)
                    : false;

        // 繪製道路

        const road = Array.from(
            {length: N},
            (_, y) => p(11, y, height(11, y, mode) + 0.12)
        );

        line(road, "#26343a", 7);
        line(road, "#ddd4a6", 1);

        if (blocked) {

            const q = p(
                11, 13,
                height(11, 13, mode) + 0.4
            );

            ctx.fillStyle = "#e75a4e";
            ctx.fillRect(q[0] - 8, q[1] - 8, 16, 16);
        }

        // 落石粒子模擬

        if (mode === "rock") {

            const count = Math.floor(strength * time / 500);

            for (let i = 0; i < count; i++) {

                const x = 3 + (time * 0.45 + i * 1.7) % 9;
                const y = 4 + i * 3.7 % 18;

                const q = p(x, y, height(x, y, mode) + 0.4);

                ctx.beginPath();
                ctx.arc(q[0], q[1], 4, 0, Math.PI * 2);
                ctx.fillStyle = "#e9a25c";
                ctx.fill();
            }
        }

        // 更新模擬資訊

        ctx.fillStyle = "#d6ece5";
        ctx.font = "13px sans-serif";
        ctx.fillText("花東・立體示意地形", 12, 22);

        intensityText.textContent = strength;
        timeText.textContent = Math.floor(time) + " 分";

        stats.textContent =
            `受影響水域網格：${wet.size} / ${N * N}` +
            ` ｜ 示意道路：${blocked ? "封閉" : "未封閉"}` +
            ` ｜ 時間：${Math.floor(time)} 分`;

        explain.textContent = {
            flood: "BFS：從河道出發，使用 Queue 與 Set 搜尋相鄰且低於模擬水位的網格。",
            rock: "以時間與強度的教學門檻觸發道路封閉；落石為示意粒子。",
            wave: "以二維高度網格與時間函數呈現海水覆蓋及波紋。"
        }[mode];
    }

    // 動畫控制

    function tick(now) {

        ecoSimFrame = 0;

        if (!playing || !c.isConnected) return;

        if (last) {
            time = Math.min(
                60,
                time + Math.min(0.1, (now - last) / 1000) * 5
            );
        }

        last = now;
        timeInput.value = time;

        draw();

        if (time >= 60) {
            pause();
            return;
        }

        ecoSimFrame = requestAnimationFrame(tick);
    }

    function pause() {
        playing = false;
        last = 0;

        cancelAnimationFrame(ecoSimFrame);
        ecoSimFrame = 0;

        playButton.textContent = "開始";
    }

    // 開始與暫停

    playButton.onclick = () => {

        if (playing) {
            pause();
            return;
        }

        if (time >= 60) {
            time = 0;
            timeInput.value = 0;
        }

        playing = true;
        last = 0;

        playButton.textContent = "暫停";

        ecoSimFrame = requestAnimationFrame(tick);
    };

    // 重設模擬

    function reset() {

        pause();

        time = 0;
        angle = 35;

        timeInput.value = 0;
        angleInput.value = 35;
        zoomInput.value = 100;
        intensityInput.value = 50;

        draw();
    }

    resetButton.onclick = reset;
    modeInput.onchange = reset;

    // 滑桿操作

    timeInput.oninput = e => {
        time = Number(e.target.value);
        draw();
    };

    angleInput.oninput = e => {
        angle = Number(e.target.value);
        draw();
    };

    intensityInput.oninput = draw;
    zoomInput.oninput = draw;

    // 滑鼠與觸控旋轉

    c.onpointerdown = e => {
        drag = e.clientX;
        c.setPointerCapture(e.pointerId);
    };

    c.onpointermove = e => {

        if (drag === null) return;

        angle = (
            (angle + (e.clientX - drag) * 0.6) % 360 + 360
        ) % 360;

        drag = e.clientX;
        angleInput.value = angle;

        draw();
    };

    c.onpointerup =
    c.onpointercancel =
    c.onlostpointercapture = () => {
        drag = null;
    };

    // 視窗大小改變時重新繪製

    const observer = typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(draw)
        : null;

    if (observer) {
        observer.observe(c);
    } else {
        window.addEventListener("resize", draw);
    }

    // 離開頁面時清除資源

    ecoSimCleanup = () => {
        pause();

        if (observer) observer.disconnect();
        else window.removeEventListener("resize", draw);

        terrainCache.clear();
    };

    // 初始化畫面，不持續播放動畫

    draw();
}
