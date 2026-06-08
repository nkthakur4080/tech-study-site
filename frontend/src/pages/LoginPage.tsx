import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../lib/api";

function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    try {
      const response = await api.post("/auth/login/", formData);
      localStorage.setItem("access", response.data.access);
      localStorage.setItem("refresh", response.data.refresh);
      navigate("/dashboard");
    } catch {
      setError("Invalid username or password.");
    }
  };

  return (
    <AppLayout>
      <section className="page auth-wrap">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h1 className="page-title">Pick up your prep where you left off.</h1>
          <p className="lead">
            Log in to access saved questions, attempt history, premium content, and your
            practice dashboard.
          </p>
        </div>

        <div className="card auth-panel">
          <h2>Login</h2>
          <p className="small-muted">Use your TechStudy username and password.</p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field">
              Username
              <input
                name="username"
                placeholder="e.g. frontend_dev"
                value={formData.username}
                onChange={handleChange}
              />
            </label>

            <label className="field">
              Password
              <input
                name="password"
                type="password"
                placeholder="Your password"
                value={formData.password}
                onChange={handleChange}
              />
            </label>

            {error && <p className="error-text">{error}</p>}

            <button className="btn btn-primary" type="submit">
              Login to Dashboard
            </button>
          </form>

          <p className="small-muted" style={{ marginTop: "18px" }}>
            No account? <Link to="/signup">Create one for free</Link>
          </p>
        </div>
      </section>
    </AppLayout>
  );
}

export default LoginPage;
