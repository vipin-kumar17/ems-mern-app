import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";
import EmployeeForm, { EmployeeFormValues } from "../components/EmployeeForm";
import { useAuth } from "../context/AuthContext";
import type { ManagerRef } from "../types";

const EmployeeCreate: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [managers, setManagers] = useState<ManagerRef[]>([]);

  useEffect(() => {
    const fetchManagers = async () => {
      try {
        const { data } = await api.get("/employees", { params: { limit: 1000 } });
        setManagers(data.employees);
      } catch {
        // non-fatal, form still works without manager list
      }
    };
    fetchManagers();
  }, []);

  const handleSubmit = async (values: EmployeeFormValues) => {
    const payload = {
      ...values,
      salary: Number(values.salary),
      reportingManager: values.reportingManager || null,
    };
    await api.post("/employees", payload);
    navigate("/employees");
  };

  return (
    <Layout>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Add New Employee</h1>
      <div className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6">
        <EmployeeForm
          managers={managers}
          currentUserRole={user!.role}
          onSubmit={handleSubmit}
          submitLabel="Create Employee"
        />
      </div>
    </Layout>
  );
};

export default EmployeeCreate;
