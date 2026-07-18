import React, { useState } from "react";
import type { Employee, ManagerRef } from "../types";

export interface EmployeeFormValues {
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  department: string;
  designation: string;
  salary: number | string;
  joiningDate: string;
  status: "active" | "inactive";
  role: "super_admin" | "hr" | "employee";
  reportingManager: string;
  profileImage: string;
}

interface Props {
  initialValues?: Partial<Employee>;
  managers: ManagerRef[];
  isEdit?: boolean;
  currentUserRole: "super_admin" | "hr" | "employee";
  onSubmit: (values: EmployeeFormValues) => Promise<void>;
  submitLabel?: string;
}

const emptyValues: EmployeeFormValues = {
  employeeId: "",
  name: "",
  email: "",
  phone: "",
  password: "",
  department: "",
  designation: "",
  salary: "",
  joiningDate: "",
  status: "active",
  role: "employee",
  reportingManager: "",
  profileImage: "",
};

const EmployeeForm: React.FC<Props> = ({
  initialValues,
  managers,
  isEdit = false,
  currentUserRole,
  onSubmit,
  submitLabel = "Save",
}) => {
  const [values, setValues] = useState<EmployeeFormValues>({
    ...emptyValues,
    ...initialValues,
    salary: initialValues?.salary ?? "",
    joiningDate: initialValues?.joiningDate ? initialValues.joiningDate.substring(0, 10) : "",
    reportingManager: initialValues?.reportingManager?._id || "",
  } as EmployeeFormValues);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const canAssignSuperAdmin = currentUserRole === "super_admin";

  const validate = (): string[] => {
    const errs: string[] = [];
    if (!values.employeeId.trim()) errs.push("Employee ID is required");
    if (!values.name.trim() || values.name.trim().length < 2) errs.push("Name must be at least 2 characters");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errs.push("Enter a valid email");
    if (!/^[0-9]{10}$/.test(values.phone)) errs.push("Phone must be exactly 10 digits");
    if (!isEdit && (!values.password || values.password.length < 6))
      errs.push("Password must be at least 6 characters");
    if (!values.department.trim()) errs.push("Department is required");
    if (!values.designation.trim()) errs.push("Designation is required");
    if (values.salary === "" || Number(values.salary) < 0) errs.push("Salary must be a valid non-negative number");
    if (!values.joiningDate) errs.push("Joining date is required");
    return errs;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (validationErrors.length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err: any) {
      const apiErrors = err?.response?.data?.errors || [err?.response?.data?.message || "Something went wrong"];
      setErrors(apiErrors);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500";
  const labelClass = "mb-1 block text-sm font-medium text-gray-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3">
          <ul className="list-inside list-disc text-sm text-red-700">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>Employee ID</label>
          <input
            className={inputClass}
            name="employeeId"
            value={values.employeeId}
            onChange={handleChange}
            disabled={isEdit}
          />
        </div>
        <div>
          <label className={labelClass}>Full Name</label>
          <input className={inputClass} name="name" value={values.name} onChange={handleChange} />
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input className={inputClass} name="email" type="email" value={values.email} onChange={handleChange} />
        </div>
        <div>
          <label className={labelClass}>Phone</label>
          <input className={inputClass} name="phone" value={values.phone} onChange={handleChange} maxLength={10} />
        </div>
        {!isEdit && (
          <div>
            <label className={labelClass}>Password</label>
            <input
              className={inputClass}
              name="password"
              type="password"
              value={values.password}
              onChange={handleChange}
            />
          </div>
        )}
        <div>
          <label className={labelClass}>Department</label>
          <input className={inputClass} name="department" value={values.department} onChange={handleChange} />
        </div>
        <div>
          <label className={labelClass}>Designation</label>
          <input className={inputClass} name="designation" value={values.designation} onChange={handleChange} />
        </div>
        <div>
          <label className={labelClass}>Salary</label>
          <input
            className={inputClass}
            name="salary"
            type="number"
            min={0}
            value={values.salary}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className={labelClass}>Joining Date</label>
          <input
            className={inputClass}
            name="joiningDate"
            type="date"
            value={values.joiningDate}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select className={inputClass} name="status" value={values.status} onChange={handleChange}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Role</label>
          <select className={inputClass} name="role" value={values.role} onChange={handleChange}>
            <option value="employee">Employee</option>
            <option value="hr">HR Manager</option>
            {canAssignSuperAdmin && <option value="super_admin">Super Admin</option>}
          </select>
        </div>
        <div>
          <label className={labelClass}>Reporting Manager</label>
          <select
            className={inputClass}
            name="reportingManager"
            value={values.reportingManager}
            onChange={handleChange}
          >
            <option value="">None</option>
            {managers
              .filter((m) => m._id !== initialValues?._id)
              .map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.employeeId})
                </option>
              ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Profile Image URL</label>
          <input
            className={inputClass}
            name="profileImage"
            value={values.profileImage}
            onChange={handleChange}
            placeholder="https://..."
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
      >
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
};

export default EmployeeForm;
