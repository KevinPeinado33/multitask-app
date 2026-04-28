console.log ('Hola')

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editIndex = null;

// Per-page active pill filter state
const pillState = {
  mytasks: "all", work: "all", personal: "all", study: "all"
};

// ── PERSIST ──────────────────────────────────────────────
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ── NAVIGATION ───────────────────────────────────────────
function goTo(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".menu li").forEach(li => li.classList.remove("active"));

  document.getElementById("page-" + page).classList.add("active");

  const menuMap = {
    dashboard: 0, mytasks: 1, work: 2,
    personal: 3, study: 4, completed: 5, settings: 6
  };
  const items = document.querySelectorAll(".menu li");
  if (items[menuMap[page]] !== undefined) items[menuMap[page]].classList.add("active");

  if (page !== "dashboard" && page !== "settings") {
    applyFilters(page);

  }
}

// ── PILL FILTER ───────────────────────────────────────────
function setPillFilter(page, value, btn) {
  pillState[page] = value;

  // Update active pill styling
  const container = btn.closest(".pill-filters");
  container.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  btn.classList.add("active");

  applyFilters(page);
}

// ── FILTER + SORT ─────────────────────────────────────────
function applyFilters(page) {
  const priFilter = pillState[page] || "all";

  const orderEl = document.getElementById("filter-order-" + page);
  const order = orderEl ? orderEl.value : "default";

  // Base list
  let list;
  if (page === "mytasks")        list = [...tasks];
  else if (page === "completed") list = tasks.filter(t => t.completed);
  else                           list = tasks.filter(t => t.type === page);

  // Priority filter
  if (priFilter !== "all") {
    list = list.filter(t => t.priority === priFilter);
  }

  // Sort
  list = sortList(list, order);

  // Update inline progress bar (not for completed page)
  if (page !== "completed") {
    updateInlineProgress(page, list);
  }

  renderTasks(list, "tasklist-" + page, page);
}

function sortList(list, order) {
  const copy = [...list];
  if (order === "newest") return copy.reverse();
  if (order === "oldest") return copy;
  if (order === "az")     return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (order === "za")     return copy.sort((a, b) => b.name.localeCompare(a.name));
  return copy; // default
}

// ── INLINE PROGRESS ───────────────────────────────────────
function updateInlineProgress(page, filteredList) {
  const pctEl   = document.getElementById("pct-" + page);
  const countEl = document.getElementById("count-" + page);
  const barEl   = document.getElementById("bar-" + page);
  if (!pctEl) return;

  const total = filteredList.length;
  const done  = filteredList.filter(t => t.completed).length;
  const pct   = total === 0 ? 0 : Math.round((done / total) * 100);

  pctEl.textContent   = pct + "%";
  countEl.textContent = `${done} of ${total} completed`;
  barEl.style.width   = pct + "%";
}

// ── RENDER TASKS ──────────────────────────────────────────
function renderTasks(list, containerId, page) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = '<div class="empty">No tasks here yet.</div>';
    return;
  }

  const priLabel = { high: "High", medium: "Medium", low: "Low" };
  const tagLabel = { work: "Work", personal: "Personal", study: "Study" };

  // For mytasks and completed: group by pending / completed
  const needsGroups = (page === "mytasks" || page === "completed");

  if (needsGroups && page === "mytasks") {
    const pending   = list.filter(t => !t.completed);
    const completed = list.filter(t => t.completed);

    if (pending.length > 0) {
      container.appendChild(makeGroupTitle(`Pending (${pending.length})`));
      pending.forEach(t => container.appendChild(makeTaskCard(t, priLabel, tagLabel)));
    }

    if (completed.length > 0) {
      container.appendChild(makeGroupTitle(`Completed (${completed.length})`));
      completed.forEach(t => container.appendChild(makeTaskCard(t, priLabel, tagLabel)));
    }
  } else {
    list.forEach(t => container.appendChild(makeTaskCard(t, priLabel, tagLabel)));
  }
}

function makeGroupTitle(text) {
  const el = document.createElement("div");
  el.className = "task-group-title";
  el.textContent = text;
  return el;
}

function makeTaskCard(task, priLabel, tagLabel) {
  const realIndex = tasks.indexOf(task);

  const div = document.createElement("div");
  div.classList.add("task");
  if (task.completed) div.classList.add("completed");

  const pri  = task.priority || "low";
  const note = task.note ? `<div class="task-note">${escHtml(task.note)}</div>` : "";

  div.innerHTML = `
    <div class="task-check ${task.completed ? "checked" : ""}" onclick="toggleTask(${realIndex})"></div>
    <div class="task-body" onclick="toggleTask(${realIndex})">
      <div class="task-name">${escHtml(task.name)}</div>
      ${note}
    </div>
    <span class="pri-badge ${pri}">${priLabel[pri]}</span>
    <div class="task-actions">
      <button class="btn-edit" onclick="openEditModal(${realIndex})" title="Edit">✏️</button>
      <button class="btn-del"  onclick="deleteTask(${realIndex})"    title="Delete">🗑️</button>
    </div>
  `;

  return div;
}

function escHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

// ── ADD TASK ──────────────────────────────────────────────
function addTask() {
  const input    = document.getElementById("taskInput");
  const note     = document.getElementById("taskNote");
  const category = document.getElementById("modal-category").value;
  const priority = document.getElementById("modal-priority").value;

  if (input.value.trim() === "") {
    input.style.borderColor = "#ef4444";
    setTimeout(() => input.style.borderColor = "", 1500);
    return;
  }

  tasks.push({
    name: input.value.trim(),
    note: note.value.trim(),
    type: category,
    priority: priority,
    completed: false
  });

  input.value = "";
  note.value  = "";
  saveTasks();
  updateDashboard();
  closeModal();
  refreshActivePage();
}

// ── DELETE ────────────────────────────────────────────────
function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  updateDashboard();
  refreshActivePage();
}

// ── TOGGLE COMPLETE ───────────────────────────────────────
function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  saveTasks();
  updateDashboard();
  refreshActivePage();
}

// ── EDIT ──────────────────────────────────────────────────
function openEditModal(index) {
  editIndex = index;
  const t = tasks[index];
  document.getElementById("edit-taskInput").value = t.name;
  document.getElementById("edit-taskNote").value  = t.note || "";
  document.getElementById("edit-category").value  = t.type;
  document.getElementById("edit-priority").value  = t.priority || "low";
  document.getElementById("edit-modal").classList.add("open");
  setTimeout(() => document.getElementById("edit-taskInput").focus(), 100);
}

function saveEdit() {
  const name = document.getElementById("edit-taskInput").value.trim();
  if (!name) return;
  tasks[editIndex].name     = name;
  tasks[editIndex].note     = document.getElementById("edit-taskNote").value.trim();
  tasks[editIndex].type     = document.getElementById("edit-category").value;
  tasks[editIndex].priority = document.getElementById("edit-priority").value;
  saveTasks();
  updateDashboard();
  closeEditModal();
  refreshActivePage();
}

function closeEditModal() {
  document.getElementById("edit-modal").classList.remove("open");
  editIndex = null;
}

function closeEditModalOutside(e) {
  if (e.target.id === "edit-modal") closeEditModal();
}

// ── CLEAR ALL ─────────────────────────────────────────────
function clearAllTasks() {
  if (!confirm("Delete all tasks? This cannot be undone.")) return;
  tasks = [];
  saveTasks();
  updateDashboard();
  refreshActivePage();
}

// ── LOGOUT ────────────────────────────────────────────────
function logout() {
  alert("Log out? Your tasks are saved locally.");
  alert("Logged out. (No auth system yet — tasks remain in localStorage.)");
  window.location.href= "../pages/login.html";
}

// ── DASHBOARD ─────────────────────────────────────────────
function updateDashboard() {
  const total   = tasks.length;
  const done    = tasks.filter(t => t.completed).length;
  const pending = total - done;
  const pct     = total === 0 ? 0 : Math.round((done / total) * 100);

  document.getElementById("stat-total").textContent   = total;
  document.getElementById("stat-pending").textContent = pending;
  document.getElementById("stat-done").textContent    = done;
  document.getElementById("progress-pct").textContent = pct + "%";
  document.getElementById("progress-bar").style.width = pct + "%";
  document.getElementById("progress-label").textContent =
    `${done} of ${total} task${total !== 1 ? "s" : ""} completed`;

  const setBadge = (id, count) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = count;
    el.style.visibility = count > 0 ? "visible" : "hidden";
  };

  setBadge("badge-all",      tasks.filter(t => !t.completed).length);
  setBadge("badge-work",     tasks.filter(t => t.type === "work"     && !t.completed).length);
  setBadge("badge-personal", tasks.filter(t => t.type === "personal" && !t.completed).length);
  setBadge("badge-study",    tasks.filter(t => t.type === "study"    && !t.completed).length);
  setBadge("badge-done",     done);
}

// ── HELPERS ───────────────────────────────────────────────
function refreshActivePage() {
  const active = document.querySelector(".page.active");
  if (!active) return;
  const page = active.id.replace("page-", "");
  if (page !== "dashboard" && page !== "settings") applyFilters(page);
}

// ── MODAL ─────────────────────────────────────────────────
function openModal(context) {
  const catSelect = document.getElementById("modal-category");
  if (["work", "personal", "study"].includes(context)) catSelect.value = context;

  document.getElementById("modal").classList.add("open");
  setTimeout(() => document.getElementById("taskInput").focus(), 100);
}

function closeModal() {
  document.getElementById("modal").classList.remove("open");
  document.getElementById("taskInput").value = "";
  document.getElementById("taskNote").value  = "";
}

function closeModalOutside(e) {
  if (e.target.id === "modal") closeModal();
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeModal(); closeEditModal(); }
});

// ── INIT ──────────────────────────────────────────────────
updateDashboard();