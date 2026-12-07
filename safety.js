// 獨立安全中心；所有分數及路網皆為教學模擬。
class SafetyMaxHeap {
 constructor(){this.items=[];}
 push(x){const a=this.items;a.push(x);let i=a.length-1;while(i>0){let p=Math.floor((i-1)/2);if(a[p].score>=a[i].score)break;[a[p],a[i]]=[a[i],a[p]];i=p;}}
 pop(){const a=this.items;if(!a.length)return null;const top=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;while(true){let l=i*2+1,r=l+1,k=i;if(l<a.length&&a[l].score>a[k].score)k=l;if(r<a.length&&a[r].score>a[k].score)k=r;if(k===i)break;[a[k],a[i]]=[a[i],a[k]];i=k;}}return top;}
}
let safetyHeap=new SafetyMaxHeap();
let safetyHandled=[];
let safetyOverlay=null;
function safetyLevel(n){return n>=80?'高':n>=60?'中':'較低';}
function safetyColor(n){return n>=80?'#b93838':n>=60?'#b77918':'#397a65';}
function safetyLayer(target){const layer=L.layerGroup();for(const h of safetyHazards){L.circleMarker([h.lat,h.lon],{radius:9,color:safetyColor(h.score),fillOpacity:.8,weight:3}).bindPopup(`<strong>${h.name}</strong><p>${h.type}</p><p>${h.advice}</p><small>教學分數 ${h.score}，非即時警報</small>`).addTo(layer);}return layer;}
// 可在原本 showMap() 最後呼叫，加入可切換圖層。
function safetyAttachMap(target){if(!target||!window.L)return;const layer=safetyLayer(target);L.control.layers(null,{'潛在風險（教學）':layer}).addTo(target);}

function safetyPage() {

    if (typeof sortPause === "function") {
        sortPause();
    }

    if (typeof map !== "undefined" && map) {
        map.remove();
        map = null;
    }

    main.innerHTML = `

        <section class="sf-page">

            <header class="sf-banner">

                <small>
                    ECO EXPLORER / SMART SAFETY
                </small>

                <h1>花東智慧防災中心</h1>

                <p>
                    環境風險認識 × 3D 災害模擬
                    × 資料結構應用
                </p>

            </header>

            <div class="sf-warning">
                本平台為教學模擬，
                並非即時災害預警或實際避難導航。
            </div>


            <!-- 子導覽列 -->

            <div class="sf-subnav">

                <button onclick="safetyTab(0)">
                    ⚠️ 危險地帶
                </button>

                <button onclick="safetyTab(1)">
                    🗺️ 風險地圖
                </button>

                <button onclick="safetyTab(2)">
                    🌊 3D 災害模擬
                </button>

                <button onclick="safetyTab(3)">
                    💻 防災演算法
                </button>

            </div>


            <!-- 01 危險地帶 -->

            <div id="sfPanel0" class="sf-card">

                <h2>花東危險地帶圖鑑</h2>

                <p>
                    認識花蓮與臺東的潛在環境風險。
                </p>

                <div class="sf-tools">

                    <select id="sfRegion"
                            onchange="safetyCards()">

                        <option>全部</option>
                        <option>花蓮</option>
                        <option>台東</option>

                    </select>

                    <select id="sfLevel"
                            onchange="safetyCards()">

                        <option>全部</option>
                        <option>高</option>
                        <option>中</option>
                        <option>較低</option>

                    </select>

                </div>

                <div id="sfCards"
                     class="sf-grid"></div>

            </div>


            <!-- 02 風險地圖 -->

            <div id="sfPanel1"
                 class="sf-card" hidden>

                <h2>花東潛在風險地圖</h2>

                <p>
                    標記為教學案例的近似位置，
                    並非實際危險區域邊界。
                </p>

                <div id="sfMap"
                     style="height:550px"></div>

                <p>
                    🔴 高　🟠 中　🟢 較低
                    （教學分數）
                </p>

            </div>


            <!-- 03 立體災害模擬 -->

            <div id="sfPanel2" hidden>

                <div id="ecoSim"></div>

            </div>


            <!-- 04 防災演算法 -->

            <div id="sfPanel3" hidden>

                <div class="sf-card">

                    <h2>
                        Priority Queue 與 Max Heap
                    </h2>

                    <p>
                        優先處理分數最高的模擬案例。
                    </p>

                    <div class="sf-tools">

                        <button onclick="safetyPop()">
                            取出最高優先案例
                        </button>

                        <button onclick="safetyResetHeap()">
                            重設佇列
                        </button>

                    </div>

                    <div id="sfHeap"></div>

                    <div id="sfHandled"></div>

                    <p>
                        插入與取出：O(log n)
                        ｜查看根節點：O(1)
                    </p>

                </div>


                <div class="sf-card">

                    <h2>
                        Dijkstra 封閉節點避讓模擬
                    </h2>

                    <p>
                        觀察道路封閉後，
                        最短路徑如何重新計算。
                    </p>

                    
<h3>選擇模擬封閉節點</h3>

<div style="display:flex;
            flex-wrap:wrap;
            gap:15px;
            margin:15px 0;">

    ${["A", "B", "C", "D", "E", "F"].map(n => `
        <label>
            <input type="checkbox"
                   class="sfClosedNode"
                   value="${n}"
                   onchange="safetyRoute()">

            封閉 ${n}
        </label>
    `).join("")}

</div>

<button onclick="safetyResetRoute()">
    解除全部封閉
</button>


                    <div id="sfRoute"></div>

                    <p>
                        本路網為虛構教學案例。
                    </p>

                </div>

            </div>


            <!-- 官方防災資訊 -->

            <div class="sf-card">

                <h2>官方防災資訊</h2>

                <p>
                    實際出遊前請查詢最新官方公告。
                </p>

                <div class="sf-tools">

                    <a href="https://www.cwa.gov.tw/"
                       target="_blank"
                       rel="noopener">
                        中央氣象署
                    </a>

                    <a href="https://www.thb.gov.tw/"
                       target="_blank"
                       rel="noopener">
                        公路局
                    </a>

                    <a href="https://www.nfa.gov.tw/"
                       target="_blank"
                       rel="noopener">
                        消防署
                    </a>

                    <a href="https://www.ncdr.nat.gov.tw/"
                       target="_blank"
                       rel="noopener">
                        國家災害防救科技中心
                    </a>

                </div>

                <p>緊急救援：119</p>

            </div>

        </section>

    `;

    safetyCards();

    safetyResetHeap();

    safetyRoute();

    safetyTab(0);

}

