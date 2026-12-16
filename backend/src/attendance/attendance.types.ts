export type AttendanceRecord = {
  id: number;
  employee_id: number;
  employee_number: string;
  employee_name: string;
  department: string | null;
  attendance_date: string;
  submitted_at: string;
  photo_storage_key: string | null;
  photo_original_name: string | null;
  photo_mime_type: string | null;
  photo_size_bytes: number | null;
};

export type AttendanceFilters = {
  page: number;
  limit: number;
  fromDate?: string;
  toDate?: string;
  employeeId?: string;
  employeeDbId?: number;
};
