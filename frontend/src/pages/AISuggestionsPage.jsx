import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import AISuggestions from "../components/AISuggestions";

export default function AISuggestionsPage() {
  const { user, logout } = useAuth();

  const generateSuggestions = async (context) => {
    const { data } = await api.post("/ai/suggest-tasks", { context });
    return data;
  };

  return (
    <main className="dashboard-page">
      <header className="topbar panel">
        <div className="topbar-info">
          <h1 className="topbar-title">AI Suggestions</h1>
          <p className="topbar-subtitle">Signed in as {user?.name}</p>
          <nav className="page-nav">
            <Link to="/tasks">Tasks</Link>
            <Link to="/ai-suggestions" className="active">AI Suggestions</Link>
          </nav>
        </div>
        <button onClick={logout}>Logout</button>
      </header>

      <AISuggestions onGenerate={generateSuggestions} />
    </main>
  );
}
