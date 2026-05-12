// ─── Worker / Employee ──────────────────────────
export interface Worker {
  employee_id: string;
  password?: string; // never sent to frontend
  full_name: string;
  telephone: string;
  dob: string;
  gender: string;
  department: string;
}

// ─── Salary Record ──────────────────────────────
export interface SalaryRecord {
  employee_id: string;
  full_name: string;
  month: string;
  tax: number;
  netpay: number;
  monthly_deduction: number;
  allowance: number;
  bonus: number;
  total_salary: number;
}

// ─── Complaint ──────────────────────────────────
export interface Complaint {
  employee_id: string;
  full_name: string;
  complaint: string;
  status: "Pending" | "In Review" | "Resolved";
  date_submitted: string;
}

// ─── Auth ────────────────────────────────────────
export interface AuthUser {
  employee_id: string;
  full_name: string;
  department: string;
  role: "employee" | "admin";
}

export interface LoginRequest {
  employee_id: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: AuthUser;
  error?: string;
}

// ─── API Responses ──────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
