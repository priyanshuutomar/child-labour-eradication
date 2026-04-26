const mongoose = require("mongoose");

const FamilySchema = new mongoose.Schema(
  {
    headName:       { type: String, required: [true, "Head name is required"], trim: true },
    identityCard:   { type: String, required: [true, "Identity card is required"], unique: true, trim: true },
    memberCount:    { type: Number, default: 1, min: 1 },
    annualIncome:   { type: Number, required: [true, "Annual income is required"], min: 0 },
    incomeCategory: { type: String, enum: ["Poor", "Middle Class", "Rich"] },
    bankAccount:    { type: String, trim: true },
    state:          { type: String, trim: true },
    district:       { type: String, trim: true },
    tehsil:         { type: String, trim: true },
    village:        { type: String, trim: true },
  },
  { timestamps: true }
);

FamilySchema.index({ state: 1, district: 1 });
FamilySchema.index({ identityCard: 1 });

module.exports = mongoose.models.Family || mongoose.model("Family", FamilySchema);
