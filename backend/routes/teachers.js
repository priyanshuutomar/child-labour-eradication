const router  = require("express").Router();
const Teacher = require("../models/Teacher");

// POST /api/teachers  — Register a teacher
router.post("/", async (req, res, next) => {
  try {
    const { name, subject, identityCard } = req.body;
    if (!name || !subject || !identityCard)
      return res.status(400).json({ message: "name, subject, and identityCard are required." });

    const teacher = new Teacher(req.body);
    await teacher.save();
    res.status(201).json({ message: "Teacher assigned successfully.", teacher });
  } catch (err) {
    next(err);
  }
});

// GET /api/teachers
router.get("/", async (req, res, next) => {
  try {
    const { schoolId, state, district, status = "active", search } = req.query;
    const filter = {};
    if (schoolId) filter.schoolId = schoolId;
    if (state)    filter.state    = new RegExp(state, "i");
    if (district) filter.district = new RegExp(district, "i");
    if (status)   filter.status   = status;
    if (search)   filter.name     = new RegExp(search, "i");

    const teachers = await Teacher.find(filter).sort({ createdAt: -1 });
    res.json({ teachers, count: teachers.length });
  } catch (err) {
    next(err);
  }
});

// GET /api/teachers/:id
router.get("/:id", async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ message: "Teacher not found." });
    res.json({ teacher });
  } catch (err) {
    next(err);
  }
});

// PUT /api/teachers/:id
router.put("/:id", async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!teacher) return res.status(404).json({ message: "Teacher not found." });
    res.json({ message: "Teacher updated.", teacher });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/teachers/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);
    if (!teacher) return res.status(404).json({ message: "Teacher not found." });
    res.json({ message: "Teacher record deleted." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
