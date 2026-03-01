import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const totalTasks = tasks.length;
  const inProgressTasks = tasks.filter((task) => task.status === "in_progress").length;
  const doneTasks = tasks.filter((task) => task.status === "done").length;

  const fetchTasks = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/tasks");
      setTasks(data.tasks);
    } catch (err) {
      if (!err.response) {
        setError(`Cannot reach API at ${api.defaults.baseURL}. Start backend server and try again.`);
      } else {
        setError(err.response.data?.message || "Unable to fetch tasks");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const createTask = async (payload) => {
    const { data } = await api.post("/tasks", payload);
    setTasks((prev) => [data.task, ...prev]);
  };

  const updateTask = async (id, payload) => {
    const { data } = await api.put(`/tasks/${id}`, payload);
    setTasks((prev) => prev.map((task) => (task._id === id ? data.task : task)));
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((task) => task._id !== id));
  };

  return (
    <main className="dashboard-page">
      <header className="topbar panel">
        <div className="topbar-info">
          <h1 className="topbar-title">Task Manager</h1>
          <p className="topbar-subtitle">Signed in as {user?.name}</p>
          <nav className="page-nav">
            <Link to="/tasks" className="active">Tasks</Link>
            <Link to="/ai-suggestions">AI Suggestions</Link>
          </nav>
          <div className="stat-row">
            <div className="stat-chip">
              <span>Total</span>
              <strong>{totalTasks}</strong>
            </div>
            <div className="stat-chip">
              <span>In Progress</span>
              <strong>{inProgressTasks}</strong>
            </div>
            <div className="stat-chip">
              <span>Done</span>
              <strong>{doneTasks}</strong>
            </div>
          </div>
        </div>
        <button onClick={logout}>Logout</button>
      </header>

      {loading ? <p>Loading tasks...</p> : null}
      {error ? <p className="error-text">{error}</p> : null}

      <div className="tasks-shell">
        <div className="tasks-shell-create">
          <TaskForm onCreate={createTask} />
        </div>
        <div className="tasks-shell-list">
          <TaskList tasks={tasks} onUpdate={updateTask} onDelete={deleteTask} />
        </div>
      </div>
    </main>
  );
}
