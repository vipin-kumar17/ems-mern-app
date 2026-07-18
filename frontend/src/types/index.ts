export type Role = "super_admin" | "hr" | "employee";
export type Status = "active" | "inactive";

export interface ManagerRef {
  _id: string;
  name: string;
  employeeId: string;
  designation: string;
}

export interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
  status: Status;
  role: Role;
  reportingManager: ManagerRef | null;
  profileImage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  departmentCount: number;
  departmentBreakdown: { department: string; count: number }[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrgNode extends Employee {
  children: OrgNode[];
}

export interface ApiError {
  message: string;
  errors?: string[];
}
