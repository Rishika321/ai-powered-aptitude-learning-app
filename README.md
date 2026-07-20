# 🚀 QuizMania – AI-Powered Aptitude Learning Platform
[![Frontend Deployment](https://img.shields.io/badge/Frontend-Vercel-black)](https://ai-powered-aptitude-learning-app-l6.vercel.app/)
[![Backend Deployment](https://img.shields.io/badge/Backend-Render-purple)](https://ai-powered-aptitude-learning-app.onrender.com/)

An intelligent full-stack aptitude learning platform that combines adaptive learning, AI-powered assistance, and real-time performance analytics to help students prepare for competitive exams more effectively.

QuizMania offers a seamless learning experience through personalized practice sessions, AI-generated questions, adaptive recommendations, and an intuitive admin dashboard for managing educational content.

---

## 🌐 Live Deployment

🚀 QuizMania is deployed and available online.

### Frontend (Vercel)
🔗 https://ai-powered-aptitude-learning-app-l6.vercel.app/

### Backend API (Render)
🔗 https://ai-powered-aptitude-learning-app.onrender.com/

### API Documentation (Swagger)
🔗 https://ai-powered-aptitude-learning-app.onrender.com/api-docs

---

## 📌 Features

### 👨‍🎓 Student Features

- Secure User Authentication
- Personalized Onboarding
- Practice Mode
- Timed Mock Tests
- AI-Generated Study Plans
- AI Answer Evaluation
- Adaptive Question Recommendations
- Mastery Tracking
- Spaced Repetition Learning
- Performance Analytics
- Leaderboard
- Daily Learning Streaks
- Dark Mode
- Responsive User Interface

### 👨‍💼 Admin Features

- Dashboard Analytics
- Topic & Subtopic Management
- AI Question Generation
- Question Approval Workflow
- User Management
- Question Bank Management
- AI Audit Logs
- Content Moderation

---

# 🤖 AI Capabilities

- AI-powered Question Generation
- AI Answer Evaluation
- Personalized Study Plans
- Adaptive Learning Recommendations
- Smart Mastery Tracking
- AI Output Validation
- AI Request Caching
- AI Audit Logging

---

# 🛠️ Tech Stack

## Frontend

- React.js
- Vite
- React Router
- Axios
- Context API
- CSS

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Nodemailer
- Swagger API Documentation
- Helmet
- Express Rate Limit

## AI

- Google Gemini API

---

# 📂 Project Structure

```text
QuizMania/
│
├── frontend/                 # React + Vite Application
│   ├── src/
│   ├── public/
│   └── README.md
│
├── backend/                  # Express REST API
│   ├── src/
│   ├── scripts/
│   ├── .env.example
│   └── README.md
│
└── README.md
```

---

# 🚀 Getting Started

## Clone the Repository

```bash
git clone https://github.com/Rishika321/ai-powered-aptitude-learning-app.git

cd ai-powered-aptitude-learning-app
```

---

## Backend Setup

```bash
cd backend

npm install

cp .env.example .env
```

Configure your environment variables.

Create the Super Admin:

```bash
npm run seed:superadmin
```

(Optional) Seed initial content:

```bash
npm run seed:content
```

Run the backend:

```bash
npm run dev
```

Backend:

```
http://localhost:5000
```

Swagger Documentation:

```
http://localhost:5000/api-docs
```

---

## Frontend Setup

```bash
cd frontend

npm install

cp .env.example .env

npm run dev
```

Frontend:

```
http://localhost:3000
```

---

# 🔐 Environment Variables

The backend requires the following variables:

- PORT
- MONGO_URI
- JWT_SECRET
- GEMINI_API_KEY
- GEMINI_MODEL
- CLIENT_URLS
- SUPER_ADMIN_EMAIL
- SUPER_ADMIN_PASSWORD
- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASS

---

# 📊 Modules

### Student Module

- Authentication
- Practice
- Mock Tests
- Recommendations
- Dashboard
- Analytics
- Profile
- Leaderboard

### Admin Module

- Dashboard
- User Management
- Topic Management
- Question Management
- AI Question Generator
- AI Logs

---

# 🔒 Security

- JWT Authentication
- Password Hashing (bcrypt)
- Role-Based Authorization
- Helmet Security
- CORS Protection
- API Rate Limiting
- AI Rate Limiting
- Environment Variable Protection

---



# 🌱 Future Enhancements

- Mobile Application
- AI Chatbot Tutor
- Gamification & Achievements
- Voice-Based Quiz
- Email Notifications
- Real-Time Multiplayer Quiz
- Certificate Generation

---

# 🤝 Contributors

| Contributor | Role |
|-------------|------|
| **Rishika Raina** | Backend Development (Node.js, Express.js, MongoDB, REST APIs, Authentication, AI Integration, Analytics) |
| **Sonia Sharma** | Frontend Development (React.js, Vite, UI/UX, Dashboard, Student Portal, Admin Interface) |

---

# 📄 License

This project is licensed under the **MIT License**.


