const router  = require("express").Router();
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");

// GET /api/schools/:schoolId?dataType=students|teachers&state=&district=
router.get("/:schoolId", async (req, res, next) => {
  try {
    const { schoolId }             = req.params;
    const { dataType = "students", state, district } = req.query;

    const filter = { schoolId };
    if (state)    filter.state    = new RegExp(state, "i");
    if (district) filter.district = new RegExp(district, "i");

    if (dataType === "teachers") {
      const teachers = await Teacher.find({ ...filter, status: { $ne: "removed" } }).sort({ createdAt: -1 });
      return res.json({ teachers, count: teachers.length });
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });
    return res.json({ students, count: students.length });
  } catch (err) {
    next(err);
  }
});

// GET /api/schools  — List all unique school IDs
router.get("/", async (req, res, next) => {
  try {
    const schools = await Student.distinct("schoolId");
    res.json({ schools: schools.filter(Boolean), count: schools.length });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
