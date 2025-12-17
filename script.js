// Audio System
const AudioSys = {
    ctx: null,
    init() {
        try {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    },
    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },
    playCorrect() {
        if (!this.ctx) this.init();
        this.resume();
        if (!this.ctx) return;

        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.exponentialRampToValueAtTime(1200, t + 0.1);

        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);

        osc.start(t);
        osc.stop(t + 0.3);

        // Correct chime part 2
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(1200, t + 0.1);
        osc2.frequency.linearRampToValueAtTime(1600, t + 0.2);
        gain2.gain.setValueAtTime(0.1, t + 0.1);
        gain2.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
        osc2.start(t + 0.1);
        osc2.stop(t + 0.4);
    },
    playIncorrect() {
        if (!this.ctx) this.init();
        this.resume();
        if (!this.ctx) return;

        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.exponentialRampToValueAtTime(100, t + 0.3);

        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);

        osc.start(t);
        osc.stop(t + 0.3);
    }
};

const App = {
    state: {
        currentView: 'home',
        selectedGrade: null,
        selectedCategory: null,
        activeQuestions: [],
        wrongQuestions: [],
        score: 0,
        isReviewMode: false,
        isRandomMode: false
    },

    init() {
        // Init audio listener
        document.body.addEventListener('click', () => {
            if (AudioSys.ctx && AudioSys.ctx.state === 'suspended') {
                AudioSys.resume();
            } else if (!AudioSys.ctx) {
                AudioSys.init();
            }
        }, { once: true });

        this.render();

        // Header click listener
        const logo = document.querySelector('.logo');
        if (logo) {
            logo.addEventListener('click', () => {
                this.state.currentView = 'home';
                this.render();
            });
            logo.style.cursor = 'pointer';
        }
    },

    // Utility to shuffle array
    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    },

    render() {
        const main = document.getElementById('main-content');
        if (!main) return;
        main.innerHTML = '';

        switch (this.state.currentView) {
            case 'home':
                this.renderHome(main);
                break;
            case 'grade':
                this.renderGradeSelection(main);
                break;
            case 'category':
                this.renderCategorySelection(main);
                break;
            case 'quiz':
                this.renderQuiz(main);
                break;
            case 'result':
                this.renderResult(main);
                break;
            default:
                this.renderHome(main);
        }
    },

    renderHome(container) {
        const section = document.createElement('section');
        section.className = 'view-home fade-in';
        section.innerHTML = `
            <div class="hero" style="text-align: center;">
                <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem; color: var(--text-main);">中学理科<br>完全攻略</h1>
                <p style="margin-bottom: 2rem; color: var(--text-muted);">クイズで楽しく理科の基礎をマスターしよう！</p>
                
                <button class="btn-primary" onclick="App.startApp()">学習を始める</button>
                <div style="margin-top: 1rem;">
                    <button class="btn-secondary" style="border: 2px solid var(--accent-color); color: var(--primary-dark); font-weight: bold;" onclick="App.startRandomTest()">🎲 ランダム全問テスト</button>
                </div>
            </div>
        `;
        container.appendChild(section);
    },

    startApp() {
        // Updated flow: Start with Grade Selection
        this.state.currentView = 'grade';
        this.render();
    },

    // New: Grade Selection View
    renderGradeSelection(container) {
        const section = document.createElement('section');
        section.className = 'view-grade fade-in';

        const title = document.createElement('h2');
        title.className = 'section-title';
        title.textContent = '学年を選んでください';
        section.appendChild(title);

        const grid = document.createElement('div');
        grid.className = 'grade-grid';

        const grades = [
            { id: 1, name: '中学１年生', icon: '1️⃣' },
            { id: 2, name: '中学２年生', icon: '2️⃣' },
            { id: 3, name: '中学３年生', icon: '3️⃣' }
        ];

        grades.forEach(grade => {
            const card = document.createElement('button');
            card.className = 'grade-card';

            // Container for name and regular selection
            const content = document.createElement('div');
            content.onclick = (e) => {
                // Prevent bubbling if clicking buttons inside (though we separated them now)
                App.selectGrade(grade.id);
            };
            content.style.width = '100%';

            content.innerHTML = `
                <div class="grade-icon">${grade.icon}</div>
                <div class="grade-name">${grade.name}</div>
            `;

            // Specific Random Test Button
            const randomBtn = document.createElement('button');
            randomBtn.className = 'btn-secondary';
            randomBtn.style.marginTop = '1rem';
            randomBtn.style.fontSize = '0.9rem';
            randomBtn.style.border = '1px solid var(--primary-light)';
            randomBtn.style.borderRadius = '2rem';
            randomBtn.style.padding = '0.3rem 1rem';
            randomBtn.innerHTML = '🎲 総合テスト';
            randomBtn.onclick = (e) => {
                e.stopPropagation();
                App.startRandomTest(grade.id);
            };

            card.appendChild(content);
            card.appendChild(randomBtn);

            grid.appendChild(card);
        });

        section.appendChild(grid);

        // Add back button
        const backBtn = document.createElement('button');
        backBtn.className = 'btn-secondary';
        backBtn.textContent = 'タイトルに戻る';
        backBtn.style.marginTop = '2rem';
        backBtn.onclick = () => {
            this.state.currentView = 'home';
            this.render();
        };
        section.appendChild(backBtn);

        container.appendChild(section);
    },

    // Ranking System Helpers
    getRankingKey(categoryId) {
        return `quiz_ranking_${categoryId}`;
    },

    saveRecord(categoryId, score, total) {
        if (this.state.isReviewMode) return;

        const key = this.getRankingKey(categoryId);
        const records = JSON.parse(localStorage.getItem(key) || '[]');

        const newRecord = {
            score: score,
            total: total,
            date: new Date().toLocaleDateString() // Simple date
        };

        records.push(newRecord);

        // Sort: Higher score (percentage) first
        records.sort((a, b) => {
            const pA = a.score / a.total;
            const pB = b.score / b.total;
            return pB - pA;
        });

        // Keep top 5
        const top5 = records.slice(0, 5);
        localStorage.setItem(key, JSON.stringify(top5));
    },

    getRanking(categoryId) {
        const key = this.getRankingKey(categoryId);
        return JSON.parse(localStorage.getItem(key) || '[]');
    },

    getBestScore(categoryId) {
        const ranking = this.getRanking(categoryId);
        return ranking.length > 0 ? ranking[0] : null;
    },

    selectGrade(grade) {
        this.state.selectedGrade = grade;
        this.state.currentView = 'category';
        this.render();
    },

    startRandomTest(targetGrade = null) {
        if (typeof QUIZ_DATA === 'undefined') return;

        // Gather questions
        let candidateQuestions = [];

        // 1. Get all categories
        const categories = QUIZ_DATA.categories || [];

        categories.forEach(cat => {
            // Filter by grade if targetGrade is specified
            if (targetGrade !== null && cat.grade !== targetGrade) {
                return;
            }

            const questions = QUIZ_DATA.questions[cat.id] || [];
            candidateQuestions = candidateQuestions.concat(questions);
        });

        if (candidateQuestions.length === 0) {
            alert('問題データがありません。');
            return;
        }

        // Shuffle and pick, say, 15 questions max
        const shuffled = this.shuffleArray(candidateQuestions);
        const testQuestions = shuffled.slice(0, 15);

        // Prep similar to startQuiz
        const randomizedQuestions = testQuestions.map(q => {
            const questionCopy = JSON.parse(JSON.stringify(q));
            const correctText = questionCopy.options[questionCopy.a];
            questionCopy.options = this.shuffleArray(questionCopy.options);
            questionCopy.a = questionCopy.options.indexOf(correctText);
            return questionCopy;
        });

        this.state.activeQuestions = randomizedQuestions;
        // Unique ID for ranking purposes: 'random_all' or 'random_grade_1', etc.
        this.state.selectedCategory = targetGrade ? `random_grade_${targetGrade}` : 'random_all';
        this.state.wrongQuestions = [];
        this.state.isReviewMode = false;
        this.state.isRandomMode = true;
        this.state.currentQuestionIndex = 0;
        this.state.score = 0;
        this.state.isAnswered = false;
        this.state.currentView = 'quiz';
        this.render();
    },

    renderCategorySelection(container) {
        const section = document.createElement('section');
        section.className = 'view-category fade-in';

        const title = document.createElement('h2');
        title.className = 'section-title';
        title.innerHTML = `中学${this.state.selectedGrade}年生<br><span style="font-size: 0.8em; font-weight: normal;">単元を選んでください</span>`;
        section.appendChild(title);

        const grid = document.createElement('div');
        grid.className = 'category-grid';

        if (typeof QUIZ_DATA !== 'undefined' && QUIZ_DATA.categories) {
            // Filter by selected grade
            const categories = QUIZ_DATA.categories.filter(cat => cat.grade === this.state.selectedGrade);

            if (categories.length > 0) {
                categories.forEach(cat => {
                    const questionCount = QUIZ_DATA.questions[cat.id]?.length || 0;
                    const card = document.createElement('div');
                    card.className = 'category-card';
                    // Disable click if no questions (optional, but good UX)
                    if (questionCount === 0) {
                        card.classList.add('disabled');
                        card.style.opacity = '0.6';
                        card.style.cursor = 'not-allowed';
                        card.onclick = () => alert('この単元の問題はまだありません。');
                    } else {
                        card.onclick = () => App.startQuiz(cat.id);
                    }

                    // Get Best Score
                    const best = App.getBestScore(cat.id);
                    let bestHtml = '';
                    if (best) {
                        const percent = Math.round((best.score / best.total) * 100);
                        bestHtml = `<div class="category-best">👑 Best: ${best.score}/${best.total}</div>`;
                    }

                    card.innerHTML = `
                        <div class="category-icon">${cat.icon}</div>
                        <div class="category-name">${cat.name}</div>
                        <div class="category-meta">全${questionCount}問</div>
                        ${bestHtml}
                    `;
                    grid.appendChild(card);
                });
            } else {
                grid.innerHTML = '<p>この学年の単元は見つかりません。</p>';
            }
        } else {
            grid.innerHTML = '<p>クイズデータが見つかりません。</p>';
        }

        section.appendChild(grid);

        // Add back button
        const backBtn = document.createElement('button');
        backBtn.className = 'btn-secondary';
        backBtn.textContent = '学年選択に戻る';
        backBtn.onclick = () => {
            this.state.currentView = 'grade';
            this.render();
        };
        section.appendChild(backBtn);

        container.appendChild(section);
    },

    startQuiz(categoryId) {
        this.state.selectedCategory = categoryId;

        if (typeof QUIZ_DATA === 'undefined') return;

        // 1. Get original questions
        const originalQuestions = QUIZ_DATA.questions[categoryId] || [];

        if (originalQuestions.length === 0) {
            alert('この単元の問題は準備中です。');
            return;
        }

        // 2. Clone and shuffle options for each question
        const randomizedQuestions = originalQuestions.map(q => {
            // Deep clone to avoid mutating original data
            const questionCopy = JSON.parse(JSON.stringify(q));

            // Get the text of the correct answer
            const correctText = questionCopy.options[questionCopy.a];

            // Shuffle the options
            questionCopy.options = this.shuffleArray(questionCopy.options);

            // Update the index of the correct answer
            questionCopy.a = questionCopy.options.indexOf(correctText);

            return questionCopy;
        });

        // 3. Shuffle the order of the questions themselves
        this.state.activeQuestions = this.shuffleArray(randomizedQuestions);
        this.state.wrongQuestions = []; // Reset wrong questions
        this.state.isReviewMode = false;
        this.state.isRandomMode = false; // Reset random mode

        this.state.currentQuestionIndex = 0;
        this.state.score = 0;
        this.state.isAnswered = false;
        this.state.currentView = 'quiz';
        this.render();
    },

    renderQuiz(container) {
        const categoryId = this.state.selectedCategory;
        const questions = this.state.activeQuestions;

        if (!questions || this.state.currentQuestionIndex >= questions.length) {
            this.state.currentView = 'result';
            this.render();
            return;
        }

        const question = questions[this.state.currentQuestionIndex];
        const progress = `${this.state.currentQuestionIndex + 1} / ${questions.length}`;
        const categoryName = this.state.isRandomMode
            ? (this.state.selectedCategory.includes('random_grade_')
                ? `中学${this.state.selectedCategory.split('_')[2]}年生 総合`
                : '🎲 ランダム全問テスト')
            : (QUIZ_DATA.categories.find(c => c.id === categoryId)?.name || '復習モード');

        const section = document.createElement('section');
        section.className = 'view-quiz fade-in';

        section.innerHTML = `
            <div class="quiz-header">
                <span class="quiz-category">${categoryName}</span>
                <span class="quiz-progress">Q. ${progress}</span>
            </div>
            
            <div class="quiz-card">
                <h3 class="question-text">${question.q}</h3>
                <div class="options-grid">
                    ${question.options.map((opt, i) => `
                        <button class="option-btn" onclick="App.checkAnswer(${i})">${opt}</button>
                    `).join('')}
                </div>
            </div>

            <div id="feedback-area" class="feedback-area hidden">
                <div class="feedback-content">
                    <h4 id="feedback-title"></h4>
                    <p id="feedback-expl"></p>
                    <button class="btn-primary" onclick="App.nextQuestion()">次へ</button>
                </div>
            </div>

            <!-- Overlay for visual effect -->
            <div id="feedback-overlay" class="feedback-overlay">
                <div class="feedback-mark"></div>
            </div>
        `;

        container.appendChild(section);
    },

    checkAnswer(selectedIndex) {
        if (this.state.isAnswered) return;

        this.state.isAnswered = true;

        const question = this.state.activeQuestions[this.state.currentQuestionIndex];
        const isCorrect = selectedIndex === question.a;

        if (isCorrect) this.state.score++;

        // UI Updates: Disable buttons and show correct/incorrect styles
        const options = document.querySelectorAll('.option-btn');
        options.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === question.a) {
                btn.classList.add('correct');
            } else if (idx === selectedIndex && !isCorrect) {
                btn.classList.add('incorrect');
            }
        });

        // Audio Feedback
        if (isCorrect) {
            AudioSys.playCorrect();
        } else {
            AudioSys.playIncorrect();
            // Add to wrong questions for review
            this.state.wrongQuestions.push(question);
        }

        // Overlay Feedback
        const overlay = document.getElementById('feedback-overlay');
        const mark = overlay.querySelector('.feedback-mark');
        if (overlay && mark) {
            overlay.className = 'feedback-overlay show ' + (isCorrect ? 'correct' : 'incorrect');
            mark.textContent = isCorrect ? '◎' : '✕';

            // Auto hide overlay
            setTimeout(() => {
                overlay.classList.remove('show');
            }, 800);
        }

        const feedbackArea = document.getElementById('feedback-area');
        const feedbackTitle = document.getElementById('feedback-title');
        const feedbackExpl = document.getElementById('feedback-expl');

        if (feedbackArea) {
            feedbackArea.classList.remove('hidden');
            if (isCorrect) {
                feedbackArea.classList.add('is-correct');
                feedbackTitle.textContent = '正解！🎉';
            } else {
                feedbackArea.classList.add('is-incorrect');
                feedbackTitle.textContent = '残念...不正解';
            }
            feedbackExpl.textContent = question.expl;
        }
    },

    nextQuestion() {
        this.state.currentQuestionIndex++;
        this.state.isAnswered = false;
        this.render();
    },

    renderResult(container) {
        const categoryId = this.state.selectedCategory;
        const total = this.state.activeQuestions.length;
        const score = this.state.score;
        const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
        const wrongCount = this.state.wrongQuestions.length;

        // Save Record (if not review mode)
        if (!this.state.isReviewMode) {
            this.saveRecord(categoryId, score, total);
        }

        const section = document.createElement('section');
        section.className = 'view-result fade-in';

        let message = '';
        if (percentage === 100) message = '理科博士レベルです！素晴らしい！🔬';
        else if (percentage >= 80) message = 'あと少しで満点！その調子です！⚗️';
        else message = '基本を復習して、もう一度挑戦しよう！🧪';

        if (this.state.isReviewMode) {
            message = percentage === 100 ? '復習完了！完璧です！✨' : 'まだあきらめないで！';
        }

        // Generate Ranking HTML
        let rankingHtml = '';
        if (!this.state.isReviewMode) {
            const ranking = this.getRanking(categoryId);
            if (ranking.length > 0) {
                const rankingList = ranking.map((r, i) => `
                    <div class="rank-item ${i === 0 ? 'gold' : ''}">
                        <span class="rank-num">${i + 1}位</span>
                        <span class="rank-score">${r.score} / ${r.total}問</span>
                        <span class="rank-date">${r.date}</span>
                    </div>
                `).join('');

                rankingHtml = `
                    <div class="ranking-container">
                        <h3>🏆 自己ベストランキング</h3>
                        <div class="ranking-list">
                            ${rankingList}
                        </div>
                    </div>
                `;
            }
        }

        section.innerHTML = `
            <div class="result-card">
                <h2>${this.state.isReviewMode ? '復習結果' : '結果発表'}</h2>
                <div class="score-display">
                    <span class="score-num">${score}</span>
                    <span class="score-total">/ ${total}</span>
                </div>
                <p class="result-message">${message}</p>
                
                ${rankingHtml}

                <div class="result-actions">
                    ${wrongCount > 0 ? `<button class="btn-primary" style="background: linear-gradient(135deg, #FF7043, #D84315);" onclick="App.startReview()">間違えた問題を復習 (${wrongCount}問)</button>` : ''}
                    
                    ${this.state.isRandomMode
                ? `<button class="btn-secondary" onclick="App.startRandomTest(${categoryId.includes('grade') ? categoryId.split('_')[2] : ''})">別のテストに挑戦</button>`
                : `<button class="btn-secondary" onclick="App.startQuiz('${categoryId}')">もう一度最初から</button>`
            }

                    <button class="btn-secondary" onclick="App.init()">タイトルに戻る</button>
                    ${!this.state.isReviewMode && !this.state.isRandomMode ? `<button class="btn-secondary" onclick="App.selectGrade(${this.state.selectedGrade})">単元選択へ</button>` : ''}
                </div>
            </div>
        `;
        container.appendChild(section);
    },

    startReview() {
        if (this.state.wrongQuestions.length === 0) return;

        // Clone wrong questions for review
        const reviewQuestions = this.shuffleArray([...this.state.wrongQuestions]);

        // Reset state for review
        this.state.activeQuestions = reviewQuestions;
        this.state.wrongQuestions = []; // Reset tracking for the new session
        this.state.currentQuestionIndex = 0;
        this.state.score = 0;
        this.state.isAnswered = false;
        this.state.currentView = 'quiz';
        this.state.isReviewMode = true;

        this.render();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
