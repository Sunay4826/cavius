import { Link, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (form) => {
    await login(form);
    navigate("/tasks");
  };

  return (
    <main className="auth-page">
      <AuthForm
        title="Welcome Back"
        subtitle="Continue building with your task and AI workspace."
        submitLabel="Login"
        onSubmit={handleSubmit}
        fields={[
          { name: "email", label: "Email", type: "email", required: true },
          { name: "password", label: "Password", type: "password", required: true }
        ]}
        footer={
          <p className="muted">
            No account? <Link to="/register">Create one</Link>
          </p>
        }
      />
    </main>
  );
}
