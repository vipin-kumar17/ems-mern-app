import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";
import StatsCard from "../components/StatsCard";
import { useAuth } from "../context/AuthContext";
import type { DashboardStats } from "../types";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const canViewStats = user?.role === "super_admin" || user?.role === "hr";

  useEffect(() => {
    if (!canViewStats) {
      setLoading(false);
      return;
    }
    const fetchStats = async () => {
      try {
        const { data } = await api.get("/employees/dashboard/stats");
        setStats(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [canViewStats]);

  return (
    <Layout>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Dashboard</h1>

      {!canViewStats && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-gray-600">
            Welcome, <span className="font-medium">{user?.name}</span>. Use the sidebar to view your profile
            or the organization chart.
          </p>
        </div>
      )}

      {canViewStats && loading && <p className="text-gray-500">Loading stats...</p>}
      {canViewStats && error && <p className="text-red-600">{error}</p>}

      {canViewStats && stats && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard label="Total Employees" value={stats.totalEmployees} accent="border-primary-500" />
            <StatsCard label="Active Employees" value={stats.activeEmployees} accent="border-green-500" />
            <StatsCard label="Inactive Employees" value={stats.inactiveEmployees} accent="border-gray-400" />
            <StatsCard label="Departments" value={stats.departmentCount} accent="border-purple-500" />
          </div>

          <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Employees by Department</h2>
            <div className="space-y-3">
              {stats.departmentBreakdown.map((d) => (
                <div key={d.department} className="flex items-center gap-3">
                  <span className="w-32 truncate text-sm text-gray-600">{d.department}</span>
                  <div className="h-2 flex-1 rounded-full bg-gray-100">
                    <div
                      className="h-2 rounded-full bg-primary-500"
                      style={{
                        width: `${Math.min(
                          100,
                          (d.count / stats.totalEmployees) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="w-8 text-right text-sm font-medium text-gray-700">{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
};

export default Dashboard;
