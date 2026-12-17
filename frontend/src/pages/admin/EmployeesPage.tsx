import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { DataTable } from "../../components/DataTable.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { apiRequest } from "../../lib/api.ts";
import type { User } from "../../types.ts";

export function EmployeesPage() {
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<User[]>("/employees")
      .then(setEmployees)
      .catch((requestError) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load employees.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">HRD administration</p>
          <h1>Employee directory</h1>
          <p className="muted">
            Manage workforce access and employee master data.
          </p>
        </div>
        <NavLink className="primary-button compact" to="/employees/new">
          Add employee <span>＋</span>
        </NavLink>
      </div>
      {loading && <div className="state-screen">Loading employees…</div>}
      {!loading && error && (
        <div className="state-card error-state">
          <strong>We couldn’t load this.</strong>
          <span>{error}</span>
        </div>
      )}
      {!loading && !error && !employees.length && (
        <div className="state-card">
          <strong>No employees found</strong>
          <span>Employee records will appear here.</span>
        </div>
      )}
      {!loading && !error && employees.length > 0 && (
        <DataTable
          rows={employees}
          columns={[
            {
              header: "Employee",
              render: (employee) => (
                <>
                  <strong>{employee.fullName}</strong>
                  <small>
                    {employee.employeeNumber}
                    <br />
                    {employee.email}
                  </small>
                </>
              ),
            },
            {
              header: "Department",
              render: (employee) => employee.department || "—",
            },
            {
              header: "Role",
              render: (employee) =>
                employee.role === "HRD_ADMIN" ? "HRD Admin" : "Employee",
            },
            {
              header: "Status",
              render: (employee) => (
                <StatusBadge status={employee.status ?? "ACTIVE"} />
              ),
            },
            {
              header: "Action",
              render: (employee) => (
                <NavLink
                  className="table-action"
                  to={`/employees/${employee.id}/edit`}
                >
                  Edit
                </NavLink>
              ),
            },
          ]}
        />
      )}
    </section>
  );
}
