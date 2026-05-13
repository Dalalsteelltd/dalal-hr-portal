import { google, sheets_v4 } from "googleapis";
import type { Worker, SalaryRecord, Complaint } from "@/types";

// ─── Google Sheets Auth ─────────────────────────
function getAuth() {
  const credentials = JSON.parse(
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY || "{}"
  );

  return new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

function getSheets(): sheets_v4.Sheets {
  const auth = getAuth();
  return google.sheets({ version: "v4", auth });
}

const SHEET_ID = process.env.GOOGLE_SHEET_ID!;

// ─── Sheet Names (must match your Google Sheet tabs) ────
const SHEETS = {
  WORKERS: "WORKERS INFO",
  SALARY: "SALARY",
  COMPLAINT: "COMPLAINT",
};

// ─── Helper: Read all rows from a sheet ─────────
async function getSheetData(sheetName: string): Promise<string[][]> {
  const sheets = getSheets();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `${sheetName}!A:Z`,
  });
  return response.data.values || [];
}

// ─── Helper: Append a row to a sheet ────────────
async function appendRow(sheetName: string, values: string[]): Promise<void> {
  const sheets = getSheets();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: `${sheetName}!A:Z`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [values],
    },
  });
}

// ─── Helper: Update a specific cell ─────────────
async function updateCell(
  sheetName: string,
  cell: string,
  value: string
): Promise<void> {
  const sheets = getSheets();
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `${sheetName}!${cell}`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[value]],
    },
  });
}

// ═════════════════════════════════════════════════
// WORKER FUNCTIONS
// ═════════════════════════════════════════════════

/**
 * Authenticate a worker by employee_id and password.
 * Returns the worker record (without password) or null.
 */
export async function authenticateWorker(
  employeeId: string,
  password: string
): Promise<Worker | null> {
  const rows = await getSheetData(SHEETS.WORKERS);
  if (rows.length < 2) return null; // no data rows

  // First row is headers
  const headers = rows[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, " "));
  const idCol = headers.indexOf("employee_id");
  const pwCol = headers.indexOf("password");

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row[idCol]?.trim() === employeeId && row[pwCol]?.trim() === password) {
      return parseWorkerRow(headers, row);
    }
  }
  return null;
}

/**
 * Get a single worker by employee_id (no password check).
 */
export async function getWorkerById(
  employeeId: string
): Promise<Worker | null> {
  const rows = await getSheetData(SHEETS.WORKERS);
  if (rows.length < 2) return null;

  const headers = rows[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, " "));
  const idCol = headers.indexOf("employee_id");

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][idCol]?.trim() === employeeId) {
      return parseWorkerRow(headers, rows[i]);
    }
  }
  return null;
}

/**
 * Get all workers (admin function). Passwords are stripped.
 */
export async function getAllWorkers(): Promise<Worker[]> {
  const rows = await getSheetData(SHEETS.WORKERS);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, " "));
  return rows.slice(1).map((row) => parseWorkerRow(headers, row));
}

function parseWorkerRow(headers: string[], row: string[]): Worker {
  return {
    employee_id: row[headers.indexOf("employee_id")]?.trim() || "",
    full_name: row[headers.indexOf("full_name")]?.trim() || "",
    telephone: row[headers.indexOf("telephone")]?.trim() || "",
    dob: row[headers.indexOf("dob")]?.trim() || "",
    gender: row[headers.indexOf("gender")]?.trim() || "",
    department: row[headers.indexOf("department")]?.trim() || "",
    // password is intentionally omitted
  };
}

// ═════════════════════════════════════════════════
// SALARY FUNCTIONS
// ═════════════════════════════════════════════════

/**
 * Get all salary records for an employee.
 * Matches on (employee_id, full_name) composite key when fullName is provided.
 */
export async function getSalaryByEmployee(
  employeeId: string,
  fullName?: string
): Promise<SalaryRecord[]> {
  const rows = await getSheetData(SHEETS.SALARY);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, " "));
  const idCol = headers.indexOf("employee_id");
  const nameCol = headers.indexOf("full_name");
  const wantName = fullName?.trim().toLowerCase();

  return rows
    .slice(1)
    .filter((row) => {
      if (row[idCol]?.trim() !== employeeId) return false;
      if (!wantName) return true;
      return row[nameCol]?.trim().toLowerCase() === wantName;
    })
    .map((row) => parseSalaryRow(headers, row));
}

/**
 * Get all salary records (admin function).
 */
