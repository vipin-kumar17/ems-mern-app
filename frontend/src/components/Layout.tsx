import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
      isActive ? "bg-primary-600 text-white" : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r border-gray-200 bg-white p-4">
        <h1 className="mb-6 px-2 text-xl font-bold text-primary-700">EMS</h1>
        <nav className="space-y-1">
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
          {(user?.role === "super_admin" || user?.role === "hr") && (
            <NavLink to="/employees" className={linkClass}>
              Employees
            </NavLink>
          )}
          <NavLink to="/organization" className={linkClass}>
            Organization Chart
          </NavLink>
          <NavLink to={`/profile/${user?._id}`} className={linkClass}>
            My Profile
          </NavLink>
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
          <div className="text-sm text-gray-500">
            Logged in as <span className="font-semibold text-gray-800">{user?.name}</span>{" "}
            <span className="ml-1 rounded bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700">
              {user?.role.replace("_", " ")}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Logout
          </button>
        </header>
        <main className="flex-1 bg-gray-50 p-6">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
