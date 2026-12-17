import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/useAuth.ts";

export function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <section className="page-content">
      <p className="eyebrow">Administration</p>
      <h1>Good morning, {user.fullName.split(" ")[0]}.</h1>
      <p className="muted">Here’s your Workforce Hub overview for today.</p>
      <div className="dashboard-grid">
        <article className="dashboard-card primary-card">
          <span className="card-icon">✓</span>
          <p className="card-label">Attendance overview</p>
          <h2>Monitor your team</h2>
          <p>Review the latest workforce attendance submissions.</p>
          <NavLink className="primary-button compact" to="/monitoring">
            View attendance <span>→</span>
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
              <dd>HRD Admin</dd>
            </div>
          </dl>
        </article>
        <article className="dashboard-card admin-card">
          <p className="card-label">HRD tools</p>
          <h2>Employee management</h2>
          <p>Add, update, and review employee master data.</p>
          <NavLink className="secondary-button" to="/employees">
            Manage employees <span>→</span>
          </NavLink>
        </article>
      </div>
    </section>
  );
}