export async function getAllSalaries(): Promise<SalaryRecord[]> {
  const rows = await getSheetData(SHEETS.SALARY);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, " "));
  return rows.slice(1).map((row) => parseSalaryRow(headers, row));
}

// Parse cell values like "₦50,000", "50,000.00", "(5,000)" → number.
// Returns 0 for blank/unparseable cells.
function parseNumber(raw: unknown): number {
  if (raw === null || raw === undefined) return 0;
  let s = String(raw).trim();
  if (!s) return 0;
  // Accounting negatives: (1,000) → -1000
  const negative = /^\(.*\)$/.test(s) || s.startsWith("-");
  s = s.replace(/[(),\s₦$€£¥]/g, "").replace(/^-/, "");
  if (!s) return 0;
  const n = Number(s);
  if (!isFinite(n)) return 0;
  return negative ? -n : n;
}

// Find a column index by trying each candidate header name.
// Each header has already been normalized via normalizeHeader.
function colIndex(headers: string[], ...candidates: string[]): number {
  for (const c of candidates) {
    const i = headers.indexOf(c);
    if (i !== -1) return i;
  }
  return -1;
}

function getStr(row: string[], idx: number): string {
  if (idx < 0) return "";
  return row[idx]?.toString().trim() || "";
}

function getNum(row: string[], idx: number): number {
  if (idx < 0) return 0;
  return parseNumber(row[idx]);
}

function parseSalaryRow(headers: string[], row: string[]): SalaryRecord {
  const idCol = colIndex(headers, "employee_id", "employee id", "id");
  const nameCol = colIndex(headers, "full_name", "full name", "name");
  const monthCol = colIndex(headers, "month", "period");

  const basicCol = colIndex(headers, "basic", "basic salary", "basic_salary");
  const transportCol = colIndex(headers, "transport allowance", "transport_allowance");
  const housingCol = colIndex(headers, "housing allowance", "housing_allowance");
  const otherAllowCol = colIndex(
    headers,
    "other allowances",
    "other_allowances",
    "other allowance"
  );
  const overtimeCol = colIndex(headers, "overtime", "ot");
  const bonusCol = colIndex(headers, "bonus", "bonuses");

  const taxCol = colIndex(headers, "tax");
  const absentCol = colIndex(headers, "absent", "absence");
  const latenessCol = colIndex(headers, "lateness", "late");
  const disciplinaryCol = colIndex(
    headers,
    "disciplinary action",
    "disciplinary_action",
    "disciplinary"
  );
  const loanCol = colIndex(headers, "loan/iou", "loan_iou", "loan", "iou");
  const foodCol = colIndex(headers, "food deduction", "food_deduction", "food");

  const netpayCol = colIndex(headers, "netpay", "net_pay", "net pay", "net");

  const basic = getNum(row, basicCol);
  const transport_allowance = getNum(row, transportCol);
  const housing_allowance = getNum(row, housingCol);
  const other_allowances = getNum(row, otherAllowCol);
  const overtime = getNum(row, overtimeCol);
  const bonus = getNum(row, bonusCol);

  const tax = getNum(row, taxCol);
  const absent = getNum(row, absentCol);
  const lateness = getNum(row, latenessCol);
  const disciplinary_action = getNum(row, disciplinaryCol);
  const loan_iou = getNum(row, loanCol);
  const food_deduction = getNum(row, foodCol);

  const netpay = getNum(row, netpayCol);

  const total_allowances =
    transport_allowance + housing_allowance + other_allowances;
  const total_deductions =
    tax + absent + lateness + disciplinary_action + loan_iou + food_deduction;
  const gross = basic + total_allowances + overtime + bonus;

  return {
    employee_id: getStr(row, idCol),
    full_name: getStr(row, nameCol),
    month: getStr(row, monthCol),
    basic,
    transport_allowance,
    housing_allowance,
    other_allowances,
    overtime,
    bonus,
    tax,
    absent,
    lateness,
    disciplinary_action,
    loan_iou,
    food_deduction,
    netpay,
    total_allowances,
    total_deductions,
    gross,
  };
}

// ═════════════════════════════════════════════════
// COMPLAINT FUNCTIONS
// ═════════════════════════════════════════════════

/**
 * Save a new complaint to the sheet.
 */
export async function saveComplaint(
  employeeId: string,
  fullName: string,
  complaintText: string
): Promise<void> {
  const today = new Date().toISOString().split("T")[0];
  await appendRow(SHEETS.COMPLAINT, [
    employeeId,
    fullName,
    complaintText,
    "Pending",
    today,
  ]);
}

