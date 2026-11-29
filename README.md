# 🧭 PathPilot - One-Stop Career & Education Advisor

PathPilot is an intelligent career guidance and education advisor designed for college students and early-career learners. It provides personalized career recommendations, skill gap analysis, interactive milestone roadmaps, curated learning resources, and career aptitude assessments.

---

## 🚀 Features

- **Personalized Career Matching**: AI-assisted career recommendations based on student skills, education, and interests.
- **Skill Gap Analysis**: Compare current proficiencies against industry-demanded competencies.
- **Dynamic Learning Roadmaps**: Phased, actionable milestones with progress tracking.
- **Curated Learning Resources**: High-quality courses, documentation, and certifications.
- **Career Aptitude Assessment**: 16-question diagnostic covering analytical, logical, creative, and domain strengths.
- **Dual Database Architecture**: Native MongoDB support with MongoDB Compass compatibility, with built-in zero-dependency fallback.
- **Admin Dashboard**: Analytics, student registry, and career/resource catalog management.

---

## 💻 Running Locally

### Prerequisites
- Node.js 18+ or 20+
- (Optional, recommended) [MongoDB Community Server](https://www.mongodb.com/try/download/community) & [MongoDB Compass](https://www.mongodb.com/try/download/compass)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd pathpilot
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```env
   # Set to connect with MongoDB & MongoDB Compass
   MONGODB_URI="mongodb://localhost:27017/pathpilot"
   JWT_SECRET="pathpilot-secure-dev-secret-key-2026"
   GEMINI_API_KEY="" # Optional: for Google Gemini AI features
   ```

4. **Seed Database (for MongoDB):**
   ```bash
   npm run seed:mongo
   ```

5. **Start Dev Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🍃 MongoDB & MongoDB Compass

For full step-by-step instructions on connecting to MongoDB and inspecting all collections via MongoDB Compass GUI, see [MONGODB_SETUP.md](./MONGODB_SETUP.md).

Quick Compass connection string:
```text
mongodb://localhost:27017
```

---

## 👤 Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Student** | `student@pathpilot.dev` | `student123` |
| **Admin** | `admin@pathpilot.dev` | `admin123` |
