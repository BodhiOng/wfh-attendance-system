import {
  BrowserRouter,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import type { ReactNode } from "react";
import "./App.css";
import "./admin.css";
import { useAuth } from "./auth/useAuth.ts";
import { Brand } from "./components/Brand.tsx";
import { ProtectedRoute } from "./components/ProtectedRoute.tsx";
import { RoleGuard } from "./components/RoleGuard.tsx";
import { Dashboard as AdminDashboard } from "./pages/admin/Dashboard.tsx";
import { EmployeeFormPage } from "./pages/admin/EmployeeFormPage.tsx";
import { EmployeesPage } from "./pages/admin/EmployeesPage.tsx";
import { MonitoringPage } from "./pages/admin/MonitoringPage.tsx";
import { AttendancePage } from "./pages/employee/AttendancePage.tsx";
import { Dashboard as EmployeeDashboard } from "./pages/employee/Dashboard.tsx";
import { HistoryPage } from "./pages/employee/HistoryPage.tsx";
import { Login } from "./pages/employee/Login.tsx";
import type { Role } from "./types.ts";

function AuthRoute({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: Role[];
}) {
  const auth = useAuth();

  return (
    <ProtectedRoute user={auth.user} loading={auth.loading}>
      {auth.user && roles ? (
        <RoleGuard user={auth.user} roles={roles}>
          {children}
        </RoleGuard>
      ) : (
        children
      )}
    </ProtectedRoute>
  );
}

function DashboardRouter() {
  const { user } = useAuth();
  return user?.role === "HRD_ADMIN" ? (
    <AdminDashboard />
  ) : (
    <EmployeeDashboard />
  );
}

function Shell() {
  const { user, logout } = useAuth();
  const admin = user?.role === "HRD_ADMIN";

  return (
    <div className="app-shell">
      <header className="topbar">
        <Brand compact />
        <nav className="nav-links">
          <NavLink to="/dashboard">Overview</NavLink>
          {admin ? (
            <>
              <NavLink to="/employees">Employees</NavLink>
              <NavLink to="/monitoring">Monitoring</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/attendance">Record attendance</NavLink>
              <NavLink to="/history">My history</NavLink>
            </>
          )}
        </nav>
        <div className="topbar-user">
          <div className="avatar">{user?.fullName.charAt(0)}</div>
          <div className="user-copy">
            <strong>{user?.fullName}</strong>
            <small>{admin ? "HRD Administrator" : "Employee"}</small>
          </div>
          <button className="text-button" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

function Forbidden() {
  return (
    <section className="page-content">
      <div className="state-card">
        <div className="empty-icon">!</div>
        <strong>Access restricted</strong>
        <span>You do not have permission to view this page.</span>
        <NavLink className="secondary-button" to="/dashboard">
          Back to overview
        </NavLink>
      </div>
    </section>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/forbidden"
          element={
            <AuthRoute>
              <Forbidden />
            </AuthRoute>
          }
        />
        <Route
          element={
            <AuthRoute>
              <Shell />
            </AuthRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardRouter />} />
          <Route
            path="attendance"
            element={
              <AuthRoute roles={["EMPLOYEE"]}>
                <AttendancePage />
              </AuthRoute>
            }
          />
          <Route
            path="history"
            element={
              <AuthRoute roles={["EMPLOYEE"]}>
                <HistoryPage />
              </AuthRoute>
            }
          />
          <Route
            path="employees/new"
            element={
              <AuthRoute roles={["HRD_ADMIN"]}>
                <EmployeeFormPage />
              </AuthRoute>
            }
          />
          <Route
            path="employees/:id/edit"
            element={
              <AuthRoute roles={["HRD_ADMIN"]}>
                <EmployeeFormPage />
              </AuthRoute>
            }
          />
          <Route
            path="employees"
            element={
              <AuthRoute roles={["HRD_ADMIN"]}>
                <EmployeesPage />
              </AuthRoute>
            }
          />
          <Route
            path="monitoring"
            element={
              <AuthRoute roles={["HRD_ADMIN"]}>
                <MonitoringPage />
              </AuthRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
