// LocalStorage 저장 키
const STORAGE_KEY = 'todos';

// 할 일 목록 (LocalStorage와 동기화)
let todos = [];
// 각 할 일에 부여할 고유 번호
let nextId = 1;
// 현재 선택된 필터 ('all' | 'active' | 'completed')
let currentFilter = 'all';

// LocalStorage에서 할 일 불러오기
function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    todos = Array.isArray(saved) ? saved : [];
  } catch (e) {
    // 저장된 데이터가 손상된 경우 빈 목록으로 시작
    todos = [];
  }
  // 다음 고유 번호는 기존 최대값 + 1
  nextId = todos.reduce((max, t) => Math.max(max, t.id), 0) + 1;
}

// LocalStorage에 할 일 저장
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// 앱 초기화 함수
function initApp() {
  loadTodos();

  const input = document.getElementById('todo-input');
  const addBtn = document.getElementById('add-btn');
  const list = document.getElementById('todo-list');

  // 추가 버튼 클릭 시 할 일 추가
  addBtn.addEventListener('click', () => addTodo(input));

  // Enter 키로도 추가 (한글 조합 중 입력은 무시)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      addTodo(input);
    }
  });

  // 체크박스 토글 처리 (이벤트 위임)
  list.addEventListener('change', (e) => {
    if (e.target.classList.contains('todo-check')) {
      toggleTodo(Number(e.target.closest('.todo-item').dataset.id));
    }
  });

  // 삭제 버튼 처리 (이벤트 위임)
  list.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
      deleteTodo(Number(e.target.closest('.todo-item').dataset.id));
    }
  });

  // 필터 버튼 클릭 시 필터 변경 및 강조 표시
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      render();
    });
  });

  // 완료된 항목 일괄 삭제
  document.getElementById('clear-completed').addEventListener('click', () => {
    todos = todos.filter((t) => !t.completed);
    render();
  });

  render();
}

// 할 일 추가
function addTodo(input) {
  const text = input.value.trim();

  // 빈 값이면 알림 후 중단
  if (text === '') {
    alert('할 일을 입력하세요');
    input.focus();
    return;
  }

  // 이미 같은 내용의 할 일이 있으면 알림 후 중단
  if (todos.some((t) => t.text === text)) {
    alert('이미 등록된 할 일입니다');
    input.focus();
    return;
  }

  todos.push({ id: nextId++, text, completed: false });
  input.value = '';
  input.focus();
  render();
}

// 완료/미완료 상태 전환
function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    render();
  }
}

// 할 일 삭제
function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  render();
}

// 배열 내용을 화면에 다시 그리고 저장 (추가/삭제/완료 시 모두 호출됨)
function render() {
  saveTodos();

  // 개수 표시 갱신
  const doneCount = todos.filter((t) => t.completed).length;
  document.getElementById('todo-count').textContent =
    `전체 ${todos.length}개, 완료 ${doneCount}개`;

  const list = document.getElementById('todo-list');
  list.innerHTML = '';

  // 완료 항목이 없으면 일괄 삭제 버튼 비활성화
  document.getElementById('clear-completed').disabled = doneCount === 0;

  // 현재 필터에 맞는 항목만 표시
  const visible = todos.filter((t) => {
    if (currentFilter === 'active') return !t.completed;
    if (currentFilter === 'completed') return t.completed;
    return true;
  });

  visible.forEach((todo) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;

    // 완료 체크박스
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-check';
    checkbox.checked = todo.completed;

    // 할 일 텍스트 (textContent로 넣어 HTML 삽입 방지)
    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;

    // 삭제 버튼
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'delete-btn';
    delBtn.textContent = '삭제';

    li.append(checkbox, span, delBtn);
    list.appendChild(li);
  });
}

// 페이지 로드 완료 후 앱 초기화
document.addEventListener('DOMContentLoaded', initApp);
