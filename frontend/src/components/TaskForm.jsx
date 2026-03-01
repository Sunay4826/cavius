import { useEffect, useState } from "react";

const defaultTask = {
  title: "",
  description: "",
  status: "todo",
  dueDate: ""
};

export default function TaskForm({ onCreate }) {
  const [task, setTask] = useState(defaultTask);
  const [previewTask, setPreviewTask] = useState(defaultTask);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setPreviewTask(task);
    }, 450);

    return () => clearTimeout(timer);
  }, [task]);

  const handleChange = (event) => {
    setTask((prev) => ({
      ...prev,
      [event.target.name]: event.target.value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await onCreate({
        ...task,
        dueDate: task.dueDate || null
      });
      setTask(defaultTask);
      setPreviewTask(defaultTask);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel">
      <h2>Create Task</h2>
      <p className="panel-subtitle">Capture clear scope and a due date so execution stays predictable.</p>
      <form onSubmit={handleSubmit} className="grid-form task-form-grid">
        <label className="input-group field-full">
          <span>Title</span>
          <input name="title" value={task.title} onChange={handleChange} required />
        </label>

        <label className="input-group field-full">
          <span>Description</span>
          <textarea name="description" value={task.description} onChange={handleChange} rows={2} />
        </label>

        <label className="input-group field-half">
          <span>Status</span>
          <select name="status" value={task.status} onChange={handleChange}>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </label>

        <label className="input-group field-half">
          <span>Due Date</span>
          <input type="date" name="dueDate" value={task.dueDate} onChange={handleChange} />
        </label>

        {error ? <p className="error-text field-full">{error}</p> : null}
        <button className="field-full" type="submit" disabled={loading}>{loading ? "Creating..." : "Add Task"}</button>
      </form>

      {previewTask.title.trim() ? (
        <div className="task-draft-preview">
          <small className="muted">Live preview (updates after short pause)</small>
          <article className="task-card draft">
            <header>
              <h3>{previewTask.title}</h3>
              <span className={`pill ${previewTask.status}`}>
                {previewTask.status === "todo" ? "To Do" : previewTask.status === "in_progress" ? "In Progress" : "Done"}
              </span>
            </header>
            <p>{previewTask.description || "No description yet"}</p>
            <small>Due: {previewTask.dueDate ? new Date(previewTask.dueDate).toLocaleDateString() : "Not set"}</small>
          </article>
        </div>
      ) : null}
    </section>
  );
}
