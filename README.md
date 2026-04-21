# EduPulse — Student Feedback Review System

A full-stack web application built with **React.js**, **Express.js**, and **MongoDB**.

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React.js (Hooks, functional)      |
| Backend    | Node.js + Express.js              |
| Database   | MongoDB + Mongoose ODM            |
| Styling    | Inline CSS (no deps)              |
| Fonts      | Google Fonts (Sora + DM Sans)     |

---

## Project Structure

```
/
├── backend/
│   ├── server.js          # Express API + Mongoose models
│   └── package.json
│
└── frontend/
    ├── src/
    │   └── App.jsx        # Full React app
    ├── public/
    └── package.json
```

---

## MongoDB Schemas

### Course
```js
{
  name: String,         // "Data Structures & Algorithms"
  code: String,         // "CS301"  (unique)
  instructor: String,   // "Dr. Sarah Chen"
  department: String,   // "Computer Science"
  semester: String,     // "Fall 2024"
  description: String,
  createdAt: Date
}
```

### Feedback
```js
{
  courseId: ObjectId,   // ref → Course
  studentName: String,  // "Anonymous" by default
  isAnonymous: Boolean,
  ratings: {
    teaching:   Number (1–5),
    content:    Number (1–5),
    difficulty: Number (1–5),
    resources:  Number (1–5),
    overall:    Number (1–5)
  },
  comment:  String (max 1000 chars),
  tags:     [String],
  helpful:  Number,
  createdAt: Date
}
```

---

## API Endpoints

### Courses
| Method | Endpoint            | Description                      |
|--------|---------------------|----------------------------------|
| GET    | /api/courses        | List all (filter: dept, search)  |
| POST   | /api/courses        | Create course                    |
| GET    | /api/courses/:id    | Detail + feedbacks + avg ratings |
| DELETE | /api/courses/:id    | Delete course + its feedbacks    |

### Feedback
| Method | Endpoint                  | Description         |
|--------|---------------------------|---------------------|
| GET    | /api/feedback?courseId=X  | Get feedback list   |
| POST   | /api/feedback             | Submit new review   |
| PATCH  | /api/feedback/:id/helpful | Upvote helpful      |
| DELETE | /api/feedback/:id         | Delete review       |

### Utility
| Method | Endpoint    | Description              |
|--------|-------------|--------------------------|
| GET    | /api/stats  | Dashboard stats          |
| POST   | /api/seed   | Seed sample data         |

---

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
# Start MongoDB first (local or Atlas URI in .env)
MONGO_URI=mongodb://localhost:27017/feedbackdb node server.js
```

### 2. Frontend

```bash
cd frontend
npx create-react-app .   # or use Vite
# Replace src/App.jsx with the provided App.jsx
npm start
```

### 3. Seed Sample Data

```bash
curl -X POST http://localhost:5000/api/seed
```

---

## Environment Variables

```env
# backend/.env
MONGO_URI=mongodb://localhost:27017/feedbackdb
PORT=5000
```

---

## Features

- 📊 **Dashboard** — Live stats: total courses, reviews, departments, avg rating
- 📚 **Course Management** — Add / delete / search / filter courses
- ⭐ **Star Ratings** — 5 rating dimensions per review
- 🎭 **Anonymous Reviews** — Students can post anonymously
- 🏷️ **Tags** — Engaging, challenging, practical, etc.
- 👍 **Helpful Votes** — Mark reviews as helpful
- 📈 **Rating Bars** — Visual breakdown per dimension
- 🔍 **Search & Filter** — By name, code, instructor, department

---

## Screenshots

> Dashboard → Courses → Course Detail → Write Review

The app uses a dark slate theme with indigo/emerald accents, Sora display font,
and smooth transitions throughout.
