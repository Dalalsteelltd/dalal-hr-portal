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
  const headers = rows[0].map((h) => h.toLowerCase().trim());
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

  const headers = rows[0].map((h) => h.toLowerCase().trim());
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

  const headers = rows[0].map((h) => h.toLowerCase().trim());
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
 */
export async function getSalaryByEmployee(
  employeeId: string
): Promise<SalaryRecord[]> {
  const rows = await getSheetData(SHEETS.SALARY);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const idCol = headers.indexOf("employee_id");

  return rows
    .slice(1)
    .filter((row) => row[idCol]?.trim() === employeeId)
    .map((row) => parseSalaryRow(headers, row));
}

/**
 * Get all salary records (admin function).
 */
export async function getAllSalaries(): Promise<SalaryRecord[]> {
  const rows = await getSheetData(SHEETS.SALARY);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  return rows.slice(1).map((row) => parseSalaryRow(headers, row));
}

function parseSalaryRow(headers: string[], row: string[]): SalaryRecord {
  return {
    employee_id: row[headers.indexOf("employee_id")]?.trim() || "",
    full_name: row[headers.indexOf("full_name")]?.trim() || "",
    month: row[headers.indexOf("month")]?.trim() || "",
    tax: Number(row[headers.indexOf("tax")] || 0),
    netpay: Number(row[headers.indexOf("netpay")] || 0),
    monthly_deduction: Number(row[headers.indexOf("monthly_deduction")] || 0),
    allowance: Number(row[headers.indexOf("allowance")] || 0),
    bonus: Number(row[headers.indexOf("bonus")] || 0),
    total_salary: Number(row[headers.indexOf("total_salary")] || 0),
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

/**
 * Get complaints for a specific employee.
 */
export async function getComplaintsByEmployee(
  employeeId: string
): Promise<Complaint[]> {
  const rows = await getSheetData(SHEETS.COMPLAINT);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const idCol = headers.indexOf("employee_id");

  return rows
    .slice(1)
    .filter((row) => row[idCol]?.trim() === employeeId)
    .map((row) => parseComplaintRow(headers, row))
    .reverse(); // newest first
}

/**
 * Get all complaints (admin function).
 */
export async function getAllComplaints(): Promise<Complaint[]> {
  const rows = await getSheetData(SHEETS.COMPLAINT);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  return rows
    .slice(1)
    .map((row) => parseComplaintRow(headers, row))
    .reverse();
}

/**
 * Update complaint status (admin function).
 * Finds the complaint by employee_id + date + complaint text,
 * then updates the status column.
 */
export async function updateComplaintStatus(
  employeeId: string,
  dateSubmitted: string,
  newStatus: string
): Promise<void> {
  const rows = await getSheetData(SHEETS.COMPLAINT);
  if (rows.length < 2) return;

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const idCol = headers.indexOf("employee_id");
  const dateCol = headers.indexOf("date_submitted");
  const statusCol = headers.indexOf("status");

  for (let i = 1; i < rows.length; i++) {
    if (
      rows[i][idCol]?.trim() === employeeId &&
      rows[i][dateCol]?.trim() === dateSubmitted
    ) {
      // Google Sheets uses 1-based indexing, row i+1 (header is row 1)
      const cellRef = `${String.fromCharCode(65 + statusCol)}${i + 1}`;
      await updateCell(SHEETS.COMPLAINT, cellRef, newStatus);
      break;
    }
  }
}

function parseComplaintRow(headers: string[], row: string[]): Complaint {
  return {
    employee_id: row[headers.indexOf("employee_id")]?.trim() || "",
    full_name: row[headers.indexOf("full_name")]?.trim() || "",
    complaint: row[headers.indexOf("complaint")]?.trim() || "",
    status: (row[headers.indexOf("status")]?.trim() || "Pending") as Complaint["status"],
    date_submitted: row[headers.indexOf("date_submitted")]?.trim() || "",
  };
}