function safetyCards(){const r=$('sfRegion').value,l=$('sfLevel').value;const h=new SafetyMaxHeap();safetyHazards.filter(x=>(r==='全部'||r===x.region)&&(l==='全部'||l===safetyLevel(x.score))).forEach(x=>h.push(x));let rows=[];while(h.items.length){const x=h.pop();rows.push(`<article class="sf-item"><strong>${x.name}</strong><small>${x.region}｜${x.type}</small><b style="color:${safetyColor(x.score)}">模擬 ${x.score}/100 · ${safetyLevel(x.score)}</b><p>${x.advice}</p></article>`);}$('sfCards').innerHTML=rows.join('')||'無符合案例';}
function safetyResetHeap(){safetyHeap=new SafetyMaxHeap();safetyHandled=[];safetyHazards.forEach(x=>safetyHeap.push(x));safetyDrawHeap();}
function safetyPop(){const x=safetyHeap.pop();if(x)safetyHandled.push(x);safetyDrawHeap();}
function safetyDrawHeap(){const a=safetyHeap.items;let rows=[];for(let i=0,level=0;i<a.length;level++){const count=2**level;rows.push(`<div class="sf-heap-row">${a.slice(i,i+count).map(x=>`<div class="sf-node" style="border-color:${safetyColor(x.score)}"><b>${x.score}</b><small>${x.name}</small></div>`).join('')}</div>`);i+=count;}$('sfHeap').innerHTML=rows.join('')||'佇列已空';$('sfHandled').textContent='已取出：'+(safetyHandled.map(x=>`${x.name} (${x.score})`).join(' → ')||'尚無');}
function safetySim(){const v=[0,1,2,3].map(i=>{const n=Number($('sfInput'+i).value);$('sfVal'+i).textContent=n;return n;});const score=Math.round(v[0]*.35+v[1]*.3+v[2]*.2+v[3]*.15);$('sfScore').innerHTML=`<strong style="color:${safetyColor(score)}">模擬指數 ${score}/100</strong><div class="sf-track"><div style="width:${score}%;background:${safetyColor(score)}"></div></div>`;}
const safetyEdges=[['A','B',2],['B','C',2],['C','F',2],['A','D',3],['D','E',3],['E','F',3],['B','E',5]];

function safetyDijkstra(closed) {

    // 起點或終點封閉，直接回傳無路徑
    if (closed.has("A") || closed.has("F")) {
        return {
            path: [],
            cost: Infinity
        };
    }

    const nodes = ["A", "B", "C", "D", "E", "F"];

    const d = Object.fromEntries(
        nodes.map(n => [n, Infinity])
    );

    const prev = {};

    // 排除所有封閉節點
    const todo = new Set(
        nodes.filter(n => !closed.has(n))
    );

    d.A = 0;

    while (todo.size) {

        const u = [...todo].reduce(
            (a, b) => d[a] <= d[b] ? a : b
        );

        if (!Number.isFinite(d[u])) break;

        todo.delete(u);

        for (const [a, b, w] of safetyEdges) {

            const v = a === u ? b :
                      b === u ? a : null;

            if (
                v &&
                todo.has(v) &&
                d[u] + w < d[v]
            ) {

                d[v] = d[u] + w;
                prev[v] = u;

            }
        }
    }

    // 判斷是否存在可通行路徑
    if (!Number.isFinite(d.F)) {
        return {
            path: [],
            cost: Infinity
        };
    }

    // 回推最短路徑
    let path = ["F"];

    while (path[0] !== "A") {
        path.unshift(prev[path[0]]);
    }

    return {
        path,
        cost: d.F
    };
}


