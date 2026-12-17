import { useEffect, useState } from "react";
import { Pagination } from "../../components/Pagination.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { apiRequest, API_URL } from "../../lib/api.ts";
import type { Attendance, PageResult } from "../../types.ts";

function PhotoPreview({
  attendance,
  onClose,
}: {
  attendance: Attendance;
  onClose: () => void;
}) {
  const url = attendance.photo_storage_key
    ? `${API_URL.replace(/\/api\/v1$/, "")}/uploads/${encodeURIComponent(attendance.photo_storage_key)}`
    : "";

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="photo-modal"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close photo preview"
        >
          ×
        </button>
        <p className="eyebrow">Attendance detail</p>
        <h2>{attendance.employee_name}</h2>
        <dl className="detail-list">
          <div>
            <dt>Date</dt>
            <dd>{attendance.attendance_date}</dd>
          </div>
          <div>
            <dt>Submitted</dt>
            <dd>{attendance.submitted_at}</dd>
          </div>
        </dl>
        {url ? (
          <img
            className="photo-preview"
            src={url}
            alt={`Attendance proof from ${attendance.employee_name}`}
          />
        ) : (
          <p>No photo available.</p>
        )}
      </section>
    </div>
  );
}

export function MonitoringPage() {
  const [result, setResult] = useState<PageResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [employee, setEmployee] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<Attendance | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    const query = new URLSearchParams({ page: String(page), limit: "10" });
    if (employee) query.set("employeeId", employee);
    if (from) query.set("fromDate", from);
    if (to) query.set("toDate", to);
    try {
      setResult(
        await apiRequest<PageResult>(`/attendance/monitoring?${query}`),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load attendance.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [page]);

  return (
    <section className="page-content">
      <p className="eyebrow">HRD monitoring</p>
      <h1>Attendance monitoring</h1>
      <p className="muted">
        View-only access to submitted workforce attendance.
      </p>
      <div className="filters">
        <input
          placeholder="Employee number"
          value={employee}
          onChange={(event) => setEmployee(event.target.value)}
        />
        <input
          type="date"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <input
          type="date"
          value={to}
          onChange={(event) => setTo(event.target.value)}
        />
        <button
          className="secondary-button"
          onClick={() => {
            setPage(1);
            void load();
          }}
        >
          Filter
        </button>
      </div>
      {loading && <div className="state-screen">Loading attendance…</div>}
      {!loading && error && (
        <div className="state-card error-state">
          <strong>We couldn’t load this.</strong>
          <span>{error}</span>
          <button className="secondary-button" onClick={() => void load()}>
            Try again
          </button>
        </div>
      )}
      {!loading && !error && !result?.data.length && (
        <div className="state-card">
          <strong>No attendance records yet</strong>
          <span>Submitted attendance will appear here.</span>
        </div>
      )}
      {!loading && !error && result?.data.length ? (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Employee</th>
                  <th>Submitted at</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((row) => (
                  <tr key={row.id}>
                    <td>{row.attendance_date}</td>
                    <td>
                      <strong>{row.employee_name}</strong>
                      <small>{row.employee_number}</small>
                    </td>
                    <td>{row.submitted_at}</td>
                    <td>
                      <StatusBadge status="Submitted" />
                    </td>
                    <td>
                      <button
                        className="table-action detail-button"
                        onClick={() => setSelected(row)}
                      >
                        View detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={result.pagination.totalPages}
            total={result.pagination.total}
            onPageChange={setPage}
          />
        </>
      ) : null}
      {selected && (
        <PhotoPreview attendance={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
