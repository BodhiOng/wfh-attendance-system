import { useEffect, useState } from "react";
import { Pagination } from "../../components/Pagination.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { apiRequest } from "../../lib/api.ts";
import type { PageResult } from "../../types.ts";

export function HistoryPage() {
  const [result, setResult] = useState<PageResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setResult(
        await apiRequest<PageResult>(
          `/attendance/history?page=${page}&limit=10`,
        ),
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
      <p className="eyebrow">Your records</p>
      <h1>Attendance history</h1>
      <p className="muted">A complete record of your submitted attendance.</p>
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
          <div className="empty-icon">—</div>
          <strong>No attendance records yet</strong>
          <span>Your submitted attendance will appear here.</span>
        </div>
      )}
      {!loading && !error && result?.data.length ? (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Submitted at</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((row) => (
                  <tr key={row.id}>
                    <td>{row.attendance_date}</td>
                    <td>{row.submitted_at}</td>
                    <td>
                      <StatusBadge status="Submitted" />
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
    </section>
  );
}
