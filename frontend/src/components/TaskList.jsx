import { useState } from "react";

const statusLabel = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done"
};

export default function TaskList({ tasks, onUpdate, onDelete }) {
  const [busyId, setBusyId] = useState(null);

  const handleStatusChange = async (taskId, status) => {
    setBusyId(taskId);
    try {
      await onUpdate(taskId, { status });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (taskId) => {
    setBusyId(taskId);
    try {
      await onDelete(taskId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="panel">
      <h2>My Tasks</h2>
      {!tasks.length ? <p className="muted">No tasks yet.</p> : null}

      <div className="task-list">
        {tasks.map((task) => (
          <article key={task._id} className="task-card">
            <header>
              <h3>{task.title}</h3>
              <span className={`pill ${task.status}`}>{statusLabel[task.status]}</span>
            </header>
            <p>{task.description || "No description"}</p>
            <small>
              Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
            </small>
            <div className="task-actions">
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(task._id, e.target.value)}
                disabled={busyId === task._id}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
              <button className="danger" onClick={() => handleDelete(task._id)} disabled={busyId === task._id}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
