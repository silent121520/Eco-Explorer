
# 🌿 Eco Explorer

## 花東智慧生態探索與防災平台

本專案為資料結構與演算法課程期末專題。

結合花蓮及台東的自然生態、智慧旅遊與災害防治，
透過互動式網站展示資料結構與演算法在生活中的實際應用。

以生態探索為核心，整合景點搜尋、物種辨識知識、
旅遊行程規劃、排序視覺化、路線分析及災害模擬，
讓使用者在探索東部自然環境的同時，
學習資料結構與演算法的運作原理。

## 🌐 網站連結

https://silent121520.github.io/Eco-Explorer/

## 📌 網站功能

### 1. 生態景點探索

- 30 個花蓮及台東生態景點
- 景點詳細介紹
- 關鍵字搜尋
- 地區及生態類型篩選
- 景點收藏
- 瀏覽歷史紀錄
- 待探索景點管理

### 2. 互動式生態地圖

- Leaflet 互動式地圖
- OpenStreetMap 真實地圖
- 花蓮及台東地區篩選
- 生態類型彩色標記
- 景點定位與詳細資訊
- Google Maps 外部地圖連結

### 3. 生物圖鑑

- 50 種生物圖鑑資料
- 生態分類與關鍵字搜尋
- 生物棲息環境介紹
- 生物知識與特色
- 生物收藏
- 生態探索進度
- Tree 生物分類展示

### 4. 生態知識挑戰賽

- 60 道生態知識題庫
- 6 大生態主題
- 初級挑戰：5 題
- 進階挑戰：10 題
- 生態達人：20 題
- Fisher-Yates 隨機抽題
- 選項隨機排列
- 答題進度與成績統計
- 答案解析
- 錯題複習

### 5. 智慧旅遊行程規劃

- 景點收藏管理
- Linked List 自訂旅遊行程
- 新增及刪除行程景點
- 調整景點順序
- 依照地理位置排序
- 行程路線地圖
- 景點直線距離估算
- 行程災害風險分析
- Queue 待探索景點管理
- localStorage 行程儲存

### 6. 路線演算法實驗室

- Graph 景點路線網路
- Dijkstra 最短路徑
- BFS 廣度優先搜尋
- DFS 深度優先搜尋
- 搜尋過程動態展示
- 路線距離統計
- 走訪節點數量統計
- 路線圖縮放與拖曳

### 7. 資料統計與搜尋

- 景點地區統計
- 生態類型統計
- 生物分類樹
- Linear Search 線性搜尋
- Binary Search 二元搜尋
- Hash Search 雜湊搜尋
- 搜尋過程展示

### 8. 智慧景點排序實驗室

支援五種排序演算法：

- Bubble Sort 氣泡排序
- Insertion Sort 插入排序
- Selection Sort 選擇排序
- Merge Sort 合併排序
- Quick Sort 快速排序

排序實驗室功能：

- 隨機抽取景點資料
- 自訂數字排序
- 景點緯度排序
- 距離花蓮市中心排序
- 景點名稱排序
- 升冪及降冪排序
- 橫向長條圖視覺化
- 陣列方塊視覺化
- Key 與 Pivot 展示
- 動畫播放與暫停
- 播放速度調整
- 上一步與下一步
- 比較次數統計
- 主陣列寫入次數統計
- 排序結果加入旅遊行程

### 9. 智慧防災中心

- 東部災害風險資料
- 災害風險分級
- 災害風險地圖
- Priority Queue 災害處理順序
- Max Heap 風險優先排序
- Dijkstra 替代路線分析
- 模擬道路節點封閉
- 行程災害風險提醒

### 10. 3D 災害模擬實驗室

提供三種災害教學情境：

- 馬太鞍溪洪水模擬
- 清水斷崖落石模擬
- 七星潭長浪模擬

模擬功能：

- Canvas 立體地形投影
- 災害情境強度調整
- 模擬時間控制
- 地形視角旋轉
- 地形縮放
- BFS 洪水擴散
- 落石粒子模擬
- 海水覆蓋與波紋模擬
- 受影響網格統計
- 示意道路封閉判斷
- 地形高度快取

## 🧩 資料結構

| 資料結構 | 中文名稱 | 實際應用 |
|---|---|---|
| Array | 陣列 | 景點、生物、題庫及排序資料 |
| Object | 物件 | 景點資訊與生物資料 |
| Stack | 堆疊 | 景點瀏覽歷史紀錄 |
| Queue | 佇列 | 待探索景點與 BFS 搜尋 |
| Linked List | 鏈結串列 | 自訂旅遊行程 |
| Tree | 樹 | 生物分類樹 |
| Graph | 圖形 | 景點路線與道路網路 |
| Map | 映射表 | 景點名稱查詢與地形快取 |
| Set | 集合 | 收藏及已走訪節點紀錄 |
| Priority Queue | 優先佇列 | 災害處理優先順序 |
| Max Heap | 最大堆積 | 高風險災害優先處理 |
| Grid | 網格 | 地形與災害擴散模型 |

## ⚙️ 演算法

### 路線與圖形搜尋

