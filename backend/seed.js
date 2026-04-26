require("dotenv").config();
const mongoose = require("mongoose");

const Student = require("./models/Student");
const Teacher = require("./models/Teacher");
const Family = require("./models/Family");
const AdminRule = require("./models/AdminRule");

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log("Mongo Connected for Seeding...");

  await Student.deleteMany({});
  await Teacher.deleteMany({});
  await Family.deleteMany({});
  await AdminRule.deleteMany({});

  await AdminRule.insertMany([
    { key: "poorThreshold", value: 150000 },
    { key: "richThreshold", value: 500000 },
    { key: "annualBaseFees", value: 12000 }
  ]);

  await Family.insertMany([
    { headName: "Ramesh Kumar", identityCard: "FAM001", memberCount: 5, annualIncome: 90000, district: "Amritsar", state: "Punjab", incomeCategory: "Poor" },
    { headName: "Sohan Lal", identityCard: "FAM002", memberCount: 6, annualIncome: 130000, district: "Ludhiana", state: "Punjab", incomeCategory: "Poor" },
    { headName: "Mohan Singh", identityCard: "FAM003", memberCount: 4, annualIncome: 250000, district: "Kanpur", state: "Uttar Pradesh", incomeCategory: "Middle Class" },
    { headName: "Rajeev Sharma", identityCard: "FAM004", memberCount: 7, annualIncome: 480000, district: "Lucknow", state: "Uttar Pradesh", incomeCategory: "Middle Class" },
    { headName: "Vikas Patel", identityCard: "FAM005", memberCount: 3, annualIncome: 700000, district: "Jaipur", state: "Rajasthan", incomeCategory: "Rich" },
    { headName: "Harish Yadav", identityCard: "FAM006", memberCount: 8, annualIncome: 110000, district: "Patna", state: "Bihar", incomeCategory: "Poor" },
    { headName: "Anil Verma", identityCard: "FAM007", memberCount: 5, annualIncome: 320000, district: "Bhopal", state: "Madhya Pradesh", incomeCategory: "Middle Class" },
    { headName: "Suraj Gupta", identityCard: "FAM008", memberCount: 4, annualIncome: 620000, district: "Ahmedabad", state: "Gujarat", incomeCategory: "Rich" }
  ]);

  await Student.insertMany([
    { name: "Aman", class: "5", identityCard: "STD001", familyIncome: 90000, schoolId: "SCH-001", state: "Punjab", district: "Amritsar", incomeCategory: "Poor", calculatedFees: 0 },
    { name: "Pooja", class: "6", identityCard: "STD002", familyIncome: 130000, schoolId: "SCH-001", state: "Punjab", district: "Ludhiana", incomeCategory: "Poor", calculatedFees: 0 },
    { name: "Ritika", class: "7", identityCard: "STD003", familyIncome: 250000, schoolId: "SCH-002", state: "Uttar Pradesh", district: "Kanpur", incomeCategory: "Middle Class", calculatedFees: 4200 },
    { name: "Deepak", class: "8", identityCard: "STD004", familyIncome: 480000, schoolId: "SCH-002", state: "Uttar Pradesh", district: "Lucknow", incomeCategory: "Middle Class", calculatedFees: 8400 },
    { name: "Karan", class: "9", identityCard: "STD005", familyIncome: 700000, schoolId: "SCH-003", state: "Rajasthan", district: "Jaipur", incomeCategory: "Rich", calculatedFees: 12000 },
    { name: "Neha", class: "4", identityCard: "STD006", familyIncome: 110000, schoolId: "SCH-004", state: "Bihar", district: "Patna", incomeCategory: "Poor", calculatedFees: 0 },
    { name: "Suman", class: "10", identityCard: "STD007", familyIncome: 320000, schoolId: "SCH-005", state: "Madhya Pradesh", district: "Bhopal", incomeCategory: "Middle Class", calculatedFees: 6000 },
    { name: "Arjun", class: "11", identityCard: "STD008", familyIncome: 620000, schoolId: "SCH-006", state: "Gujarat", district: "Ahmedabad", incomeCategory: "Rich", calculatedFees: 12000 }
  ]);

  await Teacher.insertMany([
    { name: "Manoj Sir", subject: "Mathematics", identityCard: "TCH001", income: 35000, schoolId: "SCH-001", district: "Amritsar", state: "Punjab" },
    { name: "Seema Ma'am", subject: "Science", identityCard: "TCH002", income: 40000, schoolId: "SCH-002", district: "Kanpur", state: "Uttar Pradesh" },
    { name: "Ritu Ma'am", subject: "English", identityCard: "TCH003", income: 30000, schoolId: "SCH-003", district: "Jaipur", state: "Rajasthan" },
    { name: "Ajay Sir", subject: "Hindi", identityCard: "TCH004", income: 28000, schoolId: "SCH-004", district: "Patna", state: "Bihar" },
    { name: "Nitin Sir", subject: "Computer Science", identityCard: "TCH005", income: 45000, schoolId: "SCH-005", district: "Bhopal", state: "Madhya Pradesh" },
    { name: "Kavita Ma'am", subject: "Social Studies", identityCard: "TCH006", income: 33000, schoolId: "SCH-006", district: "Ahmedabad", state: "Gujarat" }
  ]);

  console.log("Demo Data Inserted Successfully");
  process.exit();
}).catch(err => {
  console.log(err);
});