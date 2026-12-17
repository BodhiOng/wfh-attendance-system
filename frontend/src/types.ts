export type Role = "EMPLOYEE" | "HRD_ADMIN";
export type User = {
  id: number;
  employeeNumber: string;
  fullName: string;
  email: string;
  department: string | null;
  role: Role;
  status?: "ACTIVE" | "INACTIVE";
};
export type Attendance = {
  id: number;
  employee_number: string;
  employee_name: string;
  attendance_date: string;
  submitted_at: string;
  photo_storage_key: string | null;
  photo_original_name: string | null;
};
export type PageResult = {
  data: Attendance[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
