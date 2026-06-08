import { Link, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

type AppLayoutProps = {
  children: ReactNode;
};

function AppLayout({ children }: AppLayoutProps) {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("access"));

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-nav">
          <Link to="/" className="brand">
            <span className="brand-mark">TS</span>
            TechStudy
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            <Link to="/">Home</Link>
            <Link to="/questions">Questions</Link>
            <Link to="/pricing">Pricing</Link>
            {isLoggedIn ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <button className="btn btn-ghost" type="button" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/signup" className="btn btn-dark">
                  Start Free
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="main-content">{children}</main>

      <footer className="site-footer">
        <div className="footer-inner">
          <p>TechStudy helps frontend developers practice with focus.</p>
          <div className="nav-links">
            <Link to="/questions">Questions</Link>
            <Link to="/pricing">Pricing</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default AppLayout;
