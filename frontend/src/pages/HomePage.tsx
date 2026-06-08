import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";

function HomePage() {
  return (
    <AppLayout>
      <section className="page hero">
        <div>
          <p className="eyebrow">Frontend Interview Practice</p>
          <h1>Practice frontend interviews with real coding questions.</h1>
          <p className="lead">
            Build confidence with JavaScript, React, UI challenges, hints, solutions,
            test cases, and progress tracking.
          </p>

          <div className="actions">
            <Link to="/signup" className="btn btn-primary">
              Create Free Account
            </Link>
            <Link to="/pricing" className="btn btn-secondary">
              View Pricing
            </Link>
          </div>
        </div>

        <div className="card card-pad">
          <p className="eyebrow">What you get</p>
          <div className="list-stack" style={{ marginTop: "18px" }}>
            {[
              "Run JavaScript answers in the browser",
              "Save questions and track submissions",
              "Unlock premium practice with Subscriptions",
            ].map((item) => (
              <div className="result-card" key={item}>
                <strong>{item}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page" style={{ paddingTop: 0 }}>
        <div className="grid-3">
          {[
            ["Code Challenges", "Practice JavaScript questions with editor, run results, and submissions."],
            ["Progress Tracking", "Save questions, track attempts, and see your learning dashboard."],
            ["Premium Prep", "Unlock advanced questions and solutions for serious interview prep."],
          ].map(([title, body]) => (
            <div className="card feature-card" key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
    </AppLayout>
  );
}

export default HomePage;
