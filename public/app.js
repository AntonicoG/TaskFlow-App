import { getTasks, createTask, updateTask, removeTask } from "./api/client.js";

const MAX_TITLE_LENGTH = 100;
const VALID_PRIORITIES = ["baja", "media", "alta"];
const THEME_STORAGE_KEY = "taskflow_theme";

const ACTIVE_FILTER_CLASSES = [
  "bg-blue-600",
  "dark:bg-blue-600",
  "text-white",
  "dark:text-white",
  "border-blue-600",
  "dark:border-blue-600"
];

const INACTIVE_FILTER_CLASSES = [
  "bg-white",
  "dark:bg-slate-900",
  "text-slate-700",
  "dark:text-slate-300",
  "border-slate-300",
  "dark:border-slate-700"
];

const FILTER_STATE_CLASSES = [
  "bg-slate-100",
  "dark:bg-slate-800",
  "bg-white",
  "dark:bg-slate-900",
  "bg-blue-600",
  "dark:bg-blue-600",
  "text-white",
  "dark:text-white",
  "text-slate-700",
  "dark:text-slate-300",
  "text-slate-800",
  "dark:text-slate-200",
  "border-blue-600",
  "dark:border-blue-600",
  "border-slate-300",
  "dark:border-slate-700"
];

const form = document.getElementById("task-form");
const formTitle = document.getElementById("form-title");
const titleInput = document.getElementById("task-title");
const priorityInput = document.getElementById("task-priority");
const submitBtn = form?.querySelector('button[type="submit"]');
const formError = document.getElementById("form-error");
const taskList = document.getElementById("task-list");
const template = document.getElementById("task-template");
const filterButtons = document.querySelectorAll("[data-filter]");

const themeToggleBtn = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");

const statTotal = document.getElementById("stat-total");
const statPending = document.getElementById("stat-pending");
const statCompleted = document.getElementById("stat-completed");
const statPercentage = document.getElementById("stat-percentage");
const statProgressBar = document.getElementById("stat-progress-bar");

let cancelEditBtn = null;
if (form && submitBtn) {
  cancelEditBtn = document.createElement("button");
  cancelEditBtn.type = "button";
  cancelEditBtn.id = "cancel-edit-btn";
  cancelEditBtn.textContent = "Cancelar";
  cancelEditBtn.className =
    "hidden ml-2 inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer";
  submitBtn.insertAdjacentElement("afterend", cancelEditBtn);
}

/**
 * @typedef {Object} Task
 * @property {string} id - Identificador único.
 * @property {string} title - Título visible de la tarea.
 * @property {"baja" | "media" | "alta"} priority - Prioridad permitida.
 * @property {boolean} completed - Indica si la tarea está completada.
 */

let tasks = [];
let currentFilter = "all";
let draggedId = null;
let isLoading = false;
let editingTaskId = null;

function applyTheme(isDark, persist = true) {
  document.documentElement.classList.toggle("dark", isDark);

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignorar si el almacenamiento está restringido
    }
  }

  if (themeToggleBtn) {
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
  }
  if (themeIcon) {
    themeIcon.textContent = isDark ? "☀️" : "🌙";
  }
  if (themeLabel) {
    themeLabel.textContent = isDark ? "Modo claro" : "Modo oscuro";
  }
}

function initTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    savedTheme = null;
  }

  const mediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

  const initialDark = savedTheme ? savedTheme === "dark" : Boolean(mediaQuery?.matches);
  applyTheme(initialDark, false);

  mediaQuery?.addEventListener("change", (event) => {
    let hasManualChoice = false;
    try {
      hasManualChoice = Boolean(localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      hasManualChoice = false;
    }
    if (!hasManualChoice) {
      applyTheme(event.matches, false);
    }
  });

  themeToggleBtn?.addEventListener("click", () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    applyTheme(nextDark, true);
  });
}

function getNetworkBanner() {
  let banner = document.getElementById("network-status");
  if (!banner && taskList && taskList.parentNode) {
    banner = document.createElement("div");
    banner.id = "network-status";
    banner.className = "mb-3 rounded border px-3 py-2 text-sm hidden";
    banner.setAttribute("role", "status");
    taskList.parentNode.insertBefore(banner, taskList);
  }
  return banner;
}

function setNetworkState({ loading = false, error = "" } = {}) {
  isLoading = loading;

  if (submitBtn) {
    submitBtn.disabled = loading;
    submitBtn.classList.toggle("opacity-60", loading);
    submitBtn.classList.toggle("cursor-not-allowed", loading);
  }
  if (cancelEditBtn) {
    cancelEditBtn.disabled = loading;
  }

  const banner = getNetworkBanner();
  if (!banner) return;

  banner.classList.remove(
    "hidden",
    "bg-red-50",
    "dark:bg-red-950/60",
    "border-red-300",
    "dark:border-red-800",
    "text-red-700",
    "dark:text-red-300",
    "bg-blue-50",
    "dark:bg-blue-950/60",
    "border-blue-200",
    "dark:border-blue-800",
    "text-blue-700",
    "dark:text-blue-300"
  );

  if (error) {
    banner.textContent = error;
    banner.classList.add(
      "bg-red-50",
      "dark:bg-red-950/60",
      "border-red-300",
      "dark:border-red-800",
      "text-red-700",
      "dark:text-red-300"
    );
    return;
  }

  if (loading) {
    banner.textContent = "Sincronizando tareas con el servidor...";
    banner.classList.add(
      "bg-blue-50",
      "dark:bg-blue-950/60",
      "border-blue-200",
      "dark:border-blue-800",
      "text-blue-700",
      "dark:text-blue-300"
    );
    return;
  }

  banner.textContent = "";
  banner.classList.add("hidden");
}

