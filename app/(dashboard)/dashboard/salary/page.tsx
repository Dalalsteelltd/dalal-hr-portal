"use client";

import { useState, useEffect } from "react";
import type { SalaryRecord } from "@/types";
import { useAuth } from "@/hooks/useAuth";

function fmt(n: number) {
  return "₦" + n.toLocaleString();
}

export default function SalaryPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [filter, setFilter] = useState("");
  const [payslip, setPayslip] = useState<SalaryRecord | null>(null);

  useEffect(() => {
    fetch("/api/salary")
      .then((r) => r.json())
      .then((d) => d.success && setRecords(d.data));
  }, []);

  const filtered = filter
    ? records.filter((r) => r.month.toLowerCase().includes(filter.toLowerCase()))
    : records;

  const totalEarned = records.reduce((s, r) => s + r.netpay, 0);
  const avgSalary = records.length ? Math.round(totalEarned / records.length) : 0;
  const totalBonus = records.reduce((s, r) => s + r.bonus, 0);
  const totalTax = records.reduce((s, r) => s + r.tax, 0);

  const summaryCards = [
    { label: "Total net pay", value: fmt(totalEarned), color: "#2E7D32" },
    { label: "Average net pay", value: fmt(avgSalary), color: "#0D2D5E" },
    { label: "Total bonus", value: fmt(totalBonus), color: "#E65100" },
    { label: "Total tax", value: fmt(totalTax), color: "#CC0000" },
  ];

  const printPayslip = (r: SalaryRecord) => {
    if (!user) return;
    const w = window.open("", "_blank", "width=800,height=600");
    if (!w) return;
    w.document.write(`<html><head><title>Payslip - ${r.month}</title>
      <style>body{font-family:'Segoe UI',sans-serif;padding:40px;color:#1E293B}
      table{width:100%;border-collapse:collapse;margin:20px 0}td,th{padding:10px 16px;border:1px solid #E2E8F0;text-align:left;font-size:14px}
      th{background:#0D2D5E;color:white;font-weight:600}h1{color:#0D2D5E}h3{color:#0D2D5E;margin:20px 0 10px}
      .total{background:#F4F6F9;font-weight:700}</style></head><body>
      <div style="text-align:center;border-bottom:3px solid #0D2D5E;padding-bottom:20px;margin-bottom:20px">
        <h1>DALAL STEEL LTD</h1><p style="color:#64748B">Employee Payslip - ${r.month}</p></div>
      <h3>Employee Details</h3>
      <table><tr><th>Employee ID</th><td>${user.employee_id}</td><th>Name</th><td>${user.full_name}</td></tr>
      <tr><th>Department</th><td>${user.department}</td><th>Period</th><td>${r.month}</td></tr></table>
      <h3>Earnings</h3>
      <table><tr><th>Component</th><th>Amount (₦)</th></tr>
      <tr><td>Basic</td><td>${r.basic.toLocaleString()}</td></tr>
      <tr><td>Transport Allowance</td><td>${r.transport_allowance.toLocaleString()}</td></tr>
      <tr><td>Housing Allowance</td><td>${r.housing_allowance.toLocaleString()}</td></tr>
      <tr><td>Other Allowances</td><td>${r.other_allowances.toLocaleString()}</td></tr>
      <tr><td>Overtime</td><td>${r.overtime.toLocaleString()}</td></tr>
      <tr><td>Bonus</td><td>${r.bonus.toLocaleString()}</td></tr>
      <tr class="total"><td>Gross Earnings</td><td>₦${r.gross.toLocaleString()}</td></tr></table>
      <h3>Deductions</h3>
      <table><tr><th>Component</th><th>Amount (₦)</th></tr>
      <tr><td>Tax</td><td>-${r.tax.toLocaleString()}</td></tr>
      <tr><td>Absent</td><td>-${r.absent.toLocaleString()}</td></tr>
      <tr><td>Lateness</td><td>-${r.lateness.toLocaleString()}</td></tr>
      <tr><td>Disciplinary Action</td><td>-${r.disciplinary_action.toLocaleString()}</td></tr>
      <tr><td>Loan / IOU</td><td>-${r.loan_iou.toLocaleString()}</td></tr>
      <tr><td>Food Deduction</td><td>-${r.food_deduction.toLocaleString()}</td></tr>
      <tr class="total"><td>Total Deductions</td><td>-₦${r.total_deductions.toLocaleString()}</td></tr></table>
      <h3>Net Pay</h3>
      <table><tr class="total"><td>Take Home</td><td>₦${r.netpay.toLocaleString()}</td></tr></table>
      <div style="display:flex;justify-content:space-between;margin-top:60px">
      <div><div style="border-top:1px solid #333;width:200px;padding-top:8px;font-size:12px">Employee Signature</div></div>
      <div><div style="border-top:1px solid #333;width:200px;padding-top:8px;font-size:12px">HR Manager</div></div></div>
      <p style="text-align:center;margin-top:40px;font-size:11px;color:#94A3B8">Computer-generated document. © 2026 Dalal Steel Industries</p>
      </body></html>`);
    w.document.close();
    w.print();
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-navy-600 mb-6">Salary Breakdown</h2>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {summaryCards.map((c) => (
          <div key={c.label} className="card p-5" style={{ borderLeft: `4px solid ${c.color}` }}>
            <div className="text-xs text-gray-400 font-semibold uppercase mb-1.5">{c.label}</div>
            <div className="text-xl font-bold" style={{ color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <input
        placeholder="Search by month..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="input-field max-w-xs mb-5"
      />

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-navy-600 text-white">
                {["Month", "Basic", "Allowances", "Overtime", "Bonus", "Gross", "Deductions", "Net Pay", "Action"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-gray-400">No salary records found</td></tr>
              ) : filtered.map((r, i) => (
                <tr key={i} className={`border-b border-gray-100 ${i % 2 ? "bg-gray-50" : ""}`}>
                  <td className="px-4 py-3 font-semibold text-navy-600">{r.month}</td>
                  <td className="px-4 py-3">{fmt(r.basic)}</td>
                  <td className="px-4 py-3">{fmt(r.total_allowances)}</td>
                  <td className="px-4 py-3">{fmt(r.overtime)}</td>
                  <td className="px-4 py-3 text-green-700">{fmt(r.bonus)}</td>
                  <td className="px-4 py-3">{fmt(r.gross)}</td>
                  <td className="px-4 py-3 text-red-600">{fmt(r.total_deductions)}</td>
                  <td className="px-4 py-3 font-bold text-navy-600">{fmt(r.netpay)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setPayslip(r)}
                      className="px-3 py-1.5 rounded-md border border-navy-600 text-navy-600 text-xs font-semibold hover:bg-navy-600 hover:text-white transition-all"
                    >
                      View Payslip
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payslip Modal */}
      {payslip && user && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-5">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-auto shadow-2xl">
            <div className="bg-navy-600 text-white p-6 rounded-t-2xl flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold">Payslip</h3>
                <p className="text-sm text-white/60">{payslip.month}</p>
              </div>
              <button onClick={() => setPayslip(null)} className="w-9 h-9 bg-white/15 rounded-full flex items-center justify-center text-lg hover:bg-white/25">✕</button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
                <div><span className="text-[11px] text-gray-400">EMPLOYEE</span><div className="font-semibold">{user.full_name}</div></div>
                <div><span className="text-[11px] text-gray-400">ID</span><div className="font-semibold">{user.employee_id}</div></div>
                <div><span className="text-[11px] text-gray-400">DEPARTMENT</span><div className="font-semibold">{user.department}</div></div>
                <div><span className="text-[11px] text-gray-400">PERIOD</span><div className="font-semibold">{payslip.month}</div></div>
              </div>
              <div className="border-t-2 border-gray-100 pt-4 space-y-0">
                <div className="text-[11px] font-bold uppercase text-gray-400 pb-1">Earnings</div>
                {[
                  { label: "Basic", val: payslip.basic },
                  { label: "Transport Allowance", val: payslip.transport_allowance },
                  { label: "Housing Allowance", val: payslip.housing_allowance },
                  { label: "Other Allowances", val: payslip.other_allowances },
                  { label: "Overtime", val: payslip.overtime },
                  { label: "Bonus", val: payslip.bonus },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500 text-sm">{item.label}</span>
                    <span className="font-semibold text-sm">{fmt(item.val)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2.5 border-b border-gray-200 bg-gray-50/60 px-1">
                  <span className="text-gray-700 text-sm font-semibold">Gross</span>
                  <span className="font-semibold text-sm">{fmt(payslip.gross)}</span>
                </div>

                <div className="text-[11px] font-bold uppercase text-gray-400 pt-4 pb-1">Deductions</div>
                {[
                  { label: "Tax", val: payslip.tax },
                  { label: "Absent", val: payslip.absent },
                  { label: "Lateness", val: payslip.lateness },
                  { label: "Disciplinary Action", val: payslip.disciplinary_action },
                  { label: "Loan / IOU", val: payslip.loan_iou },
                  { label: "Food Deduction", val: payslip.food_deduction },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500 text-sm">{item.label}</span>
                    <span className="font-semibold text-sm text-red-600">-{fmt(item.val)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2.5 border-b border-gray-200 bg-gray-50/60 px-1">
                  <span className="text-gray-700 text-sm font-semibold">Total Deductions</span>
                  <span className="font-semibold text-sm text-red-600">-{fmt(payslip.total_deductions)}</span>
                </div>

                <div className="flex justify-between pt-4 mt-2 border-t-2 border-navy-600">
                  <span className="font-bold text-base text-navy-600">Net Pay</span>
                  <span className="font-bold text-xl text-navy-600">{fmt(payslip.netpay)}</span>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => printPayslip(payslip)} className="btn-primary flex-1">🖨 Print Payslip</button>
                <button onClick={() => setPayslip(null)} className="btn-outline flex-1">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
