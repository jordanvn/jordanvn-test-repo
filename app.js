// To-Do App - Main Application Logic
(function () {
    'use strict';

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // DOM Elements
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Initialize
    function init() {
        render();
        bindEvents();
    }

    // Event Bindings
    function bindEvents() {
        addBtn.addEventListener('click', addTodo);
        todoInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') addTodo();
        });
        clearCompletedBtn.addEventListener('click', clearCompleted);
        filterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                setFilter(btn.dataset.filter);
            });
        });
    }

    // Add a new to-do
    function addTodo() {
        const text = todoInput.value.trim();
        if (!text) return;

        todos.push({
            id: Date.now(),
            text: text,
            completed: false
        });

        todoInput.value = '';
        todoInput.focus();
        save();
        render();
    }

    // Toggle to-do completion
    function toggleTodo(id) {
        todos = todos.map(function (todo) {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        save();
        render();
    }

    // Delete a to-do
    function deleteTodo(id) {
        todos = todos.filter(function (todo) {
            return todo.id !== id;
        });
        save();
        render();
    }

    // Clear completed to-dos
    function clearCompleted() {
        todos = todos.filter(function (todo) {
            return !todo.completed;
        });
        save();
        render();
    }

    // Set active filter
    function setFilter(filter) {
        currentFilter = filter;
        filterBtns.forEach(function (btn) {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        render();
    }

    // Get filtered to-dos
    function getFilteredTodos() {
        switch (currentFilter) {
            case 'active':
                return todos.filter(function (t) { return !t.completed; });
            case 'completed':
                return todos.filter(function (t) { return t.completed; });
            default:
                return todos;
        }
    }

    // Render the to-do list
    function render() {
        const filtered = getFilteredTodos();

        if (filtered.length === 0) {
            todoList.innerHTML = '<li class="empty-state">No tasks here. Add one above!</li>';
        } else {
            todoList.innerHTML = filtered.map(function (todo) {
                return (
                    '<li class="todo-item' + (todo.completed ? ' completed' : '') + '" data-id="' + todo.id + '">' +
                        '<div class="todo-checkbox" data-action="toggle"></div>' +
                        '<span class="todo-text">' + escapeHTML(todo.text) + '</span>' +
                        '<button class="delete-btn" data-action="delete" aria-label="Delete task">&times;</button>' +
                    '</li>'
                );
            }).join('');
        }

        // Attach event listeners to dynamic elements
        todoList.querySelectorAll('[data-action="toggle"]').forEach(function (el) {
            el.addEventListener('click', function () {
                var id = Number(el.closest('.todo-item').dataset.id);
                toggleTodo(id);
            });
        });

        todoList.querySelectorAll('[data-action="delete"]').forEach(function (el) {
            el.addEventListener('click', function () {
                var id = Number(el.closest('.todo-item').dataset.id);
                deleteTodo(id);
            });
        });

        // Update task count
        var remaining = todos.filter(function (t) { return !t.completed; }).length;
        taskCount.textContent = remaining + (remaining === 1 ? ' task' : ' tasks') + ' remaining';
    }

    // Persist to localStorage
    function save() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    // Escape HTML to prevent XSS
    function escapeHTML(str) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    // Start the app
    init();
})();
