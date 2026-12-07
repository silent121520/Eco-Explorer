
let quizRound = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let quizSelected = -1;
let quizLevel = "";
let quizMistakes = [];

// Fisher-Yates 隨機洗牌演算法
function shuffleQuiz(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

// 挑戰模式設定
const quizModes = [
    ["🌱", "初級挑戰", 5],
    ["🌿", "進階挑戰", 10],
    ["🏆", "生態達人", 20]
];

// 共用統計區塊
function quizSummary(items) {
    return `
        <div class="quiz-summary">
            ${items.map(([value, label]) => `
                <div>
                    <h2>${value}</h2>
                    ${label}
                </div>
            `).join("")}
        </div>
    `;
}

// 重設答題狀態
function resetQuizAnswer() {
    quizAnswered = false;
    quizSelected = -1;
}

// 闖關選單
function quiz() {
    main.innerHTML = `
        <div class="quiz-new">

            <div class="quiz-banner">
                <h1>🏆 東部生態知識挑戰賽</h1>
                <p>每一次挑戰，都是全新的題目組合！</p>
            </div>

            ${quizSummary([
                [questions.length, "題庫總數"],
                [new Set(questions.map(q => q.category)).size, "生態主題"],
                [quizModes.length, "挑戰模式"]
            ])}

            <h2>選擇你的挑戰模式</h2>

            ${quizModes.map(([emoji, level, count]) => `
                <div class="quiz-mode">
                    <h2>${emoji} ${level}</h2>
                    <p>隨機抽取 ${count} 道題目</p>
                    <button onclick="startQuiz(${count},'${level}')">
                        開始挑戰
                    </button>
                </div>
            `).join("")}

            <div class="quiz-feedback">
                <strong>遊戲規則</strong>
                <p>每次開始都會重新隨機抽題。</p>
                <p>同一場挑戰不會重複出題。</p>
                <p>每題的選項順序也會隨機排列。</p>
                <p>挑戰結束後可以複習答錯的題目。</p>
            </div>

        </div>
    `;
}

// 開始挑戰
function startQuiz(count, level) {
    quizIndex = 0;
    quizScore = 0;
    quizMistakes = [];
    quizLevel = level;

    resetQuizAnswer();

    quizRound = shuffleQuiz(questions)
        .slice(0, count)
        .map(question => {

            const options = shuffleQuiz(question.options);

            return {
                ...question,
                options,
                answer: options.indexOf(
                    question.options[question.answer]
                )
            };
        });

    renderQuizQuestion();
}

// 顯示題目
function renderQuizQuestion() {
    const question = quizRound[quizIndex];
    const correct = quizSelected === question.answer;

    const progress = Math.round(
        quizIndex / quizRound.length * 100
    );

    main.innerHTML = `
        <div class="quiz-new">

            <div class="quiz-banner">
                <h2>${quizLevel}</h2>
                <p>第 ${quizIndex + 1} / ${quizRound.length} 題</p>
            </div>

            <div class="quiz-progress-info">
                <strong>答對 ${quizScore} 題</strong>
                <strong>已完成 ${progress}%</strong>
            </div>

            <div class="quiz-progress">
                <div style="width:${progress}%"></div>
            </div>

            <div class="quiz-question-card">

                <span class="quiz-tag">${question.category}</span>

                <h2>${question.q}</h2>

                <div class="quiz-options">

                    ${question.options.map((option, i) => `
                        <button
                            class="quiz-option ${
                                !quizAnswered ? "" :
                                i === question.answer ? "quiz-right" :
                                i === quizSelected ? "quiz-error" : ""
                            }"
                            onclick="submitQuizAnswer(${i})"
                            ${quizAnswered ? "disabled" : ""}
                        >
                            ${"ABCD"[i]}. ${option}
                        </button>
                    `).join("")}

                </div>

                ${quizAnswered ? `
                    <div class="quiz-feedback">

                        <h3 class="${correct
                            ? "quiz-good-text"
                            : "quiz-bad-text"}">

                            ${correct
                                ? "✓ 回答正確！"
                                : "✗ 回答錯誤，再接再厲！"}
                        </h3>

                        <p>
                            <strong>正確答案：</strong>
                            ${question.options[question.answer]}
                        </p>

                        <p>${question.explanation}</p>

                        <button onclick="nextQuizQuestion()">
                            ${quizIndex === quizRound.length - 1
                                ? "查看挑戰成績"
                                : "下一題 →"}
                        </button>

                    </div>
                ` : ""}

            </div>

            <button onclick="leaveQuiz()">
                返回挑戰選單
            </button>

        </div>
    `;
}

// 判斷答案
function submitQuizAnswer(index) {
    if (quizAnswered) return;

    quizAnswered = true;
    quizSelected = index;

    const question = quizRound[quizIndex];

    if (index === question.answer) {
        quizScore++;
    } else {
        quizMistakes.push({
            question: question.q,
            selected: question.options[index],
            correct: question.options[question.answer],
            explanation: question.explanation
        });
    }

    renderQuizQuestion();
}

// 下一題
function nextQuizQuestion() {
    if (!quizAnswered) return;

    quizIndex++;
    resetQuizAnswer();

    if (quizIndex >= quizRound.length) {
        showQuizResult();
    } else {
        renderQuizQuestion();
    }
}

// 成績評級設定
const quizRanks = [
    [100, "👑 完美生態達人", "太厲害了！所有題目都答對了！"],
    [80, "🏆 東部生態達人", "你對東部生態有很棒的認識！"],
    [60, "🌿 生態探索高手", "表現不錯，繼續探索自然！"],
    [0, "🌱 生態探索新手", "多閱讀生物圖鑑，再來挑戰吧！"]
];

// 顯示最後成績
function showQuizResult() {
    const total = quizRound.length;
    const percent = Math.round(quizScore / total * 100);

    const [, rank, message] = quizRanks.find(
        ([minimum]) => percent >= minimum
    );

    main.innerHTML = `
        <div class="quiz-new">

            <div class="quiz-final">
                <h1>${rank}</h1>
                <div class="quiz-score">${percent} 分</div>
                <p>${message}</p>
            </div>

            ${quizSummary([
                [total, "總題數"],
                [quizScore, "答對題數"],
                [total - quizScore, "答錯題數"]
            ])}

            <h2>📝 錯題複習</h2>

            ${quizMistakes.map((item, i) => `
                <div class="quiz-feedback">

                    <h3>${i + 1}. ${item.question}</h3>

                    <p class="quiz-bad-text">
                        你的答案：${item.selected}
                    </p>

                    <p class="quiz-good-text">
                        正確答案：${item.correct}
                    </p>

                    <p>${item.explanation}</p>

                </div>
            `).join("") || "<p>🎉 恭喜你，沒有答錯任何題目！</p>"}

            <div class="quiz-actions">

                <button onclick="startQuiz(${total},'${quizLevel}')">
                    ↻ 重新隨機挑戰
                </button>

                <button onclick="quiz()">
                    返回挑戰選單
                </button>

            </div>

        </div>
    `;
}

// 離開挑戰
function leaveQuiz() {
    if (confirm("確定要離開目前的挑戰嗎？")) {
        quiz();
    }
}