| 演算法 | 中文名稱 | 應用 |
|---|---|---|
| Dijkstra | 最短路徑演算法 | 景點路線與替代道路 |
| BFS | 廣度優先搜尋 | 景點走訪與洪水擴散 |
| DFS | 深度優先搜尋 | 景點路線探索 |

### 資料搜尋

| 演算法 | 中文名稱 | 時間複雜度 |
|---|---|---|
| Linear Search | 線性搜尋 | O(n) |
| Binary Search | 二元搜尋 | O(log n) |
| Hash Search | 雜湊搜尋 | 平均 O(1) |

### 排序演算法

| 演算法 | 最佳情況 | 平均情況 | 最差情況 |
|---|---|---|---|
| Bubble Sort | O(n) | O(n²) | O(n²) |
| Insertion Sort | O(n) | O(n²) | O(n²) |
| Selection Sort | O(n²) | O(n²) | O(n²) |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) |
| Quick Sort | O(n log n) | O(n log n) | O(n²) |

以上為排序演算法本身的時間複雜度，
不包含視覺化動畫快照及網頁繪製成本。

### 其他演算法與技術

- Fisher-Yates Shuffle：題目、選項及景點隨機排列
- Haversine Formula：景點直線距離計算
- Recursion：分類樹走訪與遞迴排序
- Heap Operations：災害優先佇列管理
- Caching：減少重複地形高度計算

## 💻 開發技術

| 技術 | 用途 |
|---|---|
| HTML5 | 網站結構 |
| CSS3 | 網站版面與視覺設計 |
| JavaScript | 網站互動及演算法 |
| Leaflet | 互動式地圖 |
| OpenStreetMap | 地圖底圖 |
| Canvas API | 立體災害模擬 |
| SVG | 路線演算法視覺化 |
| localStorage | 收藏及行程資料儲存 |
| GitHub | 程式碼版本管理 |
| GitHub Pages | 靜態網站部署 |

## 📁 專案資料夾

    Eco-Explorer/
    ├── index.html
    ├── README.md
    ├── hazards.js
    ├── safety.js
    │
    ├── css/
    │   ├── style.css
    │   └── simulation3d.css
    │
    ├── data/
    │   ├── spots.js
    │   ├── species.js
    │   └── questions.js
    │
    └── js/
        ├── structures.js
        ├── algorithms.js
        ├── map.js
        ├── quiz.js
        ├── sorting.js
        ├── simulation3d.js
        └── app.js

## 📄 檔案說明

| 檔案 | 主要用途 |
|---|---|
| index.html | 網站入口及外部套件載入 |
| style.css | 網站主要樣式 |
| simulation3d.css | 災害模擬介面樣式 |
| spots.js | 30 個生態景點資料 |
| species.js | 50 種生物圖鑑資料 |
| questions.js | 60 道生態知識題庫 |
| structures.js | 資料結構核心 |
| algorithms.js | 路線及搜尋演算法 |
| map.js | 互動式地圖 |
| quiz.js | 生態知識挑戰賽 |
| sorting.js | 排序演算法實驗室 |
| simulation3d.js | 立體災害模擬 |
| hazards.js | 災害風險資料 |
| safety.js | 智慧防災功能 |
| app.js | 網站主程式及頁面管理 |

## 🚀 執行方式

### 方法一：GitHub Pages

直接開啟：

https://silent121520.github.io/Eco-Explorer/

### 方法二：本機執行

1. 下載或 Clone 本專案。
2. 使用 VS Code 開啟專案資料夾。
3. 安裝 Live Server 擴充套件。
4. 開啟 index.html。
5. 選擇 Open with Live Server。

本專案為靜態網站，
不需要額外建立資料庫或後端伺服器。

## 🎯 專案目標

- 將資料結構與演算法應用於實際生活。
- 提升使用者對花東自然生態的認識。
- 提供互動式演算法學習環境。
- 結合智慧旅遊與行程規劃。
- 建立基本的災害風險與防災觀念。
- 透過視覺化降低演算法的學習難度。

## ⚠️ 注意事項

- 本網站為資料結構與演算法課程展示原型。
- 景點座標及路線距離為近似教學資料。
- 景點路線不代表實際道路導航結果。
- 生物圖鑑不代表實際景點物種調查紀錄。
- 災害風險分數為教學示意資料。
- 3D 災害模擬為簡化的立體投影模型，
  並非真實物理災害模擬。
- 災害模擬結果不可作為實際避難或防災決策依據。
- 實際災害資訊應以政府及相關主管機關公告為準。
- 地圖功能需要網路連線。
- 地圖資料須遵守相關服務提供者的使用條款。

## 📚 地圖資料與技術來源

- Leaflet：https://leafletjs.com/
- OpenStreetMap：https://www.openstreetmap.org/
- OpenStreetMap contributors：
  https://www.openstreetmap.org/copyright
- MDN Web Docs：https://developer.mozilla.org/
- GitHub Pages：https://pages.github.com/

---

🌿 Eco Explorer

探索東部生態，學習資料結構，
結合智慧旅遊與防災科技。
