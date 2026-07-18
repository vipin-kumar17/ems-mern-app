import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";
import EmployeeTable from "../components/EmployeeTable";
import { useAuth } from "../context/AuthContext";
import type { Employee, Pagination } from "../types";

const Employees: React.FC = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("joiningDate");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/employees", {
        params: { search, department, role, status, sortBy, sortOrder, page, limit: 10 },
      });
      setEmployees(data.employees);
      setPagination(data.pagination);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, [search, department, role, status, sortBy, sortOrder, page]);

  useEffect(() => {
    const timeout = setTimeout(fetchEmployees, 300); // debounce search
    return () => clearTimeout(timeout);
  }, [fetchEmployees]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await api.delete(`/employees/${id}`);
      fetchEmployees();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete employee");
    }
  };

  const inputClass =
    "rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500";

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
        {(user?.role === "super_admin" || user?.role === "hr") && (
          <Link
            to="/employees/new"
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            + Add Employee
          </Link>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          className={inputClass}
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
        <input
          className={inputClass}
          placeholder="Filter by department"
          value={department}
          onChange={(e) => {
            setPage(1);
            setDepartment(e.target.value);
          }}
        />
        <select
          className={inputClass}
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value);
          }}
        >
          <option value="">All Roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="hr">HR Manager</option>
          <option value="employee">Employee</option>
        </select>
        <select
          className={inputClass}
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select className={inputClass} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="joiningDate">Sort by Joining Date</option>
          <option value="name">Sort by Name</option>
          <option value="salary">Sort by Salary</option>
        </select>
        <select className={inputClass} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      {loading && <p className="text-gray-500">Loading employees...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <EmployeeTable
          employees={employees}
          pagination={pagination}
          onPageChange={setPage}
          onDelete={handleDelete}
          canDelete={user?.role === "super_admin"}
        />
      )}
    </Layout>
  );
};

export default Employees;
