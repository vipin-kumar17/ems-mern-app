import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import type { Employee } from "../types";

const Profile: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [reportees, setReportees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isOwnProfile = user?._id === id;
  const canEdit = isOwnProfile || user?.role === "super_admin" || user?.role === "hr";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, reporteesRes] = await Promise.all([
          api.get(`/employees/${id}`),
          api.get(`/employees/${id}/reportees`).catch(() => ({ data: { reportees: [] } })),
        ]);
        setEmployee(empRes.data.employee);
        setReportees(reporteesRes.data.reportees);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <Layout><p className="text-gray-500">Loading...</p></Layout>;
  if (error) return <Layout><p className="text-red-600">{error}</p></Layout>;
  if (!employee) return null;

  const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div>
      <p className="text-xs font-medium uppercase text-gray-400">{label}</p>
      <p className="mt-0.5 text-sm text-gray-900">{value}</p>
    </div>
  );

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Employee Profile</h1>
        {canEdit && (
          <Link
            to={`/employees/${employee._id}/edit`}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            Edit Profile
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <img
              src={employee.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name)}&background=2563eb&color=fff`}
              alt={employee.name}
              className="mb-4 h-24 w-24 rounded-full object-cover"
            />
            <h2 className="text-lg font-semibold text-gray-900">{employee.name}</h2>
            <p className="text-sm text-gray-500">{employee.designation}</p>
            <span className="mt-2 rounded-full bg-primary-50 px-3 py-1 text-xs font-medium capitalize text-primary-700">
              {employee.role.replace("_", " ")}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-gray-700">Employee Details</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Employee ID" value={employee.employeeId} />
            <Field label="Email" value={employee.email} />
            <Field label="Phone" value={employee.phone} />
            <Field label="Department" value={employee.department} />
            <Field label="Designation" value={employee.designation} />
            <Field label="Salary" value={`₹${employee.salary.toLocaleString()}`} />
            <Field label="Joining Date" value={new Date(employee.joiningDate).toLocaleDateString()} />
            <Field
              label="Status"
              value={
                <span className={employee.status === "active" ? "text-green-600" : "text-gray-500"}>
                  {employee.status}
                </span>
              }
            />
            <Field label="Reporting Manager" value={employee.reportingManager?.name || "None"} />
          </div>
        </div>
      </div>

      {reportees.length > 0 && (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-4 text-sm font-semibold text-gray-700">Direct Reports ({reportees.length})</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reportees.map((r) => (
              <Link
                key={r._id}
                to={`/profile/${r._id}`}
                className="rounded-lg border border-gray-100 p-3 hover:bg-gray-50"
              >
                <p className="text-sm font-medium text-gray-900">{r.name}</p>
                <p className="text-xs text-gray-500">{r.designation}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Profile;
