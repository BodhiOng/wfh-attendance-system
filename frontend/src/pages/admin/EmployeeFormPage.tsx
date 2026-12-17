import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert.tsx";
import { apiRequest } from "../../lib/api.ts";
import type { Role, User } from "../../types.ts";

type EmployeeForm = {
  employeeNumber: string;
  fullName: string;
  email: string;
  department: string;
  password: string;
  role: Role;
  status: "ACTIVE" | "INACTIVE";
};

const initialForm: EmployeeForm = {
  employeeNumber: "",
  fullName: "",
  email: "",
  department: "",
  password: "",
  role: "EMPLOYEE",
  status: "ACTIVE",
};

export function EmployeeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState<EmployeeForm>(initialForm);
  const [loading, setLoading] = useState(editing);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiRequest<User>(`/employees/${id}`)
      .then((employee) =>
        setForm({
          employeeNumber: employee.employeeNumber,
          fullName: employee.fullName,
          email: employee.email,
          department: employee.department ?? "",
          password: "",
          role: employee.role,
          status: employee.status ?? "ACTIVE",
        }),
      )
      .catch((requestError) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load employee.",
        ),
      )
      .finally(() => setLoading(false));
  }, [id]);

  function update<K extends keyof EmployeeForm>(
    field: K,
    value: EmployeeForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (
      !form.employeeNumber.trim() ||
      !form.fullName.trim() ||
      !form.email.trim() ||
      (!editing && form.password.length < 8)
    ) {
      setError(
        editing
          ? "Employee number, name, and email are required."
          : "Employee number, name, email, and a password of at least 8 characters are required.",
      );
      return;
    }
    setSubmitting(true);
    const payload = {
      employeeNumber: form.employeeNumber.trim(),
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      department: form.department.trim() || null,
      role: form.role,
      status: form.status,
      ...(form.password ? { password: form.password } : {}),
    };
    try {
      await apiRequest<User>(editing ? `/employees/${id}` : "/employees", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      navigate("/employees");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to save employee.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="state-screen">Loading employee…</div>;

  return (
    <section className="page-content narrow">
      <p className="eyebrow">HRD administration</p>
      <h1>{editing ? "Update employee" : "Add employee"}</h1>
      <p className="muted">
        {editing
          ? "Update employee details and access settings."
          : "Create a new employee account."}
      </p>
      <form className="form-card admin-form" onSubmit={submit}>
        <div className="form-grid">
          <label>
            Employee number
            <input
              value={form.employeeNumber}
              onChange={(event) => update("employeeNumber", event.target.value)}
              required
            />
          </label>
          <label>
            Full name
            <input
              value={form.fullName}
              onChange={(event) => update("fullName", event.target.value)}
              required
            />
          </label>
          <label>
            Work email
            <input
              type="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              required
            />
          </label>
          <label>
            Department
            <input
              value={form.department}
              onChange={(event) => update("department", event.target.value)}
            />
          </label>
          <label>
            Password
            {editing && (
              <small>Leave blank to keep the current password.</small>
            )}
            <input
              type="password"
              minLength={editing ? 0 : 8}
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              required={!editing}
            />
          </label>
          <label>
            Role
            <select
              value={form.role}
              onChange={(event) => update("role", event.target.value as Role)}
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="HRD_ADMIN">HRD Admin</option>
            </select>
          </label>
          <label>
            Status
            <select
              value={form.status}
              onChange={(event) =>
                update("status", event.target.value as EmployeeForm["status"])
              }
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </label>
        </div>
        {error && <Alert>{error}</Alert>}
        <div className="form-actions">
          <NavLink className="secondary-button" to="/employees">
            Cancel
          </NavLink>
          <button className="primary-button" disabled={submitting}>
            {submitting
              ? "Saving…"
              : editing
                ? "Save changes"
                : "Create employee"}{" "}
            <span>→</span>
          </button>
        </div>
      </form>
    </section>
  );
}
