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

  // Earnings (from sheet)
  basic: number;
  transport_allowance: number;
  housing_allowance: number;
  other_allowances: number;
  overtime: number;
  bonus: number;

  // Deductions (from sheet)
  tax: number;
  absent: number;
  lateness: number;
  disciplinary_action: number;
  loan_iou: number;
  food_deduction: number;

  // Net (from sheet)
  netpay: number;

  // Computed server-side
  total_allowances: number;
  total_deductions: number;
  gross: number;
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
