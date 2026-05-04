/* Stack Simulation JavaScript */
const stack = [];
const stackContainer = document.getElementById('stackContainer');
const valueInput = document.getElementById('valueInput');
const pushBtn = document.getElementById('pushBtn');
const popBtn = document.getElementById('popBtn');
const peekBtn = document.getElementById('peekBtn');
const clearBtn = document.getElementById('clearBtn');
const randomBtn = document.getElementById('randomBtn');
const surpriseBtn = document.getElementById('surpriseBtn');
const sizeEl = document.getElementById('size');
const topEl = document.getElementById('top');
const logList = document.getElementById('logList');

function log(msg) {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString()} — ${msg}`;
  logList.prepend(li);
}

function updateInfo() {
  sizeEl.textContent = stack.length;
  topEl.textContent = stack.length ? stack[stack.length - 1] : '—';
}

function render() {
  // Clear excess nodes, keep DOM synced with stack
  // We'll render each element as a slot; visual order is reversed (top at top)
  stackContainer.innerHTML = '';
  for (let i = 0; i < stack.length; i++) {
    const index = i; // bottom->top left to right
    const slot = document.createElement('div');
    slot.className = 'stack-slot new';
    slot.dataset.index = index;
    const idx = document.createElement('div');
    idx.className = 'index';
    idx.textContent = index;
    const label = document.createElement('div');
    label.className = 'label';
    label.textContent = stack[index];
    if (stack[index] === '🎁 SURPRISE 🎁') {
      slot.classList.add('surprise');
    }
    slot.appendChild(idx);
    slot.appendChild(label);
    stackContainer.appendChild(slot);
    // remove the 'new' class after an animation frame
    requestAnimationFrame(() => {
      slot.classList.remove('new');
    });
  }
  updateInfo();
}

function push(v) {
  stack.push(v);
  log(`Push(${v})`);
  render();
}

function pop() {
  if (stack.length === 0) {
    log('Pop() — stack empty');
    return null;
  }
  const val = stack.pop();
  log(`Pop() -> ${val}`);
  // create a removed animation node
  const removed = document.createElement('div');
  removed.className = 'stack-slot removed';
  removed.textContent = val;
  document.body.appendChild(removed);
  setTimeout(() => { removed.remove(); }, 300);
  render();
  return val;
}

function peek() {
  if (stack.length === 0) { log('Peek() -> empty'); return null; }
  const t = stack[stack.length - 1];
  log(`Peek() -> ${t}`);
  return t;
}

function clearStack() {
  stack.length = 0;
  log('Clear()');
  render();
}

function randomize() {
  const count = Math.floor(Math.random() * 6) + 1;
  stack.length = 0;
  for (let i = 0; i < count; i++) stack.push(Math.floor(Math.random() * 99));
  log(`Randomize -> ${count} items`);
  render();
}

function pushSurprise() {
  stack.push('🎁 SURPRISE 🎁');
  log('Push(Surprise!)');
  render();
}

// UI wiring
pushBtn.addEventListener('click', () => {
  const v = valueInput.value.trim();
  if (!v) return; push(v); valueInput.value = ''; valueInput.focus();
});

valueInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { pushBtn.click(); } });

popBtn.addEventListener('click', () => { pop(); });
peekBtn.addEventListener('click', () => { peek(); });
clearBtn.addEventListener('click', () => { clearStack(); });
randomBtn.addEventListener('click', () => { randomize(); });
surpriseBtn.addEventListener('click', () => { pushSurprise(); });

// initial render
render();

// expose for console debugging
window._stackSim = { push, pop, peek, clear: clearStack, randomize, stack };
