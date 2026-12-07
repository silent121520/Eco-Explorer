
// Stack 堆疊
let historyStack = [];

// Queue 佇列
let queue = [];

// localStorage 共用讀取函式
function readEcoIds(key) {
    try {
        const saved = JSON.parse(
            localStorage.getItem(key) || "[]"
        );

        return Array.isArray(saved)
            ? saved.filter(id => Number.isInteger(id) && spots[id])
            : [];

    } catch (error) {
        console.warn(error);
        return [];
    }
}

// localStorage 共用儲存函式
function saveEcoIds(key, ids) {
    try {
        localStorage.setItem(key, JSON.stringify(ids));
    } catch (error) {
        console.warn(error);
    }
}

// Set 集合：景點收藏
let fav = new Set(readEcoIds("ecoFav"));

function saveFavorites() {
    saveEcoIds("ecoFav", [...fav]);
}

// Hash Map：景點名稱搜尋
const hash = new Map(
    spots.map(s => [s.name, s])
);

// Linked List 節點
class ListNode {
    constructor(id) {
        this.id = id;
        this.next = null;
    }
}

// Linked List 鏈結串列
class LinkedList {
    constructor() {
        this.head = null;
        this.tail = null;
        this.size = 0;
    }

    // 新增節點
    append(id) {
        const node = new ListNode(id);

        if (this.tail) {
            this.tail.next = node;
        } else {
            this.head = node;
        }

        this.tail = node;
        this.size++;
    }

    // 刪除指定位置的節點
    remove(index) {
        if (index < 0 || index >= this.size) return;

        let current = this.head;
        let previous = null;

        for (let i = 0; i < index; i++) {
            previous = current;
            current = current.next;
        }

        if (previous) {
            previous.next = current.next;
        } else {
            this.head = current.next;
        }

        if (current === this.tail) {
            this.tail = previous;
        }

        this.size--;
    }

    // 轉換成陣列
    toArray() {
        const result = [];

        for (let node = this.head; node; node = node.next) {
            result.push(node.id);
        }

        return result;
    }

    // 清空鏈結串列
    clear() {
        this.head = this.tail = null;
        this.size = 0;
    }
}

// 建立旅遊行程
const itinerary = new LinkedList();

// 儲存旅遊行程
function saveItinerary() {
    saveEcoIds("ecoItinerary", itinerary.toArray());
}

// 讀取旅遊行程
function loadItinerary() {
    itinerary.clear();

    readEcoIds("ecoItinerary").forEach(id =>
        itinerary.append(id)
    );
}

// 依照新順序重建 Linked List
function rebuildItinerary(ids) {
    itinerary.clear();

    ids.forEach(id => itinerary.append(id));

    saveItinerary();
}

// 初始化旅遊行程，只執行一次
loadItinerary();

// Tree 樹狀資料結構
class TreeNode {
    constructor(name) {
        this.name = name;
        this.children = [];
    }

    add(child) {
        this.children.push(child);
    }
}

// 建立生態分類樹
const speciesTree = new TreeNode("東部生態");

groups.forEach(group => {
    const branch = new TreeNode(group);

    species
        .filter(s => s[1] === group)
        .forEach(s => branch.add(new TreeNode(s[0])));

    speciesTree.add(branch);
});

// 遞迴顯示分類樹
function renderTree(node) {
    if (!node.children.length) {
        return `<p>↳ ${node.name}</p>`;
    }

    return `
        <details open>
            <summary>${node.name}</summary>
            <div style="padding-left:15px">
                ${node.children.map(renderTree).join("")}
            </div>
        </details>
    `;
}
