import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getSalaryByEmployee, getAllSalaries } from "@/services/google-sheets";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Admin can view all salaries
    if (user.role === "admin") {
      const { searchParams } = new URL(request.url);
      const employeeId = searchParams.get("id");
      const fullName = searchParams.get("name") || undefined;
      if (employeeId) {
        const salaries = await getSalaryByEmployee(employeeId, fullName);
        return NextResponse.json({ success: true, data: salaries });
      }
      const salaries = await getAllSalaries();
      return NextResponse.json({ success: true, data: salaries });
    }

    // Employee can only view their own salary — match on (employee_id, full_name)
    const salaries = await getSalaryByEmployee(user.employee_id, user.full_name);
    return NextResponse.json({ success: true, data: salaries });
  } catch (error) {
    console.error("Salary API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch salary data." },
      { status: 500 }
    );
  }
}
