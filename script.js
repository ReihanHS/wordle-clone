document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('board');
    const messageContainer = document.getElementById('message-container');
    const modalOverlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const hackerBtn = document.getElementById('hacker-mode-btn');

    // Game state
    let targetWord = TARGET_WORDS[Math.floor(Math.random() * TARGET_WORDS.length)].toUpperCase();
    let currentGuess = '';
    let guessCount = 0;
    let isGameOver = false;

    console.log("Target Word:", targetWord); // For debugging, obviously

    // Initialize board
    for (let i = 0; i < 30; i++) {
        const tile = document.createElement('div');
        tile.classList.add('tile');
        tile.setAttribute('id', `tile-${i}`);
        board.appendChild(tile);
    }

    // Keyboard handlers
    hackerBtn.addEventListener('click', () => {
        showMessage(`ACCESS GRANTED: ${targetWord}`, true);
    });

    document.querySelectorAll('.key').forEach(key => {
        key.addEventListener('click', () => {
            const keyValue = key.getAttribute('data-key');
            handleInput(keyValue);
        });
    });

    document.addEventListener('keydown', (e) => {
        if (isGameOver) return;

        const key = e.key;
        if (key === 'Enter') {
            handleInput('Enter');
        } else if (key === 'Backspace') {
            handleInput('Backspace');
        } else if (/^[a-zA-Z]$/.test(key)) {
            handleInput(key.toUpperCase());
        }
    });

    function handleInput(key) {
        if (isGameOver) return;

        if (key === 'Enter') {
            submitGuess();
        } else if (key === 'Backspace') {
            deleteLetter();
        } else if (currentGuess.length < 5) {
            addLetter(key);
        }
    }

    function addLetter(letter) {
        currentGuess += letter;
        updateTile(guessCount * 5 + currentGuess.length - 1, letter);
    }

    function deleteLetter() {
        if (currentGuess.length === 0) return;
        updateTile(guessCount * 5 + currentGuess.length - 1, '');
        currentGuess = currentGuess.slice(0, -1);
    }

    function updateTile(index, letter) {
        const tile = document.getElementById(`tile-${index}`);
        tile.textContent = letter;
        if (letter) {
            tile.classList.add('filled');
            tile.classList.add('active');
        } else {
            tile.classList.remove('filled');
            tile.classList.remove('active');
        }
    }

    function submitGuess() {
        if (currentGuess.length < 5) {
            showMessage('Not enough letters');
            shakeRow();
            return;
        }

        const guess = currentGuess.toUpperCase();

        // Check against the comprehensive list of allowed guesses
        if (!VALID_GUESSES.includes(currentGuess.toLowerCase())) {
            showMessage('Not in word list');
            shakeRow();
            return;
        }

        evaluateGuess(guess);
    }

    function evaluateGuess(guess) {
        const rowStartIndex = guessCount * 5;
        const targetArray = targetWord.split('');
        const guessArray = guess.split('');
        const statuses = new Array(5).fill('absent');

        // First pass: Find direct matches (Green)
        for (let i = 0; i < 5; i++) {
            if (guessArray[i] === targetArray[i]) {
                statuses[i] = 'correct';
                targetArray[i] = null; // Mark as used
                guessArray[i] = null;
            }
        }

        // Second pass: Find partial matches (Yellow)
        for (let i = 0; i < 5; i++) {
            if (guessArray[i] && targetArray.includes(guessArray[i])) {
                statuses[i] = 'present';
                targetArray[targetArray.indexOf(guessArray[i])] = null; // Mark as used
            }
        }

        // Animate tiles
        for (let i = 0; i < 5; i++) {
            const tile = document.getElementById(`tile-${rowStartIndex + i}`);
            setTimeout(() => {
                tile.classList.add('flip');
                tile.classList.add(statuses[i]);

                // Update keyboard color
                updateKeyboard(guess[i] || document.getElementById(`tile-${rowStartIndex + i}`).textContent, statuses[i]);

                if (i === 4) {
                    checkGameStatus(guess);
                }
            }, i * 200);
        }
    }

    function updateKeyboard(letter, status) {
        const key = document.querySelector(`.key[data-key="${letter}"]`);
        if (!key) return;

        if (status === 'correct') {
            key.classList.remove('present', 'absent');
            key.classList.add('correct');
        } else if (status === 'present' && !key.classList.contains('correct')) {
            key.classList.remove('absent');
            key.classList.add('present');
        } else if (status === 'absent' && !key.classList.contains('correct') && !key.classList.contains('present')) {
            key.classList.add('absent');
        }
    }

    function checkGameStatus(guess) {
        if (guess === targetWord) {
            setTimeout(() => endGame(true), 500);
        } else {
            guessCount++;
            currentGuess = '';
            if (guessCount === 6) {
                setTimeout(() => endGame(false), 500);
            }
        }
    }

    function endGame(won) {
        isGameOver = true;
        modalOverlay.classList.remove('hidden');
        if (won) {
            modalTitle.textContent = 'Splendid!';
            modalMessage.textContent = `You found the word in ${guessCount + 1} guesses.`;
        } else {
            modalTitle.textContent = 'Game Over';
            modalMessage.textContent = `The word was ${targetWord}.`;
        }
    }

    function showMessage(msg, isHacker = false) {
        const toast = document.createElement('div');
        toast.classList.add('toast');
        if (isHacker) {
            toast.style.background = '#00ff41';
            toast.style.color = '#121213';
            toast.style.fontFamily = 'Courier New, monospace';
            toast.style.border = '2px solid #003b00';
            toast.style.boxShadow = '0 0 20px #00ff41';
        }
        toast.textContent = msg;
        messageContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    function shakeRow() {
        const rowStartIndex = guessCount * 5;
        for (let i = 0; i < 5; i++) {
            const tile = document.getElementById(`tile-${rowStartIndex + i}`);
            tile.classList.add('shake');
            setTimeout(() => tile.classList.remove('shake'), 600);
        }
    }
});
