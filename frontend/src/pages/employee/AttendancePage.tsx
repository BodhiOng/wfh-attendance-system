import { useState } from "react";
import type { FormEvent } from "react";
import { Alert } from "../../components/Alert.tsx";
import { FileUploader } from "../../components/FileUploader.tsx";
import { apiRequest } from "../../lib/api.ts";
import type { Attendance } from "../../types.ts";

export function AttendancePage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [submitted, setSubmitted] = useState<Pick<
    Attendance,
    "attendance_date" | "submitted_at"
  > | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function choose(next?: File) {
    if (!next) return;
    setSubmitted(null);
    setError("");
    if (!["image/jpeg", "image/png"].includes(next.type)) {
      setError("Only JPG, JPEG, and PNG photos are allowed.");
      return;
    }
    if (next.size > 5 * 1024 * 1024) {
      setError("Photo must be no larger than 5 MB.");
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!file) {
      setError("Please choose a photo before submitting.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const body = new FormData();
      body.append("photo", file);
      const result = await apiRequest<Attendance>("/attendance", {
        method: "POST",
        body,
      });
      setSubmitted(result);
      setFile(null);
      setPreview("");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Unable to submit attendance.";
      setError(
        message.toLowerCase().includes("already") ||
          message.toLowerCase().includes("duplicate")
          ? "Attendance has already been submitted for today."
          : message,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-content narrow">
      <p className="eyebrow">Employee attendance</p>
      <h1>Record today’s attendance</h1>
      <p className="muted">
        Upload a clear photo as proof that you are working from home.
      </p>
      <form className="form-card" onSubmit={submit}>
        <FileUploader preview={preview} onFile={choose} />
        {error && <Alert>{error}</Alert>}
        {submitted && (
          <Alert kind="success">
            <strong>Attendance submitted successfully.</strong>
            <span>Date: {submitted.attendance_date}</span>
            <span>Time: {submitted.submitted_at}</span>
          </Alert>
        )}
        <button className="primary-button" disabled={submitting}>
          {submitting ? "Submitting…" : "Submit attendance"} <span>→</span>
        </button>
      </form>
    </section>
  );
}
