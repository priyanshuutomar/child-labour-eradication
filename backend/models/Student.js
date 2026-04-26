const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema(
  {
    name:           { type: String, required: [true, "Name is required"], trim: true },
    class:          { type: String, trim: true },
    identityCard:   { type: String, required: [true, "Identity card is required"], unique: true, trim: true },
    familyIncome:   { type: Number, required: [true, "Family income is required"], min: 0 },
    bankAccount:    { type: String, trim: true },
    schoolId:       { type: String, trim: true },
    state:          { type: String, trim: true },
    district:       { type: String, trim: true },
    tehsil:         { type: String, trim: true },
    village:        { type: String, trim: true },
    calculatedFees: { type: Number, default: 0 },
    incomeCategory: { type: String, enum: ["Poor", "Middle Class", "Rich"] },
    exams: {
      math1:    { type: Number, min: 0, max: 100 },
      science1: { type: Number, min: 0, max: 100 },
      english1: { type: Number, min: 0, max: 100 },
      math2:    { type: Number, min: 0, max: 100 },
      science2: { type: Number, min: 0, max: 100 },
      english2: { type: Number, min: 0, max: 100 },
    },
    rewards: {
      scholarshipAmount: { type: Number, default: 0 },
      isTopper:          { type: Boolean, default: false },
      recognitionNote:   { type: String },
    },
  },
  { timestamps: true }
);

StudentSchema.index({ schoolId: 1, state: 1, district: 1 });
StudentSchema.index({ identityCard: 1 });

module.exports = mongoose.models.Student || mongoose.model("Student", StudentSchema);
