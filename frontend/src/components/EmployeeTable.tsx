import React from "react";
import { Link } from "react-router-dom";
import type { Employee, Pagination } from "../types";

interface Props {
  employees: Employee[];
  pagination: Pagination | null;
  onPageChange: (page: number) => void;
  onDelete?: (id: string) => void;
  canDelete: boolean;
}

const statusBadge = (status: string) =>
  status === "active"
    ? "bg-green-100 text-green-700"
    : "bg-gray-200 text-gray-600";

const EmployeeTable: React.FC<Props> = ({ employees, pagination, onPageChange, onDelete, canDelete }) => {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3">Employee</th>
            <th className="px-4 py-3">Department</th>
            <th className="px-4 py-3">Designation</th>
            <th className="px-4 py-3">Manager</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {employees.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                No employees found
              </td>
            </tr>
          )}
          {employees.map((emp) => (
            <tr key={emp._id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <div className="font-medium text-gray-900">{emp.name}</div>
                <div className="text-xs text-gray-500">{emp.email}</div>
              </td>
              <td className="px-4 py-3">{emp.department}</td>
              <td className="px-4 py-3">{emp.designation}</td>
              <td className="px-4 py-3">{emp.reportingManager?.name || "-"}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusBadge(emp.status)}`}>
                  {emp.status}
                </span>
              </td>
              <td className="px-4 py-3 capitalize">{emp.role.replace("_", " ")}</td>
              <td className="px-4 py-3 text-right">
                <Link
                  to={`/employees/${emp._id}/edit`}
                  className="mr-3 text-primary-600 hover:underline"
                >
                  Edit
                </Link>
                {canDelete && onDelete && (
                  <button
                    onClick={() => onDelete(emp._id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-sm">
          <span className="text-gray-500">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="space-x-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
              className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
              className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeTable;
