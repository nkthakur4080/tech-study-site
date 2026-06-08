import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { fetchProgress, fetchSavedQuestions } from "../features/questions/questionsApi";
import api from "../lib/api";
import type { ProgressData, SavedQuestion } from "../types/question";

type User = {
  id: number;
  username: string;
  email: string;
};

function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [savedQuestions, setSavedQuestions] = useState<SavedQuestion[]>([]);

  useEffect(() => {
    api
      .get("/auth/me/")
      .then(async (response) => {
        setUser(response.data);

        const [progressData, savedData] = await Promise.all([
          fetchProgress(),
          fetchSavedQuestions(),
        ]);

        setProgress(progressData);
        setSavedQuestions(savedData);
      })
      .catch(() => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/login");
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  return (
    <AppLayout>
      <section className="page">
        <div className="dashboard-hero">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h1 className="page-title">Your practice cockpit.</h1>
            {user && (
              <p className="lead">
                Welcome back, {user.username}. Keep momentum with saved questions and
                recent submissions.
              </p>
            )}
          </div>

          <div className="actions">
            <Link className="btn btn-primary" to="/questions">
              Practice Questions
            </Link>
          </div>
        </div>

        {!user && <p className="small-muted">Loading dashboard...</p>}

        {user && progress && (
          <div className="grid-3">
            <div className="card stat-card">
              <p className="small-muted">Total Attempts</p>
              <p className="stat-value">{progress.total_attempts}</p>
            </div>
            <div className="card stat-card">
              <p className="small-muted">Completed Questions</p>
              <p className="stat-value">{progress.completed_questions}</p>
            </div>
            <div className="card stat-card">
              <p className="small-muted">Saved Questions</p>
              <p className="stat-value">{progress.saved_questions}</p>
            </div>
          </div>
        )}

        <div className="grid-2 content-section">
          <section className="card card-pad">
            <h2>Saved Questions</h2>
            <div className="list-stack" style={{ marginTop: "16px" }}>
              {savedQuestions.length === 0 ? (
                <p className="small-muted">No saved questions yet.</p>
              ) : (
                savedQuestions.map((item) => (
                  <Link
                    className="result-card"
                    key={item.id}
                    to={`/questions/${item.question.slug}`}
                  >
                    <strong>{item.question.title}</strong>
                    <div className="meta-row" style={{ marginTop: "8px" }}>
                      <span className="pill">{item.question.difficulty}</span>
                      <span className="pill">{item.question.question_type}</span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>

          <section className="card card-pad">
            <h2>Recent Attempts</h2>
            <div className="list-stack" style={{ marginTop: "16px" }}>
              {progress && progress.recent_attempts.length > 0 ? (
                progress.recent_attempts.map((attempt) => (
                  <div className="result-card" key={attempt.id}>
                    <strong>{attempt.question_title}</strong>
                    <div className="meta-row" style={{ marginTop: "8px" }}>
                      <span className={`pill ${attempt.status === "passed" ? "pill-pass" : "pill-fail"}`}>
                        {attempt.status}
                      </span>
                      <span className="pill">
                        {attempt.score} / {attempt.total_tests}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="small-muted">No attempts yet.</p>
              )}
            </div>
          </section>
        </div>
      </section>
    </AppLayout>
  );
}

export default DashboardPage;
