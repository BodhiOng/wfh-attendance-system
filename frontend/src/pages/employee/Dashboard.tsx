import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/useAuth.ts";

export function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <section className="page-content">
      <p className="eyebrow">Workforce operations</p>
      <h1>Good morning, {user.fullName.split(" ")[0]}.</h1>
      <p className="muted">Here’s your Workforce Hub overview for today.</p>
      <div className="dashboard-grid">
        <article className="dashboard-card primary-card">
          <span className="card-icon">✓</span>
          <p className="card-label">Today’s attendance</p>
          <h2>Ready when you are</h2>
          <p>Submit your proof of work and keep your record up to date.</p>
          <NavLink className="primary-button compact" to="/attendance">
            Record attendance <span>→</span>
          </NavLink>
        </article>
        <article className="dashboard-card">
          <p className="card-label">Your profile</p>
          <h2>{user.employeeNumber}</h2>
          <dl>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{user.department || "—"}</dd>
            </div>
            <div>
              <dt>Access</dt>
              <dd>Employee</dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}
