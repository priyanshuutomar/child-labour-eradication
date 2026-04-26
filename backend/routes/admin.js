const router    = require("express").Router();
const Student   = require("../models/Student");
const Teacher   = require("../models/Teacher");
const Family    = require("../models/Family");
const AdminRule = require("../models/AdminRule");
const { protect, adminOnly } = require("../middleware/auth");

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

// ── GET /api/admin/stats  — Dashboard statistics ──────────────────────────────
router.get("/stats", async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalFamilies,
      poorStudents,
      middleStudents,
      richStudents,
      removedTeachers,
      warnedTeachers,
    ] = await Promise.all([
      Student.countDocuments(),
      Teacher.countDocuments({ status: "active" }),
      Family.countDocuments(),
      Student.countDocuments({ incomeCategory: "Poor" }),
      Student.countDocuments({ incomeCategory: "Middle Class" }),
      Student.countDocuments({ incomeCategory: "Rich" }),
      Teacher.countDocuments({ status: "removed" }),
      Teacher.countDocuments({ status: "warned" }),
    ]);

    // Pass/fail stats
    const studentsWithExams = await Student.find({
      "exams.math1": { $exists: true },
    }).select("exams");

    let passed = 0;
    let failed = 0;
    studentsWithExams.forEach((s) => {
      const scores = Object.values(s.exams?.toObject?.() || s.exams || {})
        .map(Number)
        .filter((n) => !isNaN(n));
      if (!scores.length) return;
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      avg >= 40 ? passed++ : failed++;
    });

    res.json({
      totalStudents,
      totalTeachers,
      totalFamilies,
      poorStudents,
      removedTeachers,
      warnedTeachers,
      distribution: { poor: poorStudents, middle: middleStudents, rich: richStudents },
      passFailRatio: { passed, failed },
    });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/rules  — Get current rules ─────────────────────────────────
router.get("/rules", async (req, res, next) => {
  try {
    const rules = await AdminRule.find({});
    const rulesMap = rules.reduce((acc, r) => ({ ...acc, [r.key]: r.value }), {});
    res.json({
      poorThreshold:  rulesMap.poorThreshold  || 150000,
      richThreshold:  rulesMap.richThreshold  || 500000,
      annualBaseFees: rulesMap.annualBaseFees || 12000,
      examRewardPer:  rulesMap.examRewardPer  || 500,
      topperBonus:    rulesMap.topperBonus    || 2000,
    });
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/admin/rules  — Update system rules ───────────────────────────────
router.put("/rules", async (req, res, next) => {
  try {
    const { poorThreshold, richThreshold, annualBaseFees, examRewardPer, topperBonus } = req.body;
    const updates = { poorThreshold, richThreshold, annualBaseFees, examRewardPer, topperBonus };

    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        await AdminRule.findOneAndUpdate(
          { key },
          { key, value: parseFloat(value) },
          { upsert: true, new: true }
        );
      }
    }

    res.json({ message: "Rules updated successfully.", rules: updates });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/teachers/performance  — Teacher performance report ─────────
router.get("/teachers/performance", async (req, res, next) => {
  try {
    const teachers = await Teacher.find({}).sort({ performanceScore: -1 });
    res.json({ teachers, count: teachers.length });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
