const router  = require("express").Router();
const Student = require("../models/Student");

// ─── Fee Calculation Helper ───────────────────────────────────────────────────
function calcFees(income, baseFees = 12000, poorThreshold = 150000, richThreshold = 500000) {
  const inc = parseFloat(income);
  if (inc < poorThreshold)  return { fees: 0, category: "Poor" };
  if (inc <= richThreshold) {
    const pct = 30 + ((inc - poorThreshold) / (richThreshold - poorThreshold)) * 40;
    return { fees: Math.round((pct / 100) * baseFees), category: "Middle Class" };
  }
  return { fees: baseFees, category: "Rich" };
}

// POST /api/students  — Admit a new student
router.post("/", async (req, res, next) => {
  try {
    const { name, identityCard, familyIncome } = req.body;
    if (!name || !identityCard || familyIncome === undefined)
      return res.status(400).json({ message: "name, identityCard, and familyIncome are required." });

    const { fees, category } = calcFees(familyIncome);

    const student = new Student({
      ...req.body,
      calculatedFees: fees,
      incomeCategory: category,
    });
    await student.save();
    res.status(201).json({ message: "Student admitted successfully.", student });
  } catch (err) {
    next(err);
  }
});

// GET /api/students  — List students with optional filters
router.get("/", async (req, res, next) => {
  try {
    const { schoolId, state, district, page = 1, limit = 50, search } = req.query;
    const filter = {};
    if (schoolId) filter.schoolId = schoolId;
    if (state)    filter.state    = new RegExp(state, "i");
    if (district) filter.district = new RegExp(district, "i");
    if (search)   filter.name     = new RegExp(search, "i");

    const skip     = (parseInt(page) - 1) * parseInt(limit);
    const students = await Student.find(filter).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 });
    const count    = await Student.countDocuments(filter);

    res.json({ students, count, page: parseInt(page), totalPages: Math.ceil(count / limit) });
  } catch (err) {
    next(err);
  }
});

// GET /api/students/:id
router.get("/:id", async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found." });
    res.json({ student });
  } catch (err) {
    next(err);
  }
});

// PUT /api/students/:id/marks  — Update exam marks
router.put("/:id/marks", async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: { exams: req.body } },
      { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ message: "Student not found." });
    res.json({ message: "Marks updated.", student });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/students/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found." });
    res.json({ message: "Student record deleted." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
