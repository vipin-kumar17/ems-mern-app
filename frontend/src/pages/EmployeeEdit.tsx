import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";
import EmployeeForm, { EmployeeFormValues } from "../components/EmployeeForm";
import { useAuth } from "../context/AuthContext";
import type { Employee, ManagerRef } from "../types";

const EmployeeEdit: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [managers, setManagers] = useState<ManagerRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isOwnProfile = user?._id === id;
  const isEmployeeRole = user?.role === "employee";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get(`/employees/${id}`);
        setEmployee(data.employee);

        if (!isEmployeeRole) {
          const list = await api.get("/employees", { params: { limit: 1000 } });
          setManagers(list.data.employees);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load employee");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEmployeeRole]);

  const handleSubmit = async (values: EmployeeFormValues) => {
    const payload: any = isEmployeeRole
      ? { phone: values.phone, profileImage: values.profileImage }
      : { ...values, salary: Number(values.salary), reportingManager: values.reportingManager || null };

    await api.put(`/employees/${id}`, payload);
    navigate(isEmployeeRole ? `/profile/${id}` : "/employees");
  };

  if (loading) return <Layout><p className="text-gray-500">Loading...</p></Layout>;
  if (error) return <Layout><p className="text-red-600">{error}</p></Layout>;
  if (!employee) return null;

  if (isEmployeeRole && !isOwnProfile) {
    return (
      <Layout>
        <p className="text-red-600">You can only edit your own profile.</p>
      </Layout>
    );
  }

  if (isEmployeeRole) {
    // Employees may only edit a limited set of fields on their own profile
    return (
      <Layout>
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Edit My Profile</h1>
        <p className="mb-4 text-sm text-gray-500">
          You can only update your phone number and profile image. Contact HR for other changes.
        </p>
        <div className="max-w-md rounded-xl border border-gray-200 bg-white p-6">
          <LimitedProfileForm employee={employee} onSubmit={handleSubmit} />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">{`Edit ${employee.name}`}</h1>
      <div className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6">
        <EmployeeForm
          initialValues={employee}
          managers={managers}
          isEdit
          currentUserRole={user!.role}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
        />
      </div>
    </Layout>
  );
};

const LimitedProfileForm: React.FC<{
  employee: Employee;
  onSubmit: (values: EmployeeFormValues) => Promise<void>;
}> = ({ employee, onSubmit }) => {
  const [phone, setPhone] = useState(employee.phone);
  const [profileImage, setProfileImage] = useState(employee.profileImage || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[0-9]{10}$/.test(phone)) {
      setError("Phone must be exactly 10 digits");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSubmit({ phone, profileImage } as EmployeeFormValues);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Phone</label>
        <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={10} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Profile Image URL</label>
        <input
          className={inputClass}
          value={profileImage}
          onChange={(e) => setProfileImage(e.target.value)}
          placeholder="https://..."
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
};

export default EmployeeEdit;
