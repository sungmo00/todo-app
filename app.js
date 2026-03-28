const STORAGE_KEY = 'todos_v1';

let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let filter = 'all';

const input    = document.getElementById('new-todo');
const addBtn   = document.getElementById('add-btn');
const list     = document.getElementById('todo-list');
const countMsg = document.getElementById('count-msg');
const clearBtn = document.getElementById('clear-btn');

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function filtered() {
  if (filter === 'active') return todos.filter(t => !t.done);
  if (filter === 'done')   return todos.filter(t =>  t.done);
  return todos;
}

function render() {
  const visible = filtered();
  list.innerHTML = '';

  if (visible.length === 0) {
    list.innerHTML = `<li class="empty-msg">할 일이 없습니다 🎉</li>`;
  } else {
    visible.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.done ? ' done' : '');
      li.dataset.id = todo.id;

      const checkBtn = document.createElement('button');
      checkBtn.className = 'check-btn';
      checkBtn.title = todo.done ? '되돌리기' : '완료';
      checkBtn.innerHTML = todo.done ? '✓' : '';
      checkBtn.addEventListener('click', () => toggle(todo.id));

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = todo.text;
      span.title = '더블클릭하여 편집';
      span.addEventListener('dblclick', () => startEdit(span, todo));

      const delBtn = document.createElement('button');
      delBtn.className = 'del-btn';
      delBtn.title = '삭제';
      delBtn.innerHTML = '✕';
      delBtn.addEventListener('click', () => remove(todo.id));

      li.append(checkBtn, span, delBtn);
      list.appendChild(li);
    });
  }

  const active = todos.filter(t => !t.done).length;
  countMsg.textContent = `${active}개 남음`;
}

function addTodo() {
  const text = input.value.trim();
  if (!text) return;
  todos.unshift({ id: Date.now(), text, done: false });
  save();
  render();
  input.value = '';
  input.focus();
}

function toggle(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.done = !todo.done; save(); render(); }
}

function remove(id) {
  todos = todos.filter(t => t.id !== id);
  save(); render();
}

function startEdit(span, todo) {
  if (todo.done) return;
  span.contentEditable = 'true';
  span.focus();

  const range = document.createRange();
  const sel = window.getSelection();
  range.selectNodeContents(span);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);

  function commit() {
    span.contentEditable = 'false';
    const newText = span.textContent.trim();
    if (newText) {
      todo.text = newText;
      save();
    } else {
      span.textContent = todo.text;
    }
  }

  span.addEventListener('blur', commit, { once: true });
  span.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); span.blur(); }
    if (e.key === 'Escape') { span.textContent = todo.text; span.blur(); }
  }, { once: true });
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
  });
});

addBtn.addEventListener('click', addTodo);
input.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });

clearBtn.addEventListener('click', () => {
  todos = todos.filter(t => !t.done);
  save(); render();
});

render();