function isValidPriority(priority) {
  return VALID_PRIORITIES.includes(priority);
}

function normalizeTitle(title) {
  return title.trim().toLocaleLowerCase("es");
}

function isDuplicateTitle(title, excludeId = null) {
  const normalized = normalizeTitle(title);
  return tasks.some(
    (task) => String(task.id) !== String(excludeId) && normalizeTitle(task.title) === normalized
  );
}

function validateTaskInput(title, priority, excludeId = null) {
  const trimmed = typeof title === "string" ? title.trim() : "";

  if (!trimmed) {
    return { ok: false, field: "title", message: "El título no puede estar vacío." };
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    return {
      ok: false,
      field: "title",
      message: `El título no puede superar los ${MAX_TITLE_LENGTH} caracteres.`
    };
  }

  if (isDuplicateTitle(trimmed, excludeId)) {
    return { ok: false, field: "title", message: "Ya existe una tarea con ese título." };
  }

  if (!isValidPriority(priority)) {
    return {
      ok: false,
      field: "priority",
      message: 'La prioridad debe ser "baja", "media" o "alta".'
    };
  }

  return { ok: true, title: trimmed, priority };
}

function getFilteredTasks() {
  if (currentFilter === "pending") return tasks.filter((task) => !task.completed);
  if (currentFilter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  statTotal.textContent = String(total);
  statPending.textContent = String(pending);
  statCompleted.textContent = String(completed);

  if (statPercentage) {
    statPercentage.textContent = `${percentage}%`;
  }
  if (statProgressBar) {
    statProgressBar.style.width = `${percentage}%`;
  }
}

function applyCompletedStyles(li, textEl, isCompleted) {
  li.classList.toggle("bg-slate-100", isCompleted);
  li.classList.toggle("dark:bg-slate-800/40", isCompleted);
  textEl.classList.toggle("line-through", isCompleted);
  textEl.classList.toggle("text-slate-400", isCompleted);
  textEl.classList.toggle("dark:text-slate-500", isCompleted);
  textEl.classList.toggle("text-slate-800", !isCompleted);
  textEl.classList.toggle("dark:text-slate-200", !isCompleted);
}

function updateFilterButtonsUI() {
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === currentFilter;
    btn.setAttribute("aria-pressed", String(isActive));
    btn.classList.remove(...FILTER_STATE_CLASSES);
    btn.classList.add(...(isActive ? ACTIVE_FILTER_CLASSES : INACTIVE_FILTER_CLASSES));
  });
}

function reorderTasks(fromId, toId) {
  if (!fromId || fromId === toId) return;

  const fromIndex = tasks.findIndex((task) => task.id === fromId);
  const toIndex = tasks.findIndex((task) => task.id === toId);
  if (fromIndex === -1 || toIndex === -1) return;

  const [moved] = tasks.splice(fromIndex, 1);
  tasks.splice(toIndex, 0, moved);
  render();
}

function startEditing(task) {
  editingTaskId = String(task.id);
  titleInput.value = task.title;
  priorityInput.value = task.priority;
  if (formTitle) formTitle.textContent = "Editar tarea";
  if (submitBtn) submitBtn.textContent = "Guardar cambios";
  if (cancelEditBtn) cancelEditBtn.classList.remove("hidden");
  setFormError("");
  titleInput.focus();
}

function resetFormMode() {
  editingTaskId = null;
  form.reset();
  priorityInput.value = "media";
  if (formTitle) formTitle.textContent = "Nueva tarea";
  if (submitBtn) submitBtn.textContent = "Añadir tarea";
  if (cancelEditBtn) cancelEditBtn.classList.add("hidden");
}

