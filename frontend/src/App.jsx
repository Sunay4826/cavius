import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import AISuggestionsPage from "./pages/AISuggestionsPage";

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { token } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/tasks" replace /> : <LoginPage />} />
      <Route path="/register" element={token ? <Navigate to="/tasks" replace /> : <RegisterPage />} />
      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-suggestions"
        element={
          <ProtectedRoute>
            <AISuggestionsPage />
          </ProtectedRoute>
        }
      />
      <Route path="/dashboard" element={<Navigate to="/tasks" replace />} />
      <Route path="*" element={<Navigate to={token ? "/tasks" : "/login"} replace />} />
    </Routes>
  );
}
