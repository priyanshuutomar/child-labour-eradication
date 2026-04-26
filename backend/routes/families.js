const router = require("express").Router();
const Family = require("../models/Family");

function getCategory(income) {
  const inc = parseFloat(income);
  if (inc < 150000)  return "Poor";
  if (inc <= 500000) return "Middle Class";
  return "Rich";
}

// POST /api/families  — Register a family
router.post("/", async (req, res, next) => {
  try {
    const { headName, identityCard, annualIncome } = req.body;
    if (!headName || !identityCard || annualIncome === undefined)
      return res.status(400).json({ message: "headName, identityCard, and annualIncome are required." });

    const family = new Family({
      ...req.body,
      incomeCategory: getCategory(annualIncome),
    });
    await family.save();
    res.status(201).json({ message: "Family registered.", family });
  } catch (err) {
    next(err);
  }
});

// GET /api/families  — List with location filters
router.get("/", async (req, res, next) => {
  try {
    const { state, district, tehsil, search, page = 1, limit = 100 } = req.query;
    const filter = {};
    if (state)    filter.state    = new RegExp(state, "i");
    if (district) filter.district = new RegExp(district, "i");
    if (tehsil)   filter.tehsil   = new RegExp(tehsil, "i");
    if (search)   filter.headName = new RegExp(search, "i");

    const skip     = (parseInt(page) - 1) * parseInt(limit);
    const families = await Family.find(filter).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 });
    const count    = await Family.countDocuments(filter);

    res.json({ families, count });
  } catch (err) {
    next(err);
  }
});

// GET /api/families/:id
router.get("/:id", async (req, res, next) => {
  try {
    const family = await Family.findById(req.params.id);
    if (!family) return res.status(404).json({ message: "Family not found." });
    res.json({ family });
  } catch (err) {
    next(err);
  }
});

// GET /api/families/verify/:identityCard  — Validate family exists (for student admission)
router.get("/verify/:identityCard", async (req, res, next) => {
  try {
    const family = await Family.findOne({ identityCard: req.params.identityCard });
    if (!family) return res.status(404).json({ found: false, message: "Family identity not found in records." });
    res.json({ found: true, family });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
