/* Stack Simulation (API-backed) */
const stackContainer = document.getElementById('stackContainer');
const valueInput = document.getElementById('valueInput');
const pushBtn = document.getElementById('pushBtn');
const popBtn = document.getElementById('popBtn');
const peekBtn = document.getElementById('peekBtn');
const clearBtn = document.getElementById('clearBtn');
const randomBtn = document.getElementById('randomBtn');
const sizeEl = document.getElementById('size');
const topEl = document.getElementById('top');
const logList = document.getElementById('logList');

const API_ROOT = '/api';

function log(msg){
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString()} — ${msg}`;
  logList.prepend(li);
}

async function fetchStack(){
  const res = await fetch(`${API_ROOT}/data`);
  if(!res.ok) { log('Failed to load stack'); return []; }
  const j = await res.json();
  return j.stack || [];
}

function updateInfo(stack){
  sizeEl.textContent = stack.length;
  topEl.textContent = stack.length ? stack[stack.length-1] : '—';
}

function renderStack(stack){
  stackContainer.innerHTML = '';
  for(let i=0;i<stack.length;i++){
    const index = i;
    const slot = document.createElement('div');
    slot.className = 'stack-slot';
    slot.dataset.index = index;
    const idx = document.createElement('div');
    idx.className = 'index';
    idx.textContent = index;
    const label = document.createElement('div');
    label.className = 'label';
    label.textContent = stack[index];
    slot.appendChild(idx);
    slot.appendChild(label);
    stackContainer.appendChild(slot);
  }
  updateInfo(stack);
}

async function refresh(){
  const s = await fetchStack();
  renderStack(s);
}

async function push(value){
  const res = await fetch(`${API_ROOT}/push`, {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ value })
  });
  if(!res.ok){ log('Push failed'); return; }
  const j = await res.json();
  log(`Push(${value})`);
  renderStack(j.stack);
}

async function pop(){
  const res = await fetch(`${API_ROOT}/pop`, { method: 'POST' });
  if(!res.ok){ log('Pop failed'); return; }
  const j = await res.json();
  if(j.status === 'empty') log('Pop() -> empty'); else log(`Pop() -> ${j.value}`);
  renderStack(j.stack || []);
}

async function peek(){
  const res = await fetch(`${API_ROOT}/peek`);
  if(!res.ok){ log('Peek failed'); return; }
  const j = await res.json();
  if(j.status === 'empty') log('Peek() -> empty'); else log(`Peek() -> ${j.value}`);
}

async function clearStack(){
  const res = await fetch(`${API_ROOT}/clear`, { method: 'POST' });
  if(!res.ok){ log('Clear failed'); return; }
  const j = await res.json();
  log('Clear()');
  renderStack(j.stack || []);
}

async function randomize(){
  // clear then push N random items
  await clearStack();
  const count = Math.floor(Math.random()*6)+1;
  for(let i=0;i<count;i++){
    const v = Math.floor(Math.random()*99);
    await push(v);
  }
  log(`Randomize -> ${count} items`);
}

// UI wiring
pushBtn.addEventListener('click', ()=>{
  const v = valueInput.value.trim();
  if(!v) return; push(v); valueInput.value=''; valueInput.focus();
});
valueInput.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ pushBtn.click(); } });
popBtn.addEventListener('click', ()=>{ pop(); });
peekBtn.addEventListener('click', ()=>{ peek(); });
clearBtn.addEventListener('click', ()=>{ clearStack(); });
randomBtn.addEventListener('click', ()=>{ randomize(); });

// initial load
refresh();

window._stackSimApi = { refresh, push, pop, peek, clear: clearStack, randomize };
