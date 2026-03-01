import { Link, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleSubmit = async (form) => {
    await register(form);
    navigate("/tasks");
  };

  return (
    <main className="auth-page">
      <AuthForm
        title="Create Account"
        subtitle="Set up your account to manage tasks with AI support."
        submitLabel="Register"
        onSubmit={handleSubmit}
        fields={[
          { name: "name", label: "Name", type: "text", required: true },
          { name: "email", label: "Email", type: "email", required: true },
          { name: "password", label: "Password", type: "password", required: true, minLength: 6 }
        ]}
        footer={
          <p className="muted">
            Already registered? <Link to="/login">Login</Link>
          </p>
        }
      />
    </main>
  );
}
