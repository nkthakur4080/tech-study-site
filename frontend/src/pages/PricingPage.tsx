import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { createCheckoutSession } from "../features/questions/questionsApi";

function PricingPage() {
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);

    try {
      const response = await createCheckoutSession();
      window.location.href = response.checkout_url;
    } catch {
      alert("Please log in before upgrading.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <section className="page">
        <p className="eyebrow">Simple Pricing</p>
        <h1 className="page-title">Choose your prep plan.</h1>
        <p className="lead">
          Start free, then upgrade when you want access to premium interview
          questions and advanced solutions.
        </p>

        <div className="grid-2 content-section">
          <div className="card card-pad">
            <h2>Free</h2>
            <p className="stat-value">$0</p>
            <p className="small-muted">Good for exploring the platform.</p>
            <ul className="content-section">
              <li>Free questions</li>
              <li>Code editor</li>
              <li>Run code</li>
              <li>Progress dashboard</li>
            </ul>
            <div className="actions">
              <Link to="/signup" className="btn btn-secondary">
                Create Free Account
              </Link>
            </div>
          </div>

          <div className="card card-pad pricing-card-dark">
            <h2>Pro</h2>
            <p className="stat-value">$19/month</p>
            <p className="small-muted">For serious interview preparation.</p>
            <ul className="content-section">
              <li>Everything in Free</li>
              <li>Premium questions</li>
              <li>Advanced solutions</li>
              <li>Company-style prep</li>
            </ul>
            <div className="actions">
              <button className="btn btn-primary" onClick={handleUpgrade} disabled={loading}>
                {loading ? "Redirecting..." : "Upgrade Now"}
              </button>
            </div>
          </div>
        </div>

        <section className="content-section">
          <h2>FAQ</h2>
          <div className="list-stack" style={{ marginTop: "16px" }}>
            {[
              ["Can I start for free?", "Yes. You can create an account and practice free questions first."],
              ["Do I need to install anything?", "No. The MVP coding editor runs directly in the browser."],
              ["Can I cancel later?", "Yes. Stripe manages the subscription checkout and billing flow."],
            ].map(([question, answer]) => (
              <div className="card card-pad" key={question}>
                <h3>{question}</h3>
                <p className="small-muted">{answer}</p>
              </div>
            ))}
          </div>
        </section>
      </section>
    </AppLayout>
  );
}

export default PricingPage;
