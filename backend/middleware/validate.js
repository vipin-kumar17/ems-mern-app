const validator = require("validator");

// Validates the payload for creating/updating an employee.
// isUpdate = true relaxes "required" checks since PUT may send partial data.
const validateEmployee = (req, res, next) => {
  const body = req.body;
  const errors = [];
  const isUpdate = req.method === "PUT" || req.method === "PATCH";

  const required = (field, label) => {
    if (!isUpdate && (body[field] === undefined || body[field] === null || body[field] === "")) {
      errors.push(`${label} is required`);
    }
  };

  required("name", "Name");
  required("email", "Email");
  required("phone", "Phone");
  required("department", "Department");
  required("designation", "Designation");
  required("salary", "Salary");
  required("joiningDate", "Joining date");

  if (body.email !== undefined && !validator.isEmail(String(body.email))) {
    errors.push("Please provide a valid email address");
  }

  if (body.phone !== undefined && !/^[0-9]{10}$/.test(String(body.phone))) {
    errors.push("Phone number must be exactly 10 digits");
  }

  if (body.salary !== undefined) {
    const salaryNum = Number(body.salary);
    if (Number.isNaN(salaryNum) || salaryNum < 0) {
      errors.push("Salary must be a valid non-negative number");
    }
  }

  if (body.status !== undefined && !["active", "inactive"].includes(body.status)) {
    errors.push("Status must be either 'active' or 'inactive'");
  }

  if (body.role !== undefined && !["super_admin", "hr", "employee"].includes(body.role)) {
    errors.push("Role must be one of: super_admin, hr, employee");
  }

  if (body.joiningDate !== undefined && Number.isNaN(Date.parse(body.joiningDate))) {
    errors.push("Joining date must be a valid date");
  }

  if (!isUpdate && (!body.password || String(body.password).length < 6)) {
    errors.push("Password must be at least 6 characters");
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !validator.isEmail(String(email))) {
    errors.push("Please provide a valid email");
  }
  if (!password) {
    errors.push("Password is required");
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  next();
};

module.exports = { validateEmployee, validateLogin };
