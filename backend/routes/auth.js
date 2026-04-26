const router  = require("express").Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");

// In production, store admins in DB and hash on registration.
// For this project, a single hardcoded admin is used.
const ADMIN = {
  username:     "admin",
  passwordHash: bcrypt.hashSync("admin123", 10),
  role:         "admin",
  name:         "System Administrator",
};

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: "Username and password are required." });

    if (username !== ADMIN.username)
      return res.status(401).json({ message: "Invalid credentials." });

    const isMatch = await bcrypt.compare(password, ADMIN.passwordHash);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials." });

    const token = jwt.sign(
      { username, role: ADMIN.role, name: ADMIN.name },
      process.env.JWT_SECRET || "secret_key_change_me",
      { expiresIn: "8h" }
    );

    res.json({ token, role: ADMIN.role, name: ADMIN.name, username });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
