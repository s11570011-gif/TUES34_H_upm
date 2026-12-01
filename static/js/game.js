const $ = (id) => document.getElementById(id);
let currentState = null;
let clockHandle = null;
let modalShown = false;

function renderTrack(state) {
  const track = $('track');
  track.innerHTML = '';
  for (let i = 0; i <= state.end; i++) {
    const cell = document.createElement('div');
    cell.className = `cell${i === 0 ? ' start' : ''}${i === state.end ? ' finish' : ''}`;
    if (state.players.some(p => p.position === i)) cell.classList.add('active-cell');
    const number = document.createElement('span'); number.className = 'cell-number';
    number.textContent = i === 0 ? '起點' : (i === state.end ? '終點' : String(i).padStart(2, '0'));
    const tokens = document.createElement('div'); tokens.className = 'cell-tokens';
    state.players.forEach((player, index) => {
      if (player.position === i) {
        const token = document.createElement('span'); token.className = `token ${index === 0 ? 'p1' : 'p2'}`;
        token.textContent = index === 0 ? '🚢' : '⛵'; token.title = player.name; tokens.appendChild(token);
      }
    });
    cell.append(number, tokens); track.appendChild(cell);
  }
}

function renderHistory(history) {
  $('history-count').textContent = `${history.length} 筆`;
  const list = $('history-list'); list.innerHTML = '';
  if (!history.length) {
    const empty = document.createElement('div'); empty.className = 'empty-history'; empty.textContent = '還沒有猜測紀錄，開始第一回合吧！'; list.appendChild(empty); return;
  }
  [...history].reverse().forEach(item => {
    const row = document.createElement('div'); row.className = 'history-item';
    const num = document.createElement('span'); num.className = 'history-num'; num.textContent = item.turn;
    const main = document.createElement('span'); main.className = 'history-main';
    const title = document.createElement('strong'); title.textContent = `${item.player} 猜了 ${item.guess}`;
    const sub = document.createElement('small'); sub.textContent = `${item.hint} 目前在第 ${item.position} 格`;
    main.append(title, sub);
    const steps = document.createElement('span'); steps.className = 'history-steps'; steps.textContent = `+${item.steps} 格`;
    row.append(num, main, steps); list.appendChild(row);
  });
}

function render(state) {
  currentState = state;
  renderTrack(state);
  state.players.forEach((player, index) => {
    $(`position-${index}`).textContent = player.position;
    $(`progress-${index}`).style.width = `${player.position / state.end * 100}%`;
    const card = $(`player-card-${index}`);
    card.classList.toggle('current', !state.finished && state.current_player === index);
    $(`turn-pill-${index}`).textContent = state.finished ? (state.winner === player.name ? '勝利者' : '已結束') : (state.current_player === index ? '行動中' : '等待中');
  });
  $('active-name').textContent = state.finished ? '遊戲結束' : state.players[state.current_player].name;
  $('range').innerHTML = `${state.lower} <i>—</i> ${state.upper}`;
  const width = Math.max(0, ((state.upper - state.lower) / 99) * 100);
  $('range-progress').style.width = `${width}%`;
  $('turn-count').textContent = state.turn_count;
  renderHistory(state.history);
  $('guess-input').min = state.lower; $('guess-input').max = state.upper;
  $('input-help').textContent = state.finished ? '本局已結束，重新開始即可再玩一局。' : `請輸入 ${state.lower}～${state.upper} 之間的整數。`;
  $('guess-input').disabled = state.finished;
  $('guess-button').disabled = state.finished;
  if (state.finished && !modalShown) showWin(state.winner);
}

function showFeedback(message, type = '') {
  const box = $('feedback'); box.className = `feedback ${type}`;
  const icon = document.createElement('span'); icon.className = 'feedback-icon';
  icon.textContent = type === 'success' ? '🎉' : type === 'warning' ? '📣' : '💡';
  const text = document.createElement('span'); text.textContent = message;
  box.replaceChildren(icon, text);
}

function showWin(winner) {
  modalShown = true;
  $('win-title').textContent = `${winner} 獲勝！`;
  $('win-message').textContent = '成功抵達第 30 格終點，成為本場競賽冠軍！';
  $('win-modal').classList.remove('hidden');
}

async function refreshState() {
  const response = await fetch('/api/state');
  const data = await response.json(); render(data);
}

$('guess-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = $('guess-input');
  if (!input.value.trim()) return;
  $('guess-button').disabled = true;
  try {
    const response = await fetch('/api/guess', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({guess:input.value})});
    const data = await response.json();
    if (!response.ok) { showFeedback(data.error || '輸入有誤，請再試一次。', 'warning'); return; }
    const {hint, steps} = data.result;
    showFeedback(`${hint} 本回合前進 ${steps} 格。`, data.result.difference === 0 ? 'success' : '');
    input.value = '';
    render(data.state);
    if (!data.state.finished) input.focus();
  } catch (error) { showFeedback('無法連線到遊戲伺服器，請重新整理頁面。', 'warning'); }
  finally { $('guess-button').disabled = currentState?.finished ?? false; }
});

async function resetGame() {
  try {
    const response = await fetch('/api/reset', {method:'POST'});
    const data = await response.json();
    modalShown = false; $('win-modal').classList.add('hidden');
    showFeedback('新的一局開始！玩家 1 請猜數字。');
    render(data.state); $('guess-input').value = ''; $('guess-input').focus();
  } catch (error) { showFeedback('重新開始失敗，請稍後再試。', 'warning'); }
}
$('reset-button').addEventListener('click', resetGame);
$('play-again').addEventListener('click', resetGame);
$('close-modal').addEventListener('click', () => $('win-modal').classList.add('hidden'));

function updateTimer() {
  if (!currentState) return;
  const seconds = currentState.elapsed_seconds;
  $('timer').textContent = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
  if (!currentState.finished) currentState.elapsed_seconds += 1;
}

(async function init() {
  try { await refreshState(); updateTimer(); clockHandle = setInterval(updateTimer, 1000); }
  catch (error) { showFeedback('無法載入遊戲，請確認 Flask 伺服器已啟動。', 'warning'); }
})();