function complaintCols(headers: string[]) {
  return {
    idCol: colIndex(headers, "employee_id", "employee id", "id"),
    nameCol: colIndex(headers, "full_name", "full name", "name"),
    complaintCol: colIndex(headers, "complaint", "message", "details"),
    statusCol: colIndex(headers, "status", "state"),
    dateCol: colIndex(headers, "date_submitted", "date submitted", "date", "submitted"),
  };
}

// Loose date equality: tries exact, then parses both via Date and compares the calendar day.
function datesEqualLoose(a: string, b: string): boolean {
  const sa = a?.trim() || "";
  const sb = b?.trim() || "";
  if (sa === sb) return true;
  if (!sa || !sb) return false;
  const da = new Date(sa);
  const db = new Date(sb);
  if (isNaN(da.getTime()) || isNaN(db.getTime())) return false;
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

// Convert a 0-based column index to A1 letters (0->A, 25->Z, 26->AA).
function colLetter(idx: number): string {
  let n = idx;
  let s = "";
  do {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return s;
}

/**
 * Get complaints for a specific employee.
 * Matches on (employee_id, full_name) composite key when fullName is provided.
 */
export async function getComplaintsByEmployee(
  employeeId: string,
  fullName?: string
): Promise<Complaint[]> {
  const rows = await getSheetData(SHEETS.COMPLAINT);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, " "));
  const { idCol, nameCol } = complaintCols(headers);
  const wantName = fullName?.trim().toLowerCase();

  return rows
    .slice(1)
    .filter((row) => {
      if (getStr(row, idCol) !== employeeId) return false;
      if (!wantName) return true;
      return getStr(row, nameCol).toLowerCase() === wantName;
    })
    .map((row) => parseComplaintRow(headers, row))
    .reverse(); // newest first
}

/**
 * Get all complaints (admin function).
 */
export async function getAllComplaints(): Promise<Complaint[]> {
  const rows = await getSheetData(SHEETS.COMPLAINT);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, " "));
  return rows
    .slice(1)
    .map((row) => parseComplaintRow(headers, row))
    .reverse();
}

/**
 * Update complaint status (admin function).
 * Matches on (employee_id, date_submitted) and optionally full_name.
 * Falls back to (employee_id) only if no exact date match — handles
 * date-format drift between read and write.
 */
export async function updateComplaintStatus(
  employeeId: string,
  dateSubmitted: string,
  newStatus: string,
  fullName?: string,
  complaintText?: string
): Promise<void> {
  const rows = await getSheetData(SHEETS.COMPLAINT);
  if (rows.length < 2) {
    throw new Error("No complaint rows to update.");
  }

  const headers = rows[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, " "));
  const { idCol, nameCol, complaintCol, dateCol, statusCol } = complaintCols(headers);

  if (statusCol < 0) {
    throw new Error(`Status column not found in COMPLAINT sheet. Headers: ${headers.join(", ")}`);
  }
  if (idCol < 0 || dateCol < 0) {
    throw new Error(`Required columns missing in COMPLAINT sheet (need employee_id + date_submitted). Headers: ${headers.join(", ")}`);
  }

  const wantName = fullName?.trim().toLowerCase();
  const wantText = complaintText?.trim();

  // Match (id + date + optional name + optional complaint text).
  // Including complaint text disambiguates when an employee has multiple
  // complaints on the same date.
  let matchedRow = -1;
  for (let i = 1; i < rows.length; i++) {
    if (getStr(rows[i], idCol) !== employeeId) continue;
    if (wantName && getStr(rows[i], nameCol).toLowerCase() !== wantName) continue;
    if (!datesEqualLoose(getStr(rows[i], dateCol), dateSubmitted)) continue;
    if (wantText && getStr(rows[i], complaintCol) !== wantText) continue;
    matchedRow = i;
    break;
  }

  if (matchedRow < 0) {
    throw new Error(
      `No matching complaint found for employee_id=${employeeId} date=${dateSubmitted} name=${fullName ?? "(any)"}`
    );
  }

  const cellRef = `${colLetter(statusCol)}${matchedRow + 1}`;
  await updateCell(SHEETS.COMPLAINT, cellRef, newStatus);
}

function parseComplaintRow(headers: string[], row: string[]): Complaint {
  const { idCol, nameCol, complaintCol, statusCol, dateCol } = complaintCols(headers);
  return {
    employee_id: getStr(row, idCol),
    full_name: getStr(row, nameCol),
    complaint: getStr(row, complaintCol),
    status: (getStr(row, statusCol) || "Pending") as Complaint["status"],
    date_submitted: getStr(row, dateCol),
  };
}
