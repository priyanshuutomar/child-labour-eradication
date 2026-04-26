const router  = require("express").Router();
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/education/results
// Body: { marks: { [studentId]: { math1, science1, english1, math2, science2, english2 } } }
//
// ⚠️  REWARD & PUNISHMENT LOGIC IS SERVER-SIDE ONLY.
//      It is never exposed directly in the UI responses.
// ─────────────────────────────────────────────────────────────────────────────
router.post("/results", async (req, res, next) => {
  try {
    const { marks } = req.body;
    if (!marks || typeof marks !== "object")
      return res.status(400).json({ message: "marks object is required." });

    const updates           = [];
    const schoolStudentMap  = {}; // { schoolId: [avgScore, ...] }

    // ── 1. Save marks + compute rewards per student ───────────────────────────
    for (const [studentId, examMarks] of Object.entries(marks)) {
      const student = await Student.findById(studentId);
      if (!student) continue;

      const scores = Object.values(examMarks)
        .map(Number)
        .filter((n) => !isNaN(n));
      const avg = scores.length
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : 0;

      // ── Reward Logic ────────────────────────────────────────────────────────
      let scholarshipAmount = 0;
      let recognitionNote   = "";
      const isTopper        = avg >= 85;

      if (student.incomeCategory === "Poor") {
        // ₹500 reward per exam where score ≥ 60
        const passedExams  = scores.filter((s) => s >= 60).length;
        scholarshipAmount  = passedExams * 500;
        if (isTopper) {
          scholarshipAmount += 2000; // extra scholarship for topper
          recognitionNote    = "⭐ Topper Scholarship Awarded";
        }
      } else if (isTopper) {
        recognitionNote = "🏆 Academic Excellence Recognition";
      }

      await Student.findByIdAndUpdate(studentId, {
        $set: {
          exams:                         examMarks,
          "rewards.scholarshipAmount":   scholarshipAmount,
          "rewards.isTopper":            isTopper,
          "rewards.recognitionNote":     recognitionNote,
        },
      });

      // Collect per-school averages for teacher evaluation
      if (student.schoolId) {
        if (!schoolStudentMap[student.schoolId]) schoolStudentMap[student.schoolId] = [];
        schoolStudentMap[student.schoolId].push(avg);
      }

      updates.push({ studentId, avg: Math.round(avg), isTopper, scholarshipAmount });
    }

    // ── 2. Teacher performance evaluation (per school) ────────────────────────
    for (const [schoolId, avgs] of Object.entries(schoolStudentMap)) {
      const total       = avgs.length;
      const above70Pct  = total > 0 ? avgs.filter((a) => a >= 70).length / total : 0;
      const below60Pct  = total > 0 ? avgs.filter((a) => a <  60).length / total : 0;

      const teachers = await Teacher.find({ schoolId, status: "active" });

      for (const teacher of teachers) {
        if (above70Pct >= 0.9) {
          // 90%+ students ≥70%  → performance bonus
          await Teacher.findByIdAndUpdate(teacher._id, {
            $inc: { performanceScore: 10 },
          });
        } else if (below60Pct >= 0.5) {
          // 50%+ students <60%  → remove teacher
          await Teacher.findByIdAndUpdate(teacher._id, {
            $set: { status: "removed" },
          });
        } else if (above70Pct < 0.6) {
          // Low performance     → warning + score reduction
          await Teacher.findByIdAndUpdate(teacher._id, {
            $set: { status: "warned" },
            $inc: { performanceScore: -10 },
          });
        }
      }
    }

    res.json({
      message: "Results saved and incentive processing complete.",
      processedStudents: updates.length,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/education/results/:schoolId  — View results for a school
router.get("/results/:schoolId", async (req, res, next) => {
  try {
    const students = await Student.find({ schoolId: req.params.schoolId })
      .select("name class incomeCategory exams rewards calculatedFees")
      .sort({ "rewards.isTopper": -1, name: 1 });
    res.json({ students, count: students.length });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
