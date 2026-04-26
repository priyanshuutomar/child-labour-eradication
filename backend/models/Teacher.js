const mongoose = require("mongoose");

const TeacherSchema = new mongoose.Schema(
  {
    name:             { type: String, required: [true, "Name is required"], trim: true },
    subject:          { type: String, required: [true, "Subject is required"], trim: true },
    identityCard:     { type: String, required: [true, "Identity card is required"], unique: true, trim: true },
    income:           { type: Number, min: 0 },
    schoolId:         { type: String, trim: true },
    state:            { type: String, trim: true },
    district:         { type: String, trim: true },
    tehsil:           { type: String, trim: true },
    village:          { type: String, trim: true },
    performanceScore: { type: Number, default: 100, min: 0, max: 200 },
    status:           { type: String, enum: ["active", "warned", "removed"], default: "active" },
  },
  { timestamps: true }
);

TeacherSchema.index({ schoolId: 1 });
TeacherSchema.index({ identityCard: 1 });

module.exports = mongoose.models.Teacher || mongoose.model("Teacher", TeacherSchema);
