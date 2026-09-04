# To Do

A small to-do list app built with plain HTML, CSS, and JavaScript. No dependencies, no build step, no server.

## Running it

Open `index.html` in a browser.

That's it. If you'd rather serve it over HTTP (handy for testing in a device emulator), any static server works:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/todo-app/
```

## Features

- Add, rename, complete, and delete tasks
- Filter by **All** / **Active** / **Completed**
- Remaining-task count and a **Clear completed** shortcut
- Tasks persist in `localStorage`, so they survive a reload
- Light and dark themes, following your OS setting
- Keyboard friendly: `Enter` adds or saves, `Escape` cancels an edit

To edit a task, click its text (or the **Edit** button). Saving an edit with the text
removed deletes the task.

## How it works

| File | Role |
| --- | --- |
| `index.html` | Markup and the empty containers the app renders into |
| `styles.css` | All styling; theming via CSS custom properties |
| `app.js` | State, persistence, and rendering |

`app.js` keeps the whole app in three variables — `tasks`, `filter`, and `editingId` — and
re-renders the list from scratch after every change. That's plenty fast for a personal
task list and it removes any chance of the DOM drifting out of sync with the data.

Two details worth knowing if you extend it:

- **Task titles are inserted with `textContent`, never `innerHTML`.** A task named
  `<img onerror=alert(1)>` renders as literal text rather than executing. Keep it that way.
- **Row interactions use one delegated listener on the `<ul>`,** keyed off
  `data-action` attributes, so re-rendering never orphans event handlers.

Tasks are stored under the `todo-app.tasks.v1` key. Reads are validated and fall back to an
empty list, so corrupt or hand-edited storage can't break startup. If `localStorage` is
unavailable (private browsing, storage disabled), the app still runs — it just won't persist.

## Browser support

Any current version of Chrome, Firefox, Safari, or Edge. Requires `Element.closest`
and `localStorage`; uses `crypto.randomUUID` when available, with a fallback for older browsers.