function bindTaskItem(li, task, checkbox, textEl, editBtn, deleteBtn) {
  checkbox.addEventListener("change", async () => {
    const previousState = Boolean(task.completed);
    const nextState = checkbox.checked;
    task.completed = nextState;

    if (currentFilter === "all") {
      applyCompletedStyles(li, textEl, nextState);
      updateStats();
    } else {
      render();
    }

    try {
      const updated = await updateTask(task.id, { completed: nextState });
      tasks = tasks.map((item) => (item.id === task.id ? updated : item));
    } catch (err) {
      task.completed = previousState;
      setNetworkState({
        loading: false,
        error: err.message || "No se pudo actualizar el estado en el servidor."
      });
      render();
    }
  });

  editBtn?.addEventListener("click", () => {
    if (isLoading) return;
    startEditing(task);
  });

  deleteBtn.addEventListener("click", async () => {
    if (isLoading) return;
    setNetworkState({ loading: true, error: "" });

    try {
      await removeTask(task.id);
      tasks = tasks.filter((item) => item.id !== task.id);
      if (editingTaskId === String(task.id)) {
        resetFormMode();
      }
      setNetworkState({ loading: false, error: "" });
      render();
    } catch (err) {
      setNetworkState({
        loading: false,
        error: err.message || "No se pudo eliminar la tarea en el servidor."
      });
    }
  });

  li.addEventListener("dragstart", () => {
    draggedId = task.id;
    li.classList.add("opacity-50");
  });

  li.addEventListener("dragend", () => {
    draggedId = null;
    li.classList.remove("opacity-50");
  });

  li.addEventListener("dragover", (event) => {
    event.preventDefault();
  });

  li.addEventListener("drop", (event) => {
    event.preventDefault();
    reorderTasks(draggedId, task.id);
  });
}

function render() {
  taskList.innerHTML = "";
  const visibleTasks = getFilteredTasks();

  for (const task of visibleTasks) {
    const clone = template.content.cloneNode(true);
    const li = clone.querySelector(".task-item");
    const checkbox = clone.querySelector(".toggle-task");
    const textEl = clone.querySelector(".task-text");
    const badgeEl = clone.querySelector(".task-badge");
    const editBtn = clone.querySelector(".edit-btn");
    const deleteBtn = clone.querySelector(".delete-btn");

    li.dataset.id = String(task.id);
    checkbox.checked = Boolean(task.completed);
    textEl.textContent = task.title;
    badgeEl.textContent = `Prioridad: ${task.priority}`;
    if (editBtn) editBtn.setAttribute("aria-label", `Editar tarea "${task.title}"`);
    deleteBtn.setAttribute("aria-label", `Eliminar tarea "${task.title}"`);

    applyCompletedStyles(li, textEl, Boolean(task.completed));
    bindTaskItem(li, task, checkbox, textEl, editBtn, deleteBtn);
    taskList.appendChild(clone);
  }

  updateFilterButtonsUI();
  updateStats();
}

function setFormError(message = "", field) {
  formError.textContent = message;
  const hasError = message.length > 0;
  formError.classList.toggle("hidden", !hasError);

  titleInput.removeAttribute("aria-invalid");
  priorityInput.removeAttribute("aria-invalid");

  if (!hasError || !field) return;

  const input = field === "priority" ? priorityInput : titleInput;
  input.setAttribute("aria-invalid", "true");
  input.focus();
}

async function handleSubmit(event) {
  event.preventDefault();
  if (isLoading) return;

  const validation = validateTaskInput(titleInput.value, priorityInput.value, editingTaskId);
  if (!validation.ok) {
    setFormError(validation.message, validation.field);
    return;
  }

  setFormError("");
  setNetworkState({ loading: true, error: "" });

  try {
    if (editingTaskId !== null) {
      const existing = tasks.find((t) => String(t.id) === editingTaskId);
      const updatedTask = await updateTask(editingTaskId, {
        title: validation.title,
        priority: validation.priority,
        completed: existing ? Boolean(existing.completed) : false
      });

      tasks = tasks.map((t) => (String(t.id) === editingTaskId ? updatedTask : t));
      resetFormMode();
    } else {
      const createdTask = await createTask({
        title: validation.title,
        priority: validation.priority,
        completed: false
      });

      tasks.unshift(createdTask);
      form.reset();
      priorityInput.value = "media";
    }

    setNetworkState({ loading: false, error: "" });
    render();
    titleInput.focus();
  } catch (err) {
    setNetworkState({ loading: false, error: "" });
    setFormError(err.message || "Error al guardar la tarea en el servidor.", "title");
  }
}

function setFilter(filter) {
  if (filter !== "all" && filter !== "pending" && filter !== "completed") return;
  currentFilter = filter;
  render();
}

async function init() {
  setNetworkState({ loading: true, error: "" });
  try {
    const remoteTasks = await getTasks();
    tasks = Array.isArray(remoteTasks) ? remoteTasks.slice().reverse() : [];
    setNetworkState({ loading: false, error: "" });
    render();
  } catch (err) {
    tasks = [];
    setNetworkState({
      loading: false,
      error: err.message || "No se pudo conectar con el servidor."
    });
    render();
  }
}

form.addEventListener("submit", handleSubmit);

cancelEditBtn?.addEventListener("click", () => {
  setFormError("");
  resetFormMode();
});

titleInput.addEventListener("input", () => {
  if (formError.textContent) setFormError("");
});

priorityInput.addEventListener("change", () => {
  if (formError.textContent) setFormError("");
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setFilter(btn.dataset.filter);
  });
});

initTheme();
init().catch((err) => {
  tasks = [];
  setNetworkState({
    loading: false,
    error: err.message || "No se pudo conectar con el servidor."
  });
  render();
});
