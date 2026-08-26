// TaskFlow - To-Do List Application
(function () {
    'use strict';

    // DOM Elements
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterButtons = document.querySelectorAll('.filter-btn');

    // State
    let todos = JSON.parse(localStorage.getItem('taskflow-todos')) || [];
    let currentFilter = 'all';

    // Save to localStorage
    function saveTodos() {
        localStorage.setItem('taskflow-todos', JSON.stringify(todos));
    }

    // Generate unique ID
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Add a new todo
    function addTodo(text) {
        const todo = {
            id: generateId(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };
        todos.unshift(todo);
        saveTodos();
        render();
    }

    // Toggle todo completion
    function toggleTodo(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            render();
        }
    }

    // Delete a todo
    function deleteTodo(id) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        render();
    }

    // Clear all completed todos
    function clearCompleted() {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        render();
    }

    // Get filtered todos
    function getFilteredTodos() {
        switch (currentFilter) {
            case 'active':
                return todos.filter(t => !t.completed);
            case 'completed':
                return todos.filter(t => t.completed);
            default:
                return todos;
        }
    }

    // Update task count display
    function updateTaskCount() {
        const remaining = todos.filter(t => !t.completed).length;
        const word = remaining === 1 ? 'task' : 'tasks';
        taskCount.textContent = `${remaining} ${word} remaining`;
    }

    // Render the todo list
    function render() {
        const filtered = getFilteredTodos();
        todoList.innerHTML = '';

        if (filtered.length === 0) {
            const emptyState = document.createElement('li');
            emptyState.className = 'empty-state';
            if (currentFilter === 'all' && todos.length === 0) {
                emptyState.textContent = '✨ No tasks yet. Add one above!';
            } else if (currentFilter === 'active') {
                emptyState.textContent = '🎉 All tasks completed!';
            } else if (currentFilter === 'completed') {
                emptyState.textContent = '📝 No completed tasks yet.';
            } else {
                emptyState.textContent = '✨ No tasks yet. Add one above!';
            }
            todoList.appendChild(emptyState);
        } else {
            filtered.forEach(todo => {
                const li = document.createElement('li');
                li.className = `todo-item${todo.completed ? ' completed' : ''}`;
                li.innerHTML = `
                    <div class="todo-checkbox" data-id="${todo.id}" role="checkbox" aria-checked="${todo.completed}" tabindex="0"></div>
                    <span class="todo-text">${escapeHtml(todo.text)}</span>
                    <button class="delete-btn" data-id="${todo.id}" aria-label="Delete task" title="Delete">✕</button>
                `;
                todoList.appendChild(li);
            });
        }

        updateTaskCount();
    }

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Event: Form submit
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        const text = input.value.trim();
        if (text) {
            addTodo(text);
            input.value = '';
            input.focus();
        }
    });

    // Event: Click on todo list (delegation)
    todoList.addEventListener('click', function (e) {
        const target = e.target;

        if (target.classList.contains('todo-checkbox')) {
            toggleTodo(target.dataset.id);
        }

        if (target.classList.contains('delete-btn')) {
            deleteTodo(target.dataset.id);
        }
    });

    // Event: Keyboard support for checkboxes
    todoList.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            if (e.target.classList.contains('todo-checkbox')) {
                e.preventDefault();
                toggleTodo(e.target.dataset.id);
            }
        }
    });

    // Event: Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            render();
        });
    });

    // Event: Clear completed
    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Initial render
    render();
})();