function safetyRoute() {

    // 取得所有被勾選的封閉節點
    const closed = new Set(
        [...document.querySelectorAll(
            ".sfClosedNode:checked"
        )].map(input => input.value)
    );


    // 執行 Dijkstra
    // 如果起點或終點封閉，直接判定無路徑

    const r = closed.has("A") || closed.has("F")
        ? { path: [], cost: Infinity }
        : safetyDijkstra(closed);


    // 保留原本的節點位置

    const pos = {
        A: [30, 90],
        B: [120, 30],
        C: [220, 30],
        D: [120, 150],
        E: [220, 150],
        F: [310, 90]
    };


    // 判斷是否屬於最短路徑

    const active = (a, b) =>
        r.path.some((x, i) =>
            i > 0 &&
            (
                (x === a && r.path[i - 1] === b) ||
                (x === b && r.path[i - 1] === a)
            )
        );


    // 繪製路線圖

    $("sfRoute").innerHTML = `

        <svg viewBox="0 0 340 180"
             width="100%"
             style="max-width:600px">

            ${safetyEdges.map(([a, b, w]) => {

                const [x, y] = pos[a];
                const [xx, yy] = pos[b];

                // 判斷連線是否受到封閉影響

                const blocked =
                    closed.has(a) || closed.has(b);

                return `

                    <line
                        x1="${x}"
                        y1="${y}"
                        x2="${xx}"
                        y2="${yy}"

                        stroke="${
                            blocked
                                ? "#b8c4be"
                                : active(a, b)
                                    ? "#176b58"
                                    : "#b8c4be"
                        }"

                        stroke-width="${
                            !blocked && active(a, b)
                                ? 5 : 2
                        }"

                        stroke-dasharray="${
                            blocked ? "5 5" : "none"
                        }"
                    />

                    <text
                        x="${(x + xx) / 2}"
                        y="${(y + yy) / 2 - 5}"
                        text-anchor="middle"
                        font-size="12">

                        ${w}

                    </text>

                `;

            }).join("")}


            ${Object.entries(pos).map(([n, [x, y]]) => `

                <circle
                    cx="${x}"
                    cy="${y}"
                    r="17"

                    fill="${
                        closed.has(n)
                            ? "#b93838"
                            : "#176b58"
                    }"
                />

                <text
                    x="${x}"
                    y="${y + 5}"
                    fill="white"
                    text-anchor="middle">

                    ${n}

                </text>

            `).join("")}

        </svg>


        <p>
            封閉節點：
            ${[...closed].join("、") || "無"}
        </p>

        <p>
            模擬最短路徑：
            ${r.path.join(" → ") || "無可通行路徑"}
        </p>

        <p>
            路徑權重：
            ${r.path.length ? r.cost : "—"}
        </p>

    `;
}


// 解除全部封閉

function safetyResetRoute() {

    document.querySelectorAll(".sfClosedNode")
        .forEach(input => {
            input.checked = false;
        });

    safetyRoute();

}


function safetyTab(index) {

    // 停止原本的模擬動畫

    if (typeof ecoSimStop === "function") {
        ecoSimStop();
    }


    // 移除原本的地圖

    if (typeof map !== "undefined" && map) {

        map.remove();

        map = null;

    }


    // 切換子頁面

    for (let i = 0; i < 4; i++) {

        $("sfPanel" + i).hidden = i !== index;

    }


    // 更新按鈕樣式

    document.querySelectorAll(".sf-subnav button")
        .forEach((button, i) => {

            button.classList.toggle(
                "active",
                i === index
            );

        });


    // 開啟風險地圖

    if (index === 1) {

        if (!window.L) {

            $("sfMap").textContent =
                "地圖載入失敗，請確認網路連線。";

            return;

        }

        const m = L.map("sfMap", {

            minZoom: 8,

            maxZoom: 19,

            maxBounds: [
                [21.85, 120.65],
                [24.45, 122.15]
            ],

            maxBoundsViscosity: 1

        }).fitBounds([

            [22.79, 121.19],

            [24.22, 121.69]

        ], {

            padding: [20, 20]

        });


        L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {

                maxZoom: 19,

                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

            }
        ).addTo(m);


        safetyLayer(m).addTo(m);


        if (typeof map !== "undefined") {

            map = m;

        }

        requestAnimationFrame(() => {

            if ($("sfMap") &&
                !$("sfPanel1").hidden) {

                m.invalidateSize();

            }

        });

    }


    // 開啟 3D 災害模擬

    if (index === 2) {

        if (typeof ecoSimMount === "function") {

            ecoSimMount();

        } else {

            $("ecoSim").textContent =
                "模擬程式尚未載入，請確認 simulation3d.js。";

        }

    }

}
