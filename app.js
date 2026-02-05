const DEFAULT_USERS = [
  { username: "freundin", password: "1234", role: "manager" },
  { username: "ich", password: "1234", role: "worker" },
];

const PRIORITY_LABELS = {
  high: "Hoch",
  medium: "Mittel",
  low: "Niedrig",
};

const loginPanel = document.getElementById("loginPanel");
const loginForm = document.getElementById("loginForm");
const board = document.getElementById("board");
const logoutBtn = document.getElementById("logoutBtn");
const currentUserLabel = document.getElementById("currentUser");
const roleHint = document.getElementById("roleHint");
const taskComposer = document.getElementById("taskComposer");
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const notificationBtn = document.getElementById("notificationBtn");

const state = {
  currentUser: null,
  tasks: [],
  registration: null,
};

function loadUsers() {
  const stored = localStorage.getItem("users");
  if (!stored) {
    localStorage.setItem("users", JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  return JSON.parse(stored);
}

function loadTasks() {
  const stored = localStorage.getItem("tasks");
  return stored ? JSON.parse(stored) : [];
}

function saveTasks(tasks) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function setView(isLoggedIn) {
  loginPanel.hidden = isLoggedIn;
  board.hidden = !isLoggedIn;
  logoutBtn.hidden = !isLoggedIn;
}

function sortTasks(tasks) {
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return [...tasks].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
}

function renderTasks() {
  taskList.innerHTML = "";
  const sorted = sortTasks(state.tasks);

  if (sorted.length === 0) {
    const empty = document.createElement("li");
    empty.className = "hint";
    empty.textContent = "Noch keine Aufgaben erstellt.";
    taskList.appendChild(empty);
    return;
  }

  sorted.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task ${task.done ? "task--done" : ""}`;

    const header = document.createElement("div");
    header.className = "task__header";

    const title = document.createElement("strong");
    title.textContent = task.title;

    const badge = document.createElement("span");
    badge.className = `badge ${task.priority}`;
    badge.textContent = PRIORITY_LABELS[task.priority];

    header.appendChild(title);
    header.appendChild(badge);

    const description = document.createElement("p");
    description.textContent = task.description || "Keine Beschreibung";

    const meta = document.createElement("p");
    meta.className = "hint";
    meta.textContent = `Von ${task.createdBy} für ${task.assignee}`;

    const actions = document.createElement("div");
    actions.className = "task__actions";

    if (state.currentUser?.role === "manager") {
      const toggleBtn = document.createElement("button");
      toggleBtn.className = "ghost";
      toggleBtn.textContent = task.done ? "Zurücksetzen" : "Erledigt markieren";
      toggleBtn.addEventListener("click", () => toggleTask(task.id));
      actions.appendChild(toggleBtn);
    }

    if (state.currentUser?.role === "worker") {
      const doneBtn = document.createElement("button");
      doneBtn.textContent = task.done ? "Bereits erledigt" : "Ich habe das erledigt";
      doneBtn.disabled = task.done;
      doneBtn.addEventListener("click", () => completeTask(task.id));
      actions.appendChild(doneBtn);
    }

    item.appendChild(header);
    item.appendChild(description);
    item.appendChild(meta);
    item.appendChild(actions);

    taskList.appendChild(item);
  });
}

function toggleTask(taskId) {
  state.tasks = state.tasks.map((task) =>
    task.id === taskId ? { ...task, done: !task.done } : task
  );
  saveTasks(state.tasks);
  renderTasks();
}

function completeTask(taskId) {
  state.tasks = state.tasks.map((task) =>
    task.id === taskId ? { ...task, done: true } : task
  );
  saveTasks(state.tasks);
  renderTasks();
  notifyManager();
}

function notifyManager() {
  if (!state.registration) {
    return;
  }
  if (Notification.permission !== "granted") {
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        showNotification();
      }
    });
    return;
  }
  showNotification();
}

function showNotification() {
  state.registration.showNotification("Aufgabe erledigt", {
    body: "Eine Aufgabe wurde als erledigt markiert.",
    icon: "https://cdn-icons-png.flaticon.com/512/1828/1828640.png",
  });
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const users = loadUsers();
  const match = users.find((user) => user.username === username && user.password === password);

  if (!match) {
    alert("Login fehlgeschlagen. Bitte Daten prüfen.");
    return;
  }

  state.currentUser = match;
  localStorage.setItem("currentUser", JSON.stringify(match));
  initializeBoard();
});

logoutBtn.addEventListener("click", () => {
  state.currentUser = null;
  localStorage.removeItem("currentUser");
  setView(false);
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();
  const priority = document.getElementById("taskPriority").value;

  if (!title) {
    return;
  }

  const newTask = {
    id: crypto.randomUUID(),
    title,
    description,
    priority,
    createdBy: state.currentUser.username,
    assignee: "ich",
    done: false,
  };

  state.tasks = [newTask, ...state.tasks];
  saveTasks(state.tasks);
  taskForm.reset();
  renderTasks();
});

notificationBtn.addEventListener("click", () => {
  if (!state.registration) {
    return;
  }
  Notification.requestPermission().then(() => {
    if (Notification.permission === "granted") {
      notificationBtn.textContent = "Benachrichtigungen aktiv";
    }
  });
});

function initializeBoard() {
  setView(true);
  currentUserLabel.textContent = state.currentUser.username;
  roleHint.textContent =
    state.currentUser.role === "manager"
      ? "Du kannst Aufgaben erstellen und priorisieren."
      : "Du kannst Aufgaben abhaken. Deine Freundin bekommt dann eine Benachrichtigung.";
  taskComposer.hidden = state.currentUser.role !== "manager";
  notificationBtn.hidden = state.currentUser.role !== "worker";
  renderTasks();
}

function bootstrap() {
  state.tasks = loadTasks();

  const storedUser = localStorage.getItem("currentUser");
  if (storedUser) {
    state.currentUser = JSON.parse(storedUser);
    initializeBoard();
  } else {
    setView(false);
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then((registration) => {
      state.registration = registration;
    });
  }
}

bootstrap();
