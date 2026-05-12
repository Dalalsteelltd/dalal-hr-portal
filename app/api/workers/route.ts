import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getWorkerById, getAllWorkers } from "@/services/google-sheets";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get("id");

  try {
    // Admin can view all workers or a specific one
    if (user.role === "admin") {
      if (employeeId) {
        const worker = await getWorkerById(employeeId);
        return NextResponse.json({ success: true, data: worker });
      }
      const workers = await getAllWorkers();
      return NextResponse.json({ success: true, data: workers });
    }

    // Employee can only view their own profile
    const worker = await getWorkerById(user.employee_id);
    return NextResponse.json({ success: true, data: worker });
  } catch (error) {
    console.error("Workers API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch worker data." },
      { status: 500 }
    );
  }
}
