import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { fetchQuestions } from "../features/questions/questionsApi";
import type { QuestionListItem } from "../types/question";

function QuestionsPage() {
  const [questions, setQuestions] = useState<QuestionListItem[]>([]);
  const [difficulty, setDifficulty] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    fetchQuestions({
      difficulty: difficulty || undefined,
      search: search || undefined,
    })
      .then((data) => setQuestions(data))
      .catch(() => setError("Failed to load questions."))
      .finally(() => setLoading(false));
  }, [difficulty, search]);

  return (
    <AppLayout>
      <section className="page">
        <div className="list-hero">
          <div>
            <p className="eyebrow">Question Library</p>
            <h1 className="page-title">Find your next rep.</h1>
            <p className="lead">
              Search JavaScript and frontend questions, filter by difficulty, then open
              a challenge to run and submit your solution.
            </p>
          </div>
          <Link className="btn btn-secondary" to="/dashboard">
            View Dashboard
          </Link>
        </div>

        <div className="card card-pad">
          <div className="filter-row">
            <input
              type="text"
              placeholder="Search questions"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          {loading && <p className="small-muted">Loading questions...</p>}
          {error && <p className="error-text">{error}</p>}
          {!loading && !error && questions.length === 0 && (
            <p className="small-muted">No questions found.</p>
          )}

          {!loading && !error && questions.length > 0 && (
            <div className="list-stack">
              {questions.map((question) => (
                <Link className="card question-card" key={question.id} to={`/questions/${question.slug}`}>
                  <div className="meta-row">
                    <span className="pill">{question.difficulty}</span>
                    <span className="pill">{question.question_type}</span>
                    {question.is_premium && <span className="pill pill-premium">Premium</span>}
                  </div>

                  <h2>{question.title}</h2>

                  <div className="tag-row">
                    {question.tags.map((tag) => (
                      <span className="pill" key={tag.id}>{tag.name}</span>
                    ))}
                    {question.companies.map((company) => (
                      <span className="pill" key={company.id}>{company.name}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </AppLayout>
  );
}

export default QuestionsPage;
