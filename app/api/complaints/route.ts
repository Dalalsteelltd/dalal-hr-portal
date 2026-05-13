import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getComplaintsByEmployee,
  getAllComplaints,
  saveComplaint,
  updateComplaintStatus,
} from "@/services/google-sheets";
import { sanitizeInput } from "@/utils/sanitize";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET: Fetch complaints
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    if (user.role === "admin") {
      const complaints = await getAllComplaints();
      return NextResponse.json({ success: true, data: complaints });
    }

    const complaints = await getComplaintsByEmployee(user.employee_id, user.full_name);
    return NextResponse.json({ success: true, data: complaints });
  } catch (error) {
    console.error("Complaints GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch complaints." },
      { status: 500 }
    );
  }
}

// POST: Submit new complaint or update status
export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    // Admin updating complaint status
    if (body.action === "update_status" && user.role === "admin") {
      const { employee_id, full_name, date_submitted, new_status, complaint } = body;
      if (!employee_id || !date_submitted || !new_status) {
        return NextResponse.json(
          { success: false, error: "Missing required fields." },
          { status: 400 }
        );
      }
      try {
        await updateComplaintStatus(employee_id, date_submitted, new_status, full_name, complaint);
        return NextResponse.json({ success: true, message: "Status updated." });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Update failed.";
        console.error("Complaint update failed:", msg);
        return NextResponse.json({ success: false, error: msg }, { status: 400 });
      }
    }

    // Employee submitting a new complaint
    const complaintText = sanitizeInput(body.complaint || "");
    if (!complaintText || complaintText.length < 10) {
      return NextResponse.json(
        { success: false, error: "Complaint must be at least 10 characters." },
        { status: 400 }
      );
    }

    await saveComplaint(user.employee_id, user.full_name, complaintText);
    return NextResponse.json({
      success: true,
      message: "Complaint submitted successfully.",
    });
  } catch (error) {
    console.error("Complaints POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process complaint." },
      { status: 500 }
    );
  }
}
