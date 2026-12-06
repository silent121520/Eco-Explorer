
// ============================
// 生態知識挑戰賽
// ============================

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

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [result[i], result[j]] =
        [result[j], result[i]];
    }

    return result;
}


// 闖關選單

function quiz() {

    main.innerHTML = `

        <div class="quiz-new">

            <div class="quiz-banner">

                <h1>🏆 東部生態知識挑戰賽</h1>

                <p>每一次挑戰，都是全新的題目組合！</p>

            </div>

            <div class="quiz-summary">

                <div>
                    <h2>${questions.length}</h2>
                    題庫總數
                </div>

                <div>
                    <h2>6</h2>
                    生態主題
                </div>

                <div>
                    <h2>3</h2>
                    挑戰模式
                </div>

            </div>

            <h2>選擇你的挑戰模式</h2>

            <div class="quiz-mode">

                <h2>🌱 初級挑戰</h2>

                <p>隨機抽取 5 道題目</p>

                <button onclick="startQuiz(5,'初級挑戰')">
                    開始挑戰
                </button>

            </div>

            <div class="quiz-mode">

                <h2>🌿 進階挑戰</h2>

                <p>隨機抽取 10 道題目</p>

                <button onclick="startQuiz(10,'進階挑戰')">
                    開始挑戰
                </button>

            </div>

            <div class="quiz-mode">

                <h2>🏆 生態達人</h2>

                <p>隨機抽取 20 道題目</p>

                <button onclick="startQuiz(20,'生態達人')">
                    開始挑戰
                </button>

            </div>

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
    quizAnswered = false;
    quizSelected = -1;
    quizMistakes = [];
    quizLevel = level;

    // 隨機抽取題目

    quizRound = shuffleQuiz(questions)
        .slice(0, count)
        .map(question => {

            // 記錄原本的正確答案

            const correctText =
                question.options[question.answer];

            // 隨機排列選項

            const newOptions =
                shuffleQuiz(question.options);

            return {

                ...question,

                options: newOptions,

                answer: newOptions.indexOf(
                    correctText
                )

            };

        });

    renderQuizQuestion();
}


// 顯示題目

function renderQuizQuestion() {

    const question = quizRound[quizIndex];

    const progress = Math.round(
        quizIndex / quizRound.length * 100
    );

    main.innerHTML = `

        <div class="quiz-new">

            <div class="quiz-banner">

                <h2>${quizLevel}</h2>

                <p>第 ${quizIndex + 1} /
                ${quizRound.length} 題</p>

            </div>

            <div class="quiz-progress-info">

                <strong>答對 ${quizScore} 題</strong>

                <strong>已完成 ${progress}%</strong>

            </div>

            <div class="quiz-progress">

                <div style="width:${progress}%"></div>

            </div>

            <div class="quiz-question-card">

                <span class="quiz-tag">
                    ${question.category}
                </span>

                <h2>${question.q}</h2>

                <div class="quiz-options">

                    ${question.options.map((option, i) => `

                        <button
                            class="quiz-option
                            ${quizAnswered
                                ? i === question.answer
                                    ? 'quiz-right'
                                    : i === quizSelected
                                        ? 'quiz-error'
                                        : ''
                                : ''}"

                            onclick="submitQuizAnswer(${i})"

                            ${quizAnswered ? 'disabled' : ''}
                        >

                            ${["A","B","C","D"][i]}.
                            ${option}

                        </button>

                    `).join("")}

                </div>

                ${quizAnswered ? `

                    <div class="quiz-feedback">

                        <h3 class="${quizSelected === question.answer
                            ? 'quiz-good-text'
                            : 'quiz-bad-text'}">

                            ${quizSelected === question.answer
                                ? '✓ 回答正確！'
                                : '✗ 回答錯誤，再接再厲！'}

                        </h3>

                        <p>

                            <strong>正確答案：</strong>

                            ${question.options[question.answer]}

                        </p>

                        <p>${question.explanation}</p>

                        <button onclick="nextQuizQuestion()">

                            ${quizIndex === quizRound.length - 1
                                ? '查看挑戰成績'
                                : '下一題 →'}

                        </button>

                    </div>

                ` : ''}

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

    quizAnswered = false;
    quizSelected = -1;

    if (quizIndex >= quizRound.length) {

        showQuizResult();

    } else {

        renderQuizQuestion();
    }
}


// 顯示最後成績

function showQuizResult() {

    const total = quizRound.length;

    const percent = Math.round(
        quizScore / total * 100
    );

    let rank = "";
    let message = "";

    if (percent === 100) {

        rank = "👑 完美生態達人";

        message = "太厲害了！所有題目都答對了！";

    } else if (percent >= 80) {

        rank = "🏆 東部生態達人";

        message = "你對東部生態有很棒的認識！";

    } else if (percent >= 60) {

        rank = "🌿 生態探索高手";

        message = "表現不錯，繼續探索自然！";

    } else {

        rank = "🌱 生態探索新手";

        message = "多閱讀生物圖鑑，再來挑戰吧！";

    }

    main.innerHTML = `

        <div class="quiz-new">

            <div class="quiz-final">

                <h1>${rank}</h1>

                <div class="quiz-score">

                    ${percent} 分

                </div>

                <p>${message}</p>

            </div>

            <div class="quiz-summary">

                <div>
                    <h2>${total}</h2>
                    總題數
                </div>

                <div>
                    <h2>${quizScore}</h2>
                    答對題數
                </div>

                <div>
                    <h2>${total - quizScore}</h2>
                    答錯題數
                </div>

            </div>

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

            `).join("") || '<p>🎉 恭喜你，沒有答錯任何題目！</p>'}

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
