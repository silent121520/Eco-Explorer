
// ========================
// Stack 堆疊
// ========================

let historyStack = [];

// ========================
// Queue 佇列
// ========================

let queue = [];

// ========================
// Set 集合
// ========================

let fav = new Set();

try {
    const saved = JSON.parse(
        localStorage.getItem("ecoFav") || "[]"
    );

    if (Array.isArray(saved)) {
        fav = new Set(saved.filter(id =>
            Number.isInteger(id) && spots[id]
        ));
    }
} catch (error) {
    console.warn(error);
}

function saveFavorites() {
    try {
        localStorage.setItem(
            "ecoFav", JSON.stringify([...fav])
        );
    } catch (error) {
        console.warn(error);
    }
}

// ========================
// Hash Map
// ========================

const hash = new Map(
    spots.map(s => [s.name, s])
);

// ========================
// Linked List 鏈結串列
// ========================

class ListNode {

    constructor(id) {
        this.id = id;
        this.next = null;
    }
}

class LinkedList {

    constructor() {
        this.head = null;
        this.tail = null;
        this.size = 0;
    }

    append(id) {
        const node = new ListNode(id);

        if (!this.head) {
            this.head = node;
            this.tail = node;
        } else {
            this.tail.next = node;
            this.tail = node;
        }

        this.size++;
    }

    remove(index) {

        if (index < 0 || index >= this.size) {
            return;
        }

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

    toArray() {
        const result = [];
        let current = this.head;

        while (current) {
            result.push(current.id);
            current = current.next;
        }

        return result;
    }
}

const itinerary = new LinkedList();

// 儲存旅遊行程
function saveItinerary() {
    try {
        localStorage.setItem(
            "ecoItinerary",
            JSON.stringify(itinerary.toArray())
        );
    } catch (error) {
        console.warn(error);
    }
}

// 讀取上一次的旅遊行程
function loadItinerary() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("ecoItinerary") || "[]"
        );

        if (Array.isArray(saved)) {
            saved.forEach(id => {
                if (Number.isInteger(id) && spots[id]) {
                    itinerary.append(id);
                }
            });
        }
    } catch (error) {
        console.warn(error);
    }
}

// 依照新順序重建 Linked List
function rebuildItinerary(ids) {

    itinerary.head = null;
    itinerary.tail = null;
    itinerary.size = 0;

    ids.forEach(id => itinerary.append(id));

    saveItinerary();
}

loadItinerary();


// 儲存旅遊行程
function saveItinerary() {
    try {
        localStorage.setItem(
            "ecoItinerary",
            JSON.stringify(itinerary.toArray())
        );
    } catch (error) {
        console.warn(error);
    }
}

// 讀取上一次的旅遊行程
function loadItinerary() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("ecoItinerary") || "[]"
        );

        if (Array.isArray(saved)) {
            saved.forEach(id => {
                if (Number.isInteger(id) && spots[id]) {
                    itinerary.append(id);
                }
            });
        }
    } catch (error) {
        console.warn(error);
    }
}

// 依照新順序重建 Linked List
function rebuildItinerary(ids) {

    itinerary.head = null;
    itinerary.tail = null;
    itinerary.size = 0;

    ids.forEach(id => itinerary.append(id));

    saveItinerary();
}

loadItinerary();


// ========================
// Tree 樹狀資料結構
// ========================

class TreeNode {

    constructor(name) {
        this.name = name;
        this.children = [];
    }

    add(child) {
        this.children.push(child);
    }
}

const speciesTree = new TreeNode("東部生態");

groups.forEach(group => {

    const branch = new TreeNode(group);

    species
        .filter(s => s[1] === group)
        .forEach(s => {
            branch.add(new TreeNode(s[0]));
        });

    speciesTree.add(branch);
});

function renderTree(node) {

    if (node.children.length === 0) {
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
