import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../lib/api";

function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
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
      await api.post("/auth/signup/", formData);
      navigate("/login");
    } catch {
      setError("Signup failed. Try another username or email.");
    }
  };

  return (
    <AppLayout>
      <section className="page auth-wrap">
        <div>
          <p className="eyebrow">Start free</p>
          <h1 className="page-title">Create your interview practice workspace.</h1>
          <p className="lead">
            Save questions, run JavaScript solutions, submit attempts, and track your
            frontend interview progress in one place.
          </p>
        </div>

        <div className="card auth-panel">
          <h2>Create account</h2>
          <p className="small-muted">You can upgrade later if you need premium questions.</p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field">
              Username
              <input
                name="username"
                placeholder="Choose a username"
                value={formData.username}
                onChange={handleChange}
              />
            </label>

            <label className="field">
              Email
              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </label>

            <label className="field">
              Password
              <input
                name="password"
                type="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
              />
            </label>

            {error && <p className="error-text">{error}</p>}

            <button className="btn btn-primary" type="submit">
              Create Free Account
            </button>
          </form>

          <p className="small-muted" style={{ marginTop: "18px" }}>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </section>
    </AppLayout>
  );
}

export default SignupPage;
