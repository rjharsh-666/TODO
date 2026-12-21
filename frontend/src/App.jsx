import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, Circle, ListTodo, Plus, Trash2 } from "lucide-react";

const filters = ["All", "Active", "Completed"];

async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Something went wrong. Please try again.");
  }
  return response.json();
}

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    request("/api/todos/")
      .then(setTodos)
      .catch((cause) => setError(cause.message))
      .finally(() => setLoading(false));
  }, []);

  const visibleTodos = useMemo(
    () =>
      todos.filter((todo) => {
        if (filter === "Active") return !todo.completed;
        if (filter === "Completed") return todo.completed;
        return true;
      }),
    [todos, filter],
  );
  const remaining = todos.filter((todo) => !todo.completed).length;
  const progress = todos.length ? Math.round(((todos.length - remaining) / todos.length) * 100) : 0;

  async function addTodo(event) {
    event.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      const todo = await request("/api/todos/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      setTodos((current) => [todo, ...current]);
      setTitle("");
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTodo(todo) {
    setError("");
    try {
      const updated = await request(`/api/todos/${todo.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      setTodos((current) => current.map((item) => (item.id === todo.id ? updated : item)));
    } catch (cause) {
      setError(cause.message);
    }
  }

  async function deleteTodo(todo) {
    setError("");
    try {
      await request(`/api/todos/${todo.id}/`, { method: "DELETE" });
      setTodos((current) => current.filter((item) => item.id !== todo.id));
    } catch (cause) {
      setError(cause.message);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Daylist home">
          <span className="brand-mark"><Check size={17} strokeWidth={3} /></span>
          <span>daylist<span className="brand-period">.</span></span>
        </a>
        <span className="topbar-note"><span className="status-dot" /> Your space to focus</span>
      </header>

      <section className="todo-app" aria-labelledby="page-title">
        <div className="eyebrow"><span className="eyebrow-line" /> A FRESH START, EVERY DAY</div>
        <h1 id="page-title">Make room for<br /><span>what matters.</span></h1>
        <p className="intro">Small steps add up. What would you like to get done?</p>

        <div className="progress-card">
          <div className="progress-copy">
            <div className="progress-title">{remaining === 0 && todos.length ? "All caught up!" : "Your daily progress"}</div>
            <div className="progress-subtitle">
              {todos.length ? `${remaining} ${remaining === 1 ? "task" : "tasks"} left to go` : "Add a task to get started"}
            </div>
          </div>
          <div className="progress-right">
            <span className="progress-percent">{progress}<small>%</small></span>
            <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
          </div>
        </div>

        <form className="add-form" onSubmit={addTodo}>
          <label className="sr-only" htmlFor="new-todo">Add a task</label>
          <Plus className="input-plus" size={19} />
          <input
            id="new-todo"
            type="text"
            maxLength={200}
            placeholder="Add a task to your list..."
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <button type="submit" disabled={!title.trim() || saving} aria-label="Add task">
            <span>Add task</span><ArrowUpRight size={16} />
          </button>
        </form>

        <div className="list-heading">
          <h2><ListTodo size={17} /> Your tasks <span className="task-count">{todos.length}</span></h2>
          <div className="filters" role="group" aria-label="Filter tasks">
            {filters.map((option) => (
              <button
                className={filter === option ? "filter-button active" : "filter-button"}
                key={option}
                onClick={() => setFilter(option)}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="error-message" role="alert">{error}</div>}
        <div className="task-list">
          {loading ? (
            <div className="empty-state"><span className="loader" /> Loading your list...</div>
          ) : visibleTodos.length ? (
            visibleTodos.map((todo) => (
              <article className={`task-row${todo.completed ? " is-complete" : ""}`} key={todo.id}>
                <button
                  type="button"
                  className="complete-button"
                  aria-label={todo.completed ? `Mark ${todo.title} active` : `Complete ${todo.title}`}
                  onClick={() => toggleTodo(todo)}
                >
                  {todo.completed ? <Check size={14} strokeWidth={3} /> : <Circle size={19} strokeWidth={1.6} />}
                </button>
                <span className="task-title">{todo.title}</span>
                <button
                  type="button"
                  className="delete-button"
                  aria-label={`Delete ${todo.title}`}
                  onClick={() => deleteTodo(todo)}
                >
                  <Trash2 size={16} />
                </button>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <span className="empty-icon"><Check size={21} /></span>
              <strong>{filter === "All" ? "A clear page." : `No ${filter.toLowerCase()} tasks.`}</strong>
              <span>{filter === "All" ? "Add your first task above and take it one step at a time." : "Try another filter or add a new task."}</span>
            </div>
          )}
        </div>

        <footer className="app-footer">
          <span>One thing at a time.</span>
          <span>MADE FOR YOUR EVERYDAY <span className="footer-spark">✳</span></span>
        </footer>
      </section>
    </main>
  );
}
