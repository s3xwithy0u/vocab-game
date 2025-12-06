let words = [];
let remainingWords = [];
let currentWord = {};
let score = 0;
let isPlaying = false;
let isPaused = false;
let timer;
const TIME_LIMIT = 8000;
let timeLeft = TIME_LIMIT;

// DOM 요소 가져오기
const wordDisplay = document.getElementById('word-display');
const optionsContainer = document.getElementById('options-container');
const scoreDisplay = document.getElementById('score');
const timerBar = document.getElementById('timer-bar');
const resultMsg = document.getElementById('result-msg');
const restartBtn = document.getElementById('restart-btn');
const pauseBtn = document.getElementById('pause-btn');
const pauseOverlay = document.getElementById('pause-overlay');

// 새로운 DOM 요소 (단어장 관련)
const gameSection = document.getElementById('game-section');
const vocabSection = document.getElementById('vocab-section');
const vocabBtn = document.getElementById('vocab-btn');
const closeVocabBtn = document.getElementById('close-vocab-btn');
const vocabList = document.getElementById('vocab-list');
const searchInput = document.getElementById('search-input');

// 1. JSON 파일 불러오기
async function fetchWords() {
    try {
        const response = await fetch('words.json');
        words = await response.json();
        initGame();
    } catch (error) {
        console.error('Error:', error);
        wordDisplay.textContent = "Error!";
    }
}

function initGame() {
    remainingWords = [...words];
    score = 0;
    scoreDisplay.textContent = score;
    restartBtn.classList.add('hidden');
    isPaused = false;
    pauseOverlay.classList.add('hidden');
    pauseBtn.textContent = "⏸";
    
    // 게임 화면 보이기
    gameSection.classList.remove('hidden');
    vocabSection.classList.add('hidden');
    
    nextQuestion();
}

function nextQuestion() {
    if (remainingWords.length === 0) {
        gameClear();
        return;
    }

    optionsContainer.innerHTML = '';
    resultMsg.textContent = '';
    isPlaying = true;
    isPaused = false;
    pauseOverlay.classList.add('hidden');
    pauseBtn.textContent = "⏸";
    
    timeLeft = TIME_LIMIT;
    timerBar.style.width = '100%';
    timerBar.style.transition = 'none';
    
    setTimeout(() => {
        timerBar.style.transition = 'width 0.1s linear';
        startTimer();
    }, 10);

    const randomIndex = Math.floor(Math.random() * remainingWords.length);
    currentWord = remainingWords[randomIndex];
    remainingWords.splice(randomIndex, 1);

    wordDisplay.textContent = currentWord.word;

    const distractors = words
        .filter(w => w.word !== currentWord.word)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
    
    const options = [...distractors, currentWord].sort(() => 0.5 - Math.random());

    options.forEach(option => {
        const btn = document.createElement('button');
        btn.classList.add('option-btn');
        btn.textContent = option.meaning;
        btn.addEventListener('click', () => checkAnswer(option, btn));
        optionsContainer.appendChild(btn);
    });
}

function checkAnswer(selectedOption, btn) {
    if (!isPlaying || isPaused) return;

    isPlaying = false;
    clearInterval(timer);

    const buttons = document.querySelectorAll('.option-btn');

    if (selectedOption.word === currentWord.word) {
        btn.classList.add('correct');
        score += 10;
        scoreDisplay.textContent = score;
        resultMsg.textContent = "Great! 🎉";
        resultMsg.style.color = "#10b981";
    } else {
        btn.classList.add('wrong');
        resultMsg.textContent = "Oops!";
        resultMsg.style.color = "#ef4444";
        buttons.forEach(button => {
            if (button.textContent === currentWord.meaning) {
                button.classList.add('correct');
            }
        });
    }

    setTimeout(nextQuestion, 1500);
}

function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        if (isPaused) return;

        timeLeft -= 50;
        const percentage = (timeLeft / TIME_LIMIT) * 100;
        timerBar.style.width = `${percentage}%`;

        if (timeLeft <= 0) {
            clearInterval(timer);
            handleTimeOut();
        }
    }, 50);
}

function handleTimeOut() {
    isPlaying = false;
    resultMsg.textContent = "Time Over! ⏰";
    resultMsg.style.color = "#ef4444";

    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(button => {
        if (button.textContent === currentWord.meaning) {
            button.classList.add('correct');
        }
    });

    setTimeout(nextQuestion, 1500);
}

pauseBtn.addEventListener('click', () => {
    if (!isPlaying) return;
    togglePause();
});

function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
        pauseBtn.textContent = "▶";
        pauseOverlay.classList.remove('hidden');
        timerBar.style.transition = 'none';
    } else {
        pauseBtn.textContent = "⏸";
        pauseOverlay.classList.add('hidden');
        timerBar.style.transition = 'width 0.1s linear';
    }
}

function gameClear() {
    isPlaying = false;
    clearInterval(timer);
    optionsContainer.innerHTML = '';
    wordDisplay.textContent = "Complete!";
    resultMsg.innerHTML = `Final Score: ${score}`;
    restartBtn.classList.remove('hidden');
    pauseBtn.classList.add('hidden');
}

restartBtn.addEventListener('click', initGame);

/* =========================================
   단어장 (Vocabulary) 관련 로직
   ========================================= */

// 단어장 열기
vocabBtn.addEventListener('click', () => {
    // 게임 중이라면 자동으로 일시정지
    if (isPlaying && !isPaused) {
        togglePause();
    }
    
    renderVocabList(words); // 전체 단어 렌더링
    gameSection.classList.add('hidden');
    vocabSection.classList.remove('hidden');
});

// 단어장 닫기 (게임으로 돌아가기)
closeVocabBtn.addEventListener('click', () => {
    vocabSection.classList.add('hidden');
    gameSection.classList.remove('hidden');
    // 주의: 자동으로 일시정지를 풀지는 않음 (사용자가 준비되면 재생 버튼 누르게)
});

// 단어 리스트 만들기
function renderVocabList(data) {
    vocabList.innerHTML = ''; // 초기화
    
    data.forEach(item => {
        const div = document.createElement('div');
        div.classList.add('vocab-card');
        div.innerHTML = `
            <span class="vocab-word">${item.word}</span>
            <span class="vocab-meaning">${item.meaning}</span>
        `;
        vocabList.appendChild(div);
    });
}

// 검색 기능
searchInput.addEventListener('input', (e) => {
    const keyword = e.target.value.toLowerCase();
    
    // 영어 단어(word)나 한국어 뜻(meaning)에 키워드가 포함된 것만 필터링
    const filtered = words.filter(item => 
        item.word.toLowerCase().includes(keyword) || 
        item.meaning.includes(keyword)
    );
    
    renderVocabList(filtered);
});

// 시작
fetchWords();