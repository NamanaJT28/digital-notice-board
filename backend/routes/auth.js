const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Department = require("../models/Department");
const { protect } = require("../middleware/auth");

const signToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

// GET /api/auth/setup-status -> tells the register page whether the first Admin account is still needed
router.get("/setup-status", async (req, res) => {
  res.json({ needsAdmin: !(await User.exists({ role: "admin" })) });
});

// POST /api/auth/register  -> saves whatever the person typed into MongoDB
//   student: { name, email, password, department, semester, usn (optional) }
//   teacher: { name, email, password, department }
//   hod:     { name, email, password, department }
//   admin:   { name, email, password }   (only allowed while NO admin exists yet)
router.post("/register", async (req, res) => {
  try {
    const { name, email, usn, password, role, department, semester } = req.body;

    if (!name || !name.trim()) return res.status(400).json({ message: "Name is required" });
    if (!password || password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
    if (!["student", "teacher", "hod", "admin"].includes(role)) return res.status(400).json({ message: "Choose a valid role" });
    if (role !== "admin") return res.status(400).json({ message: "Students register from the student form. Teachers and HODs are created by the Principal/Admin." });

    if (role === "admin" && (await User.exists({ role: "admin" }))) {
      return res.status(403).json({ message: "An admin already exists. Ask the admin to create your account." });
    }
    if (!(email && email.trim())) return res.status(400).json({ message: "Email is required" });
    if (role === "student" && !(Number(semester) >= 1 && Number(semester) <= 8)) {
      return res.status(400).json({ message: "Select your semester (1 to 8)" });
    }
    if (role !== "admin") {
      if (!department) return res.status(400).json({ message: "Select your department" });
      if (!(await Department.exists({ _id: department }))) return res.status(400).json({ message: "Department not found" });
    }

    const user = await User.create({
      name: name.trim(),
      email: email && email.trim() ? email.trim().toLowerCase() : undefined,
      usn: usn && usn.trim() ? usn.trim().toUpperCase() : undefined,
      password: await bcrypt.hash(password, 10),
      role,
      department: role === "admin" ? undefined : department,
      semester: role === "student" && semester ? Number(semester) : undefined,
      canPublishCollegeWide: false, // an admin can grant this to a HOD later
    });

    await user.populate("department");
    res.status(201).json({ token: signToken(user), user: user.toSafeJSON() });
  } catch (e) {
    res.status(400).json({ message: e.code === 11000 ? "This Email or USN is already registered" : e.message });
  }
});

// POST /api/auth/register-student -> the SERVER sets role = "student" and status = "pending" (the browser cannot change them)
router.post("/register-student", async (req, res) => {
  try {
    const { name, email, usn, password, department, semester } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: "Name is required" });
    if (!email || !email.trim()) return res.status(400).json({ message: "Email is required" });
    if (!password || password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
    if (!department) return res.status(400).json({ message: "Select your branch" });
    if (!(await Department.exists({ _id: department }))) return res.status(400).json({ message: "Branch not found" });
    const sem = Number(semester);
    if (!(Number.isInteger(sem) && sem >= 1 && sem <= 8)) return res.status(400).json({ message: "Select your semester (1 to 8)" });

    await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      usn: usn && usn.trim() ? usn.trim().toUpperCase() : undefined,
      password: await bcrypt.hash(password, 10),
      role: "student",
      status: "pending",
      department,
      semester: sem,
    });
    res.status(201).json({ message: "Registration submitted. You can log in after the Principal/Admin approves your account." });
  } catch (e) {
    res.status(400).json({ message: e.code === 11000 ? "This Email or USN is already registered" : e.message });
  }
});

// POST /api/auth/login  { identifier: email, password, role: "admin" | "hod" | "student" }
router.post("/login", async (req, res) => {
  const { identifier, password, role } = req.body;
  if (!identifier || !password) return res.status(400).json({ message: "Enter USN/Email and password" });

  const id = identifier.trim();
  const user = await User.findOne(
    id.includes("@") ? { email: id.toLowerCase() } : { usn: id.toUpperCase() }
  ).populate("department");

  if (!user || !user.isActive || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  const staffRoles = ["admin", "hod", "teacher"];
  const wrongTab = role === "staff" ? !staffRoles.includes(user.role) : role && user.role !== role;
  if (wrongTab) {
    const names = { admin: "Principal", hod: "HOD", teacher: "Teacher", student: "Student", staff: "Admin / Staff" };
    return res.status(403).json({ message: `This account is not a ${names[role]} account. Choose the correct login tab.` });
  }

  if (user.role === "student" && user.status === "pending") {
    return res.status(403).json({ message: "Your registration is pending. Please wait for the Principal/Admin to approve your account." });
  }
  if (user.role === "student" && user.status === "rejected") {
    return res.status(403).json({ message: "Your registration was rejected by the Principal/Admin. Please contact the college office." });
  }

  res.json({ token: signToken(user), user: user.toSafeJSON() });
});

// GET /api/auth/me
router.get("/me", protect, (req, res) => res.json(req.user.toSafeJSON()));

module.exports = router;
