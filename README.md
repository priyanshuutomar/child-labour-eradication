# 🌱 Child Labour Eradication System

A full-stack production-ready web application to identify, enroll, and educate at-risk children using a data-driven system approach.

---

## 📁 Folder Structure

```
child-labour-eradication/
├── frontend/                    # React + Vite + Tailwind + Framer Motion
│   ├── src/
│   │   ├── App.jsx              # All pages + components (single-file for artifact)
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Tailwind base
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── backend/                     # Node.js + Express + MongoDB
    ├── routes/
    │   ├── auth.js              # JWT login
    │   ├── students.js          # Student CRUD + fee calculation
    │   ├── teachers.js          # Teacher CRUD
    │   ├── families.js          # Family data
    │   ├── schools.js           # School data aggregation
    │   ├── education.js         # Results + reward/punishment logic
    │   └── admin.js             # Admin stats + rules (protected)
    ├── server.js                # Express app entry
    ├── package.json
    └── .env.example
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

---

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
# Create .env with:  VITE_API_URL=http://localhost:5000/api
npm run dev
```

---

## 🌐 API Endpoints

| Method | Endpoint                         | Description                        | Auth  |
|--------|----------------------------------|------------------------------------|-------|
| POST   | /api/auth/login                  | Admin login → JWT token            | No    |
| POST   | /api/students                    | Admit student (auto fee calc)      | No    |
| GET    | /api/students                    | List students (filter by location) | No    |
| PUT    | /api/students/:id/marks          | Update student exam marks          | No    |
| POST   | /api/teachers                    | Register teacher                   | No    |
| GET    | /api/teachers                    | List teachers                      | No    |
| POST   | /api/families                    | Register family                    | No    |
| GET    | /api/families                    | List families by location          | No    |
| GET    | /api/schools/:schoolId           | School data (students/teachers)    | No    |
| POST   | /api/education/results           | Save results + process rewards     | No    |
| GET    | /api/admin/stats                 | Dashboard statistics               | Admin |
| PUT    | /api/admin/rules                 | Update system rules                | Admin |

---

## 💰 Fee Calculation Logic

| Income Range    | Category     | Fees         |
|----------------|--------------|--------------|
| < ₹1,50,000    | Poor         | ₹0 (Free)    |
| ₹1.5L – ₹5L    | Middle Class | 30–70%       |
| > ₹5,00,000    | Rich         | 100% (₹12K) |

---

## 🎁 Reward Logic (Server-Side Only)

- **Poor students**: ₹500 per passed exam (≥60 marks)
- **Poor topper** (avg ≥85): Extra ₹2,000 + recognition
- **Non-poor topper**: Recognition only

## ⚠️ Teacher Performance Logic

- 90%+ students score ≥70% → Performance bonus
- 50%+ students score <60% → Teacher removed from DB
- Low performance (<60% above 70) → Warning + salary reduction

---

## 🚢 Deployment

### Frontend → Vercel
```bash
cd frontend && npm run build
# Deploy /dist to Vercel
# Set env: VITE_API_URL=https://your-backend.onrender.com/api
```

### Backend → Render
- Connect GitHub repo
- Set env vars: MONGO_URI, JWT_SECRET, FRONTEND_URL
- Build command: `npm install`
- Start command: `node server.js`

### Database → MongoDB Atlas
- Create free M0 cluster
- Whitelist 0.0.0.0/0 for Render/Railway IPs
- Copy connection string to MONGO_URI

---

## 🔐 Admin Login

Default credentials:
- Username: `admin`
- Password: `admin123`

> ⚠️ Change the password hash in `routes/auth.js` before production deployment.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express.js, Mongoose
- **Database**: MongoDB Atlas
- **Auth**: JWT + bcryptjs
- **Deployment**: Vercel (FE) + Render (BE)
