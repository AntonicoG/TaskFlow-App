import { getTasks, createTask, removeTask } from "./api/client.js";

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

/**
 * Aplica o quita la clase `dark` en `<html>` y actualiza el botón de tema.
 * @param {boolean} isDark
 * @param {boolean} [persist=true]
 * @returns {void}
 */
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

/**
 * Inicializa el tema según preferencia guardada o preferencia automática del sistema.
 * @returns {void}
 */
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

/**
 * Obtiene o crea un contenedor visual para estados de red (carga / error).
 * @returns {HTMLDivElement | null}
 */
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

/**
 * Actualiza el indicador visual de carga o error de red en la interfaz.
 * @param {{ loading?: boolean, error?: string }} state
 * @returns {void}
 */
function setNetworkState({ loading = false, error = "" } = {}) {
  isLoading = loading;

  if (submitBtn) {
    submitBtn.disabled = loading;
    submitBtn.classList.toggle("opacity-60", loading);
    submitBtn.classList.toggle("cursor-not-allowed", loading);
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
    banner.textContent = "Cargando tareas desde el servidor...";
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

/**
 * Indica si la prioridad es uno de los valores permitidos.
 * @param {string} priority - Valor a comprobar.
 * @returns {boolean} `true` si es "baja", "media" o "alta".
 */
function isValidPriority(priority) {
  return VALID_PRIORITIES.includes(priority);
}

/**
 * Normaliza un título para compararlo sin espacios sobrantes ni diferencias de mayúsculas.
 * @param {string} title - Título original.
 * @returns {string} Título recortado y en minúsculas.
 */
function normalizeTitle(title) {
  return title.trim().toLocaleLowerCase("es");
}

/**
 * Comprueba si ya existe una tarea con el mismo título.
 * @param {string} title - Título a buscar.
 * @returns {boolean} `true` si hay otra tarea equivalente.
 */
function isDuplicateTitle(title) {
  const normalized = normalizeTitle(title);
  return tasks.some((task) => normalizeTitle(task.title) === normalized);
}

/**
 * Valida el título y la prioridad antes de crear una tarea.
 * @param {string} title - Título introducido en el formulario.
 * @param {string} priority - Prioridad seleccionada.
 * @returns {{ ok: true, title: string, priority: "baja" | "media" | "alta" } | { ok: false, message: string, field: "title" | "priority" }}
 */
function validateTaskInput(title, priority) {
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

  if (isDuplicateTitle(trimmed)) {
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

/**
 * Devuelve las tareas visibles según el filtro activo.
 * @returns {Task[]}
 */
function getFilteredTasks() {
  if (currentFilter === "pending") return tasks.filter((task) => !task.completed);
  if (currentFilter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

/**
 * Actualiza los contadores de total, pendientes, completadas y porcentaje.
 * @returns {void}
 */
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

/**
 * Aplica o retira el estilo visual de una tarea completada.
 * @param {HTMLElement} li
 * @param {HTMLElement} textEl
 * @param {boolean} isCompleted
 * @returns {void}
 */
function applyCompletedStyles(li, textEl, isCompleted) {
  li.classList.toggle("bg-slate-100", isCompleted);
  li.classList.toggle("dark:bg-slate-800/40", isCompleted);
  textEl.classList.toggle("line-through", isCompleted);
  textEl.classList.toggle("text-slate-400", isCompleted);
  textEl.classList.toggle("dark:text-slate-500", isCompleted);
  textEl.classList.toggle("text-slate-800", !isCompleted);
  textEl.classList.toggle("dark:text-slate-200", !isCompleted);
}

/**
 * Marca el botón del filtro activo y actualiza su estado accesible.
 * @returns {void}
 */
function updateFilterButtonsUI() {
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === currentFilter;
    btn.setAttribute("aria-pressed", String(isActive));
    btn.classList.remove(...FILTER_STATE_CLASSES);
    btn.classList.add(...(isActive ? ACTIVE_FILTER_CLASSES : INACTIVE_FILTER_CLASSES));
  });
}

/**
 * Reordena visualmente las tareas en memoria y vuelve a pintar la lista.
 * @param {string | null} fromId
 * @param {string} toId
 * @returns {void}
 */
function reorderTasks(fromId, toId) {
  if (!fromId || fromId === toId) return;

  const fromIndex = tasks.findIndex((task) => task.id === fromId);
  const toIndex = tasks.findIndex((task) => task.id === toId);
  if (fromIndex === -1 || toIndex === -1) return;

  const [moved] = tasks.splice(fromIndex, 1);
  tasks.splice(toIndex, 0, moved);
  render();
}

/**
 * Enlaza completar, eliminar y reordenar sobre un elemento de la lista.
 * @param {HTMLLIElement} li
 * @param {Task} task
 * @param {HTMLInputElement} checkbox
 * @param {HTMLElement} textEl
 * @param {HTMLButtonElement} deleteBtn
 * @returns {void}
 */
function bindTaskItem(li, task, checkbox, textEl, deleteBtn) {
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;

    if (currentFilter === "all") {
      applyCompletedStyles(li, textEl, task.completed);
      updateStats();
    } else {
      render();
    }
  });

  deleteBtn.addEventListener("click", async () => {
    if (isLoading) return;
    setNetworkState({ loading: true, error: "" });

    try {
      await removeTask(task.id);
      tasks = tasks.filter((item) => item.id !== task.id);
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

/**
 * Vacía la lista y pinta las tareas que corresponden al filtro activo.
 * @returns {void}
 */
function render() {
  taskList.innerHTML = "";
  const visibleTasks = getFilteredTasks();

  for (const task of visibleTasks) {
    const clone = template.content.cloneNode(true);
    const li = clone.querySelector(".task-item");
    const checkbox = clone.querySelector(".toggle-task");
    const textEl = clone.querySelector(".task-text");
    const badgeEl = clone.querySelector(".task-badge");
    const deleteBtn = clone.querySelector(".delete-btn");

    li.dataset.id = String(task.id);
    checkbox.checked = Boolean(task.completed);
    textEl.textContent = task.title;
    badgeEl.textContent = `Prioridad: ${task.priority}`;
    deleteBtn.setAttribute("aria-label", `Eliminar tarea "${task.title}"`);

    applyCompletedStyles(li, textEl, Boolean(task.completed));
    bindTaskItem(li, task, checkbox, textEl, deleteBtn);
    taskList.appendChild(clone);
  }

  updateFilterButtonsUI();
  updateStats();
}

/**
 * Muestra un error de validación en el formulario, o lo oculta si está vacío.
 * @param {string} [message=""]
 * @param {"title" | "priority"} [field]
 * @returns {void}
 */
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

/**
 * Crea una tarea en el backend si el formulario es válido y actualiza la UI.
 * @param {SubmitEvent} event
 * @returns {Promise<void>}
 */
async function handleSubmit(event) {
  event.preventDefault();
  if (isLoading) return;

  const validation = validateTaskInput(titleInput.value, priorityInput.value);
  if (!validation.ok) {
    setFormError(validation.message, validation.field);
    return;
  }

  setFormError("");
  setNetworkState({ loading: true, error: "" });

  try {
    const createdTask = await createTask({
      title: validation.title,
      priority: validation.priority,
      completed: false
    });

    tasks.unshift(createdTask);
    setNetworkState({ loading: false, error: "" });
    render();

    form.reset();
    priorityInput.value = "media";
    titleInput.focus();
  } catch (err) {
    setNetworkState({ loading: false, error: "" });
    setFormError(err.message || "Error al guardar la tarea en el servidor.", "title");
  }
}

/**
 * Cambia el filtro activo y vuelve a pintar la lista.
 * @param {string} filter
 * @returns {void}
 */
function setFilter(filter) {
  if (filter !== "all" && filter !== "pending" && filter !== "completed") return;
  currentFilter = filter;
  render();
}

/**
 * Carga inicial de tareas desde el backend.
 * @returns {Promise<void>}
 */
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
      error: err.message || "No se pudo conectar con el servidor (http://localhost:3000)."
    });
    render();
  }
}

form.addEventListener("submit", handleSubmit);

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