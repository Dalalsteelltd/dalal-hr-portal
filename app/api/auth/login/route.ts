import { NextRequest, NextResponse } from "next/server";
import { authenticateWorker } from "@/services/google-sheets";
import { createToken, setSessionCookie } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeInput, isValidEmployeeId } from "@/utils/sanitize";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const employeeId = sanitizeInput(body.employee_id || "", 20);
    const password = sanitizeInput(body.password || "", 100);
    const isAdmin = body.is_admin === true;

    // Rate limiting by IP
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      const minutes = Math.ceil(rateCheck.resetIn / 60000);
      return NextResponse.json(
        { success: false, error: `Too many login attempts. Try again in ${minutes} minutes.` },
        { status: 429 }
      );
    }

    // Validate input
    if (!employeeId || !password) {
      return NextResponse.json(
        { success: false, error: "Employee ID and password are required." },
        { status: 400 }
      );
    }

    // ─── Admin Login ────────────────────────────
    if (isAdmin) {
      const adminUser = process.env.ADMIN_USERNAME || "admin";
      const adminPass = process.env.ADMIN_PASSWORD || "admin123";

      if (employeeId === adminUser && password === adminPass) {
        const token = await createToken({
          employee_id: "ADMIN",
          full_name: "Administrator",
          department: "Management",
          role: "admin",
        });
        await setSessionCookie(token);
        return NextResponse.json({
          success: true,
          user: {
            employee_id: "ADMIN",
            full_name: "Administrator",
            department: "Management",
            role: "admin",
          },
        });
      }
      return NextResponse.json(
        { success: false, error: "Invalid admin credentials." },
        { status: 401 }
      );
    }

    // ─── Employee Login ─────────────────────────
    if (!isValidEmployeeId(employeeId)) {
      return NextResponse.json(
        { success: false, error: "Invalid Employee ID format." },
        { status: 400 }
      );
    }

    const worker = await authenticateWorker(employeeId, password);
    if (!worker) {
      return NextResponse.json(
        { success: false, error: "Invalid Employee ID or Password." },
        { status: 401 }
      );
    }

    const token = await createToken({
      employee_id: worker.employee_id,
      full_name: worker.full_name,
      department: worker.department,
      role: "employee",
    });
    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      user: {
        employee_id: worker.employee_id,
        full_name: worker.full_name,
        department: worker.department,
        role: "employee",
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred. Please try again." },
      { status: 500 }
    );
  }
}
