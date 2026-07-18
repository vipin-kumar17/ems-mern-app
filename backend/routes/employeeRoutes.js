const express = require("express");
const router = express.Router();
const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getDashboardStats,
} = require("../controllers/employeeController");
const { getDirectReportees, assignManager } = require("../controllers/organizationController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/roleCheck");
const { validateEmployee } = require("../middleware/validate");

router.use(protect); // every route below requires authentication

// Dashboard (super_admin, hr only)
router.get("/dashboard/stats", authorize("super_admin", "hr"), getDashboardStats);

// CRUD
router.get("/", authorize("super_admin", "hr"), getEmployees);
router.get("/:id", getEmployeeById); // access narrowed inside controller for "employee" role
router.post("/", authorize("super_admin", "hr"), validateEmployee, createEmployee);
router.put("/:id", validateEmployee, updateEmployee); // access narrowed inside controller
router.delete("/:id", authorize("super_admin"), deleteEmployee);

// Organizational hierarchy
router.get("/:id/reportees", getDirectReportees);
router.patch("/:id/manager", authorize("super_admin", "hr"), assignManager);

module.exports = router;
