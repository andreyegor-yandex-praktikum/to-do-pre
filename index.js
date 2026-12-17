let items = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];

const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const template = document.querySelector("#to-do__item-template");
const itemTemplate = template.content.querySelector(".to-do__item");
const storageKey = "tasks";
const storageWarning = document.querySelector(".to-do__warning");

function loadTasks() {
  try {
    const tasks = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(tasks) && tasks.every((task) => typeof task === "string")) {
      return tasks;
    }
  } catch {
    // Хранилище недоступно или в нём осталась повреждённая запись.
  }
  return items;
}

function getTasksFromDOM() {
  const itemsNamesElements = listElement.querySelectorAll(".to-do__item-text");
  const tasks = [];
  itemsNamesElements.forEach((element) => tasks.push(element.textContent));
  return tasks;
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    storageWarning.hidden = true;
  } catch {
    storageWarning.hidden = false;
  }
}

function updateTasks() {
  items = getTasksFromDOM();
  saveTasks(items);
}

function addTask(text) {
  listElement.prepend(createItem(text));
  updateTasks();
}

function createItem(item) {
  const clone = itemTemplate.cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
  const editButton = clone.querySelector(".to-do__item-button_type_edit");

  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    updateTasks();
  });

  duplicateButton.addEventListener("click", () => {
    addTask(textElement.textContent);
  });

  editButton.addEventListener("click", () => {
    textElement.contentEditable = "true";
    textElement.focus();
  });

  textElement.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Escape" || event.key === "Enter") {
      event.preventDefault();
      if (event.key === "Escape") textElement.textContent = item;
      editButton.focus();
    }
  });

  textElement.addEventListener("paste", (event) => {
    event.preventDefault();
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    const text = event.clipboardData.getData("text/plain").replace(/[\r\n]+/g, " ");
    const node = document.createTextNode(text);
    range.deleteContents();
    range.insertNode(node);
    selection.collapse(node, node.length);
  });

  textElement.addEventListener("blur", () => {
    textElement.contentEditable = "false";
    item = textElement.textContent.trim() || item;
    textElement.textContent = item;
    updateTasks();
  });

  return clone;
}

function handleSubmit(event) {
  event.preventDefault();
  const task = inputElement.value.trim();
  if (task) addTask(task);
  inputElement.value = "";
  inputElement.focus();
}

items = loadTasks();
items.forEach((item) => listElement.append(createItem(item)));
formElement.addEventListener("submit", handleSubmit);
