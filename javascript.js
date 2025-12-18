const tasksList = document.getElementById("tasks-list");
const searchInput = document.getElementById("search");
const addBtn = document.getElementById("add-btn");
const newTaskInput = document.getElementById("new-task");
const themeBtn = document.getElementById("theme-btn");
const clearBtn = document.getElementById("clear-btn"); // Новая кнопка

let tasks = JSON.parse(localStorage.getItem("todo-tasks") || "[]");

function renderTasks(filter = "") {
  const query = filter.toLowerCase();
  tasksList.innerHTML = "";

  const filteredTasks = tasks.filter(task => 
    task.text.toLowerCase().includes(query)
  );

  filteredTasks.forEach(task => {
    const taskEl = document.createElement("div");
    taskEl.classList.add("task-item");
    if (task.completed) taskEl.classList.add("completed");

    taskEl.innerHTML = `
      <input type="checkbox" ${task.completed ? "checked" : ""}>
      <span>${task.text}</span>
    `;

    const checkbox = taskEl.querySelector("input");
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks(searchInput.value);
    });

    tasksList.appendChild(taskEl);
  });
}

function addTask() {
  const text = newTaskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text: text,
    completed: false
  });

  newTaskInput.value = "";
  saveTasks();
  renderTasks(searchInput.value);
}

function clearAllTasks() {
  if (tasks.length === 0) {
    alert("Нет задач для удаления!");
    return;
  }

  const confirmClear = confirm("Вы уверены, что хотите удалить ВСЕ задачи? Это действие нельзя отменить.");
  
  if (confirmClear) {
    // Анимация удаления
    const items = tasksList.querySelectorAll(".task-item");
    items.forEach((item, index) => {
      setTimeout(() => {
        item.classList.add("removing");
      }, index * 50); // Поочерёдно с задержкой
    });

    setTimeout(() => {
      tasks = [];
      saveTasks();
      renderTasks(searchInput.value);
    }, items.length * 50 + 400);
  }
}

function saveTasks() {
  localStorage.setItem("todo-tasks", JSON.stringify(tasks));
}

// Обработчики
addBtn.addEventListener("click", addTask);
newTaskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});

searchInput.addEventListener("input", (e) => {
  renderTasks(e.target.value);
});

clearBtn.addEventListener("click", clearAllTasks); // Очистка

// Переключение темы
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  themeBtn.textContent = document.body.classList.contains("light-theme") ? "🌙" : "☀️";
});

// Инициализация
renderTasks();