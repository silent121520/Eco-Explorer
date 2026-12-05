
let qi = 0;
let score = 0;
let answered = false;
let selectedAnswer = -1;

function quiz() {

    if (qi >= questions.length) {

        const percent = Math.round(
            score / questions.length * 100
        );

        const achievement =
            percent >= 80 ? "🏆 生態達人" :
            percent >= 50 ? "🥈 探索高手" :
                            "🌱 初級探索者";

        main.innerHTML = `
            <div class="card stat">
                <h1>${achievement}</h1>
                <h2>${percent} 分</h2>
                <p>答對 ${score} / ${questions.length} 題</p>

                <button onclick="restartQuiz()">
                    重新挑戰
                </button>
            </div>
        `;

        return;
    }

    const q = questions[qi];

    main.innerHTML = `
        <h2>🏆 生態知識闖關</h2>

        <div class="card">

            <p>
                第 ${qi + 1} / ${questions.length} 題
                ｜答對 ${score} 題
            </p>

            <div class="progress">
                <div class="progress-fill"
                     style="width:${
                         (qi + Number(answered)) /
                         questions.length * 100
                     }%">
                </div>
            </div>

            <h2>${q.q}</h2>

            ${q.options.map((option, i) => `
                <p>
                    <button onclick="answer(${i})"
                            ${answered ? "disabled" : ""}>
                        ${String.fromCharCode(65 + i)}.
                        ${option}
                    </button>
                </p>
            `).join("")}

            <div id="feedback"></div>

        </div>
    `;

    if (answered) {

        $("feedback").innerHTML = `
            <div class="result">

                <p class="${
                    selectedAnswer === q.answer
                    ? "correct" : "wrong"
                }">

                    ${selectedAnswer === q.answer
                        ? "✔ 回答正確"
                        : "✘ 回答錯誤"}

                </p>

                <p>正確答案：${q.options[q.answer]}</p>

                <p>${q.explanation}</p>

                <button onclick="nextQuestion()">
                    ${qi === questions.length - 1
                        ? "查看成績"
                        : "下一題"}
                </button>

            </div>
        `;
    }
}

function answer(index) {

    if (answered) return;

    selectedAnswer = index;
    answered = true;

    if (index === questions[qi].answer) {
        score++;
    }

    quiz();
}

function nextQuestion() {

    if (!answered) return;

    qi++;
    answered = false;
    selectedAnswer = -1;

    quiz();
}

function restartQuiz() {

    qi = 0;
    score = 0;
    answered = false;
    selectedAnswer = -1;

    quiz();
}
