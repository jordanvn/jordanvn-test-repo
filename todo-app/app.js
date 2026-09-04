/**
 * A small to-do list app: no dependencies, no build step.
 *
 * Tasks live in localStorage under STORAGE_KEY as an array of
 * { id: string, title: string, done: boolean, createdAt: number }.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'todo-app.tasks.v1';

  var FILTERS = {
    all: function () { return true; },
    active: function (task) { return !task.done; },
    completed: function (task) { return task.done; }
  };

  var EMPTY_MESSAGES = {
    all: 'Nothing here yet. Add your first task above.',
    active: 'No active tasks. Enjoy the quiet.',
    completed: 'No completed tasks yet.'
  };

  // ---------------------------------------------------------------- state

  var tasks = load();
  var filter = 'all';
  var editingId = null;

  var els = {
    composer: document.getElementById('composer'),
    input: document.getElementById('new-todo'),
    list: document.getElementById('list'),
    empty: document.getElementById('empty'),
    footer: document.getElementById('footer'),
    count: document.getElementById('count'),
    clearCompleted: document.getElementById('clear-completed'),
    filters: Array.prototype.slice.call(document.querySelectorAll('.filter'))
  };

  // ------------------------------------------------------------ persistence

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isValidTask);
    } catch (err) {
      // Corrupt JSON or storage blocked (private mode, disabled cookies).
      console.warn('Could not read saved tasks:', err);
      return [];
    }
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      // Quota exceeded or storage unavailable: keep working in memory.
      console.warn('Could not save tasks:', err);
    }
  }

  function isValidTask(task) {
    return task
      && typeof task.id === 'string'
      && typeof task.title === 'string'
      && typeof task.done === 'boolean';
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  // -------------------------------------------------------------- mutations

  function addTask(title) {
    var trimmed = title.trim();
    if (!trimmed) return false;

    tasks.push({
      id: makeId(),
      title: trimmed,
      done: false,
      createdAt: Date.now()
    });
    commit();
    return true;
  }

  function findTask(id) {
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === id) return tasks[i];
    }
    return null;
  }

  function toggleTask(id) {
    var task = findTask(id);
    if (!task) return;
    task.done = !task.done;
    commit();
  }

  function renameTask(id, title) {
    var task = findTask(id);
    if (!task) return;

    var trimmed = title.trim();
    // An emptied-out task is treated as a delete, matching the usual
    // behaviour of inline-editable lists.
    if (!trimmed) {
      deleteTask(id);
      return;
    }
    task.title = trimmed;
    commit();
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (task) { return task.id !== id; });
    commit();
  }

  function clearCompleted() {
    tasks = tasks.filter(function (task) { return !task.done; });
    commit();
  }

  function commit() {
    save();
    render();
  }

  // ---------------------------------------------------------------- render

  function visibleTasks() {
    return tasks.filter(FILTERS[filter]);
  }

  function countActive() {
    return tasks.filter(FILTERS.active).length;
  }

  function render() {
    var visible = visibleTasks();

    els.list.textContent = '';
    visible.forEach(function (task) {
      els.list.appendChild(renderItem(task));
    });

    els.empty.hidden = visible.length > 0;
    els.empty.textContent = EMPTY_MESSAGES[filter];

    els.filters.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });

    var active = countActive();
    var hasCompleted = tasks.length > active;

    els.footer.hidden = tasks.length === 0;
    els.count.textContent = active + (active === 1 ? ' task left' : ' tasks left');
    els.clearCompleted.hidden = !hasCompleted;

    // Focus the edit field only once it is actually in the document.
    if (editingId) {
      var field = els.list.querySelector('.edit-input');
      if (field) {
        field.focus();
        field.setSelectionRange(field.value.length, field.value.length);
      }
    }
  }

  function renderItem(task) {
    var item = document.createElement('li');
    item.className = 'item' + (task.done ? ' item--done' : '');
    item.dataset.id = task.id;

    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'item__checkbox';
    checkbox.checked = task.done;
    checkbox.dataset.action = 'toggle';
    checkbox.setAttribute('aria-label', 'Mark "' + task.title + '" as ' + (task.done ? 'not done' : 'done'));
    item.appendChild(checkbox);

    if (task.id === editingId) {
      var field = document.createElement('input');
      field.type = 'text';
      field.className = 'edit-input';
      field.value = task.title;
      field.maxLength = 200;
      field.setAttribute('aria-label', 'Edit task');
      item.appendChild(field);
      return item;
    }

    // textContent (never innerHTML) keeps task titles from being parsed as markup.
    var label = document.createElement('span');
    label.className = 'item__label';
    label.textContent = task.title;
    label.dataset.action = 'edit';
    label.title = 'Click to edit';
    item.appendChild(label);

    var edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'icon-button';
    edit.dataset.action = 'edit';
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label', 'Edit "' + task.title + '"');
    item.appendChild(edit);

    var remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'icon-button icon-button--danger';
    remove.dataset.action = 'delete';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', 'Delete "' + task.title + '"');
    item.appendChild(remove);

    return item;
  }

  // ---------------------------------------------------------------- events

  els.composer.addEventListener('submit', function (event) {
    event.preventDefault();
    if (addTask(els.input.value)) {
      els.input.value = '';
    }
    els.input.focus();
  });

  els.filters.forEach(function (button) {
    button.addEventListener('click', function () {
      filter = button.dataset.filter;
      editingId = null;
      render();
    });
  });

  els.clearCompleted.addEventListener('click', function () {
    editingId = null;
    clearCompleted();
  });

  // One delegated listener covers every row, so re-rendering never leaves
  // stale handlers behind.
  els.list.addEventListener('click', function (event) {
    var target = event.target.closest('[data-action]');
    if (!target) return;

    var item = event.target.closest('.item');
    if (!item) return;

    var id = item.dataset.id;

    switch (target.dataset.action) {
      case 'toggle':
        toggleTask(id);
        break;
      case 'edit':
        editingId = id;
        render();
        break;
      case 'delete':
        deleteTask(id);
        break;
    }
  });

  els.list.addEventListener('keydown', function (event) {
    if (!event.target.classList.contains('edit-input')) return;

    var item = event.target.closest('.item');
    if (!item) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      var value = event.target.value;
      editingId = null;
      renameTask(item.dataset.id, value);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      editingId = null;
      render();
    }
  });

  // Clicking away commits the edit, the same as pressing Enter.
  els.list.addEventListener('focusout', function (event) {
    if (!event.target.classList.contains('edit-input')) return;
    if (editingId === null) return;

    var item = event.target.closest('.item');
    if (!item || item.dataset.id !== editingId) return;

    var value = event.target.value;
    editingId = null;
    renameTask(item.dataset.id, value);
  });

  render();
  els.input.focus();
})();
