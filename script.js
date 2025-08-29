const cells = Array.from(document.querySelectorAll('.cell'));
const status = document.getElementById('status');
const newGameBtn = document.getElementById('newGameBtn');
const resetBtn = document.getElementById('resetBtn');
const playerXScoreEl = document.getElementById('playerXScore');
const playerOScoreEl = document.getElementById('playerOScore');
const modeSelect = document.getElementById('modeSelect');
const difficultySelect = document.getElementById('difficultySelect');

let boardState = Array(9).fill('');
let gameActive = true;
let currentPlayer = 'X';
let mode = 'manual';
let difficulty = 'easy';
let scores = { X:0, O:0 };

const winningCombinations = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

const colors = { X: '#ff7675', O: '#00b894' };

// Voice helper: Female/Natural voice
let femaleVoice = null;
function loadVoices(){
    const voices = window.speechSynthesis.getVoices();
    femaleVoice = voices.find(v => 
        v.name.toLowerCase().includes('female') || 
        v.name.toLowerCase().includes('zira') || 
        v.name.toLowerCase().includes('google uk english')
    );
}
window.speechSynthesis.onvoiceschanged = loadVoices;

function speak(text){
    if('speechSynthesis' in window){
        const msg = new SpeechSynthesisUtterance(text);
        if(femaleVoice) msg.voice = femaleVoice;
        msg.rate = 1;
        msg.pitch = 1;
        window.speechSynthesis.speak(msg);
    }
}

function updateScore(){
    playerXScoreEl.textContent = scores['X'];
    playerOScoreEl.textContent = scores['O'];
}

function checkWinner(board=boardState){
    for(let combo of winningCombinations){
        const [a,b,c] = combo;
        if(board[a] && board[a]===board[b] && board[a]===board[c]){
            return board[a];
        }
    }
    return board.includes('') ? null : 'draw';
}

function handleClick(index){
    if(!gameActive || boardState[index]!=='') return;
    boardState[index] = currentPlayer;
    renderBoard();
    let winner = checkWinner();
    if(winner) return endGame(winner);

    if(mode==='manual'){
        currentPlayer = currentPlayer==='X'?'O':'X';
        status.textContent = `Player ${currentPlayer}'s turn`;
        speak(`Player ${currentPlayer}'s turn`);
    } else if(mode==='computer'){
        currentPlayer='O';
        status.textContent="Computer's turn";
        speak("Computer's turn");
        setTimeout(computerMove,300);
    }
}

function computerMove(){
    if(!gameActive) return;
    let move;
    if(difficulty==='easy') move=randomMove();
    else if(difficulty==='medium') move=mediumMove();
    else move=bestMove();
    boardState[move]='O';
    renderBoard();
    let winner = checkWinner();
    if(winner) return endGame(winner);
    currentPlayer='X';
    status.textContent="Player X's turn";
    speak("Player X's turn");
}

function endGame(winner){
    gameActive=false;
    if(winner==='draw'){
        status.textContent="It's a Draw! 😐";
        speak("It's a draw");
    } else{
        let emoji = '🎉';
        status.textContent = winner==='X'?"Player X Wins! "+emoji:"Player O Wins! "+emoji;
        speak(`${winner==='X'?"Player X":"Player O"} wins`);
        scores[winner]++;
        updateScore();
    }
}

function renderBoard(){
    boardState.forEach((val,i)=>{
        cells[i].textContent=val;
        cells[i].style.backgroundColor = val ? colors[val] : '#6c5ce7';
    });
}

// Easy random
function randomMove(){
    let empty = boardState.map((v,i)=>v===''?i:null).filter(v=>v!==null);
    return empty[Math.floor(Math.random()*empty.length)];
}

// Medium AI
function mediumMove(){
    for(let i=0;i<9;i++){
        if(boardState[i]===''){
            boardState[i]='O';
            if(checkWinner(boardState)==='O'){ boardState[i]=''; return i; }
            boardState[i]='';
        }
    }
    for(let i=0;i<9;i++){
        if(boardState[i]===''){
            boardState[i]='X';
            if(checkWinner(boardState)==='X'){ boardState[i]=''; return i; }
            boardState[i]='';
        }
    }
    return randomMove();
}

// Hard AI (Minimax)
function bestMove(){
    let bestScore=-Infinity;
    let move;
    for(let i=0;i<9;i++){
        if(boardState[i]===''){
            boardState[i]='O';
            let score=minimax(boardState,0,false);
            boardState[i]='';
            if(score>bestScore){ bestScore=score; move=i; }
        }
    }
    return move;
}

function minimax(board,depth,isMax){
    let result = checkWinner(board);
    if(result==='O') return 10-depth;
    if(result==='X') return depth-10;
    if(result==='draw') return 0;

    if(isMax){
        let best=-Infinity;
        for(let i=0;i<9;i++){
            if(board[i]===''){
                board[i]='O';
                best=Math.max(best,minimax(board,depth+1,false));
                board[i]='';
            }
        }
        return best;
    } else {
        let best=Infinity;
        for(let i=0;i<9;i++){
            if(board[i]===''){
                board[i]='X';
                best=Math.min(best,minimax(board,depth+1,true));
                board[i]='';
            }
        }
        return best;
    }
}

// Reset Board (New Game)
function newGame(){
    boardState.fill('');
    gameActive=true;
    currentPlayer='X';
    renderBoard();
    status.textContent = mode==='manual'?"Player X's turn":"Player X's turn";
}

// Reset Game (Clear Scores)
function resetGame(){
    newGame();
    scores={X:0,O:0};
    updateScore();
}

// Event Listeners
cells.forEach((cell,i)=>cell.addEventListener('click',()=>handleClick(i)));
newGameBtn.addEventListener('click', newGame);
resetBtn.addEventListener('click', resetGame);
modeSelect.addEventListener('change',()=>{ mode=modeSelect.value; newGame(); });
difficultySelect.addEventListener('change',()=>{ difficulty=difficultySelect.value; newGame(); });

// Initialize
loadVoices();
newGame();
