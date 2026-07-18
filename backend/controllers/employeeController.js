const Employee = require("../models/Employee");
const mongoose = require("mongoose");

// Fields an "employee" role is allowed to update on their OWN profile
const EMPLOYEE_EDITABLE_FIELDS = ["phone", "profileImage"];

// @route  GET /api/employees
// @access Private (super_admin, hr) - employees can only view via /me handled separately
const getEmployees = async (req, res) => {
  try {
    const {
      search,
      department,
      role,
      status,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (department) query.department = department;
    if (role) query.role = role;
    if (status) query.status = status;

    const allowedSortFields = ["name", "joiningDate", "createdAt", "salary"];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const sortDirection = sortOrder === "asc" ? 1 : -1;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 10, 1);
    const skip = (pageNum - 1) * limitNum;

    const [employees, total] = await Promise.all([
      Employee.find(query)
        .populate("reportingManager", "name employeeId designation")
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(limitNum),
      Employee.countDocuments(query),
    ]);

    res.status(200).json({
      employees,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching employees", error: error.message });
  }
};

// @route  GET /api/employees/:id
// @access Private
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    // Employees can only view their own profile
    if (req.user.role === "employee" && req.user._id.toString() !== id) {
      return res.status(403).json({ message: "You can only view your own profile" });
    }

    const employee = await Employee.findById(id).populate(
      "reportingManager",
      "name employeeId designation"
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({ employee });
  } catch (error) {
    res.status(500).json({ message: "Error fetching employee", error: error.message });
  }
};

// @route  POST /api/employees
// @access Private (super_admin, hr)
const createEmployee = async (req, res) => {
  try {
    const {
      employeeId,
      name,
      email,
      phone,
      password,
      department,
      designation,
      salary,
      joiningDate,
      status,
      role,
      reportingManager,
      profileImage,
    } = req.body;

    // Only super_admin can create another super_admin
    if (role === "super_admin" && req.user.role !== "super_admin") {
      return res.status(403).json({ message: "Only Super Admin can assign the Super Admin role" });
    }

    const existingEmail = await Employee.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({ message: "An employee with this email already exists" });
    }

    const existingId = await Employee.findOne({ employeeId });
    if (existingId) {
      return res.status(409).json({ message: "This Employee ID is already in use" });
    }

    if (reportingManager) {
      if (!mongoose.Types.ObjectId.isValid(reportingManager)) {
        return res.status(400).json({ message: "Invalid reporting manager ID" });
      }
      const managerExists = await Employee.findById(reportingManager);
      if (!managerExists) {
        return res.status(404).json({ message: "Reporting manager not found" });
      }
    }

    const employee = await Employee.create({
      employeeId,
      name,
      email,
      phone,
      password,
      department,
      designation,
      salary,
      joiningDate,
      status: status || "active",
      role: role || "employee",
      reportingManager: reportingManager || null,
      profileImage: profileImage || "",
    });

    res.status(201).json({ message: "Employee created successfully", employee });
  } catch (error) {
    res.status(500).json({ message: "Error creating employee", error: error.message });
  }
};

// @route  PUT /api/employees/:id
// @access Private (super_admin, hr full; employee limited to own profile)
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    let updates = { ...req.body };
    delete updates.password; // password change should go through a dedicated flow

    if (req.user.role === "employee") {
      // Employees may only edit their own profile, and only limited fields
      if (req.user._id.toString() !== id) {
        return res.status(403).json({ message: "You can only edit your own profile" });
      }
      const filteredUpdates = {};
      EMPLOYEE_EDITABLE_FIELDS.forEach((field) => {
        if (updates[field] !== undefined) filteredUpdates[field] = updates[field];
      });
      updates = filteredUpdates;
    }

    if (req.user.role === "hr") {
      // HR cannot assign/change the Super Admin role
      if (updates.role === "super_admin") {
        return res.status(403).json({ message: "HR cannot assign the Super Admin role" });
      }
      if (employee.role === "super_admin") {
        return res.status(403).json({ message: "HR cannot modify a Super Admin's profile" });
      }
    }

    if (updates.email) {
      const emailOwner = await Employee.findOne({ email: updates.email, _id: { $ne: id } });
      if (emailOwner) {
        return res.status(409).json({ message: "Another employee already uses this email" });
      }
    }

    // Prevent circular reporting when manager is being changed
    if (updates.reportingManager) {
      if (!mongoose.Types.ObjectId.isValid(updates.reportingManager)) {
        return res.status(400).json({ message: "Invalid reporting manager ID" });
      }
      if (updates.reportingManager === id) {
        return res.status(400).json({ message: "An employee cannot report to themselves" });
      }
      const wouldCreateCycle = await isCircularReporting(id, updates.reportingManager);
      if (wouldCreateCycle) {
        return res.status(400).json({ message: "This assignment would create a circular reporting structure" });
      }
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("reportingManager", "name employeeId designation");

    res.status(200).json({ message: "Employee updated successfully", employee: updatedEmployee });
  } catch (error) {
    res.status(500).json({ message: "Error updating employee", error: error.message });
  }
};

// @route  DELETE /api/employees/:id
// @access Private (super_admin only)
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    if (req.user._id.toString() === id) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Reassign anyone who reported to this employee up to their manager (avoid orphaned chains)
    await Employee.updateMany(
      { reportingManager: id },
      { reportingManager: employee.reportingManager || null }
    );

    await Employee.findByIdAndDelete(id);

    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting employee", error: error.message });
  }
};

// @route  GET /api/employees/dashboard/stats
// @access Private (super_admin, hr)
const getDashboardStats = async (req, res) => {
  try {
    const [totalEmployees, activeEmployees, inactiveEmployees, departmentCounts] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: "active" }),
      Employee.countDocuments({ status: "inactive" }),
      Employee.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.status(200).json({
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
      departmentCount: departmentCounts.length,
      departmentBreakdown: departmentCounts.map((d) => ({ department: d._id, count: d.count })),
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching dashboard stats", error: error.message });
  }
};

// Helper: checks whether setting `newManagerId` as the manager of `employeeId`
// would create a cycle in the reporting chain.
const isCircularReporting = async (employeeId, newManagerId) => {
  let currentId = newManagerId;
  const visited = new Set();

  while (currentId) {
    if (currentId.toString() === employeeId.toString()) return true;
    if (visited.has(currentId.toString())) break; // already-corrupt chain, stop
    visited.add(currentId.toString());

    const manager = await Employee.findById(currentId).select("reportingManager");
    if (!manager || !manager.reportingManager) break;
    currentId = manager.reportingManager;
  }

  return false;
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getDashboardStats,
  isCircularReporting,
};
