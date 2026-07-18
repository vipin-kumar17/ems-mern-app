const mongoose = require("mongoose");
const Employee = require("../models/Employee");
const { isCircularReporting } = require("./employeeController");

// @route  GET /api/organization/tree
// @access Private
// Builds a nested tree starting from the top-level employee(s) (no reportingManager)
const getOrganizationTree = async (req, res) => {
  try {
    const allEmployees = await Employee.find().select(
      "name employeeId designation department status reportingManager profileImage"
    );

    const employeeMap = {};
    allEmployees.forEach((emp) => {
      employeeMap[emp._id.toString()] = { ...emp.toObject(), children: [] };
    });

    const tree = [];

    allEmployees.forEach((emp) => {
      const node = employeeMap[emp._id.toString()];
      if (emp.reportingManager && employeeMap[emp.reportingManager.toString()]) {
        employeeMap[emp.reportingManager.toString()].children.push(node);
      } else {
        tree.push(node);
      }
    });

    res.status(200).json({ tree });
  } catch (error) {
    res.status(500).json({ message: "Error building organization tree", error: error.message });
  }
};

// @route  GET /api/employees/:id/reportees
// @access Private
const getDirectReportees = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const reportees = await Employee.find({ reportingManager: id }).select(
      "name employeeId designation department status profileImage"
    );

    res.status(200).json({ reportees, count: reportees.length });
  } catch (error) {
    res.status(500).json({ message: "Error fetching reportees", error: error.message });
  }
};

// @route  PATCH /api/employees/:id/manager
// @access Private (super_admin, hr)
const assignManager = async (req, res) => {
  try {
    const { id } = req.params;
    const { managerId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Allow un-assigning a manager
    if (!managerId) {
      employee.reportingManager = null;
      await employee.save();
      return res.status(200).json({ message: "Reporting manager removed", employee });
    }

    if (!mongoose.Types.ObjectId.isValid(managerId)) {
      return res.status(400).json({ message: "Invalid manager ID" });
    }

    if (managerId === id) {
      return res.status(400).json({ message: "An employee cannot report to themselves" });
    }

    const manager = await Employee.findById(managerId);
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    const wouldCreateCycle = await isCircularReporting(id, managerId);
    if (wouldCreateCycle) {
      return res.status(400).json({ message: "This assignment would create a circular reporting structure" });
    }

    employee.reportingManager = managerId;
    await employee.save();

    const populated = await Employee.findById(id).populate(
      "reportingManager",
      "name employeeId designation"
    );

    res.status(200).json({ message: "Reporting manager assigned successfully", employee: populated });
  } catch (error) {
    res.status(500).json({ message: "Error assigning manager", error: error.message });
  }
};

module.exports = { getOrganizationTree, getDirectReportees, assignManager };
