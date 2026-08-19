# 🛡️ CYBER DEFENDER
### *“Learn. Detect. Defend.”*

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/Node.js-18%2B-brightgreen)](https://nodejs.org)
[![React Version](https://img.shields.io/badge/React-18.3-cyan)](https://react.dev)
[![Python Version](https://img.shields.io/badge/Python-3.8%2B-blue)](https://python.org)

**Cyber Defender** is a production-grade, AI-powered gamified cybersecurity awareness and threat-identification platform designed for educational simulations, corporate security drills, and competitions such as the **Smart India Hackathon (SIH)**.

---

## 🚀 Key Features

- **🎮 Realistic Interactive Threat Simulations**: Over 45 simulated real-world cyber incidents spanning Phishing, Scams, Social Engineering, Malicious Links, Credential Theft, and Password Attacks.
- **🤖 Adaptive AI Threat Classification**: Natural Language Processing & TF-IDF Random Forest classifier analyzes threat patterns with confidence indicators.
- **📈 ML-Driven Cyber Risk Predictor**: Machine learning model calculates personalized user vulnerability scores (0–100) and predicts behavioral risk categories.
- **🧠 AI Cyber Mentor**: Bilingual (English & Tamil) educational AI chatbot assistant for real-time security guidance.
- **🎯 Dynamic Adaptive Difficulty**: Algorithmic engine that automatically tests and strengthens user weak categories based on response accuracy and time.
- **🏆 Comprehensive Gamification Engine**: Dynamic XP progression, 6 Cyber Defender Tiers (Rookie to Security Master), 14 unique achievement badges, streak multipliers, and global leaderboards.
- **📊 Real-time Performance Analytics**: Recharts visual analytics covering accuracy over time, skill radar matrix, response time benchmarks, and risk reduction trends.
- **🛡️ Admin Security Operations Center (SOC)**: Administrative dashboard for threat distribution metrics, high-risk user monitoring, and full CRUD scenario authoring.
- **🔒 Safe by Design**: 100% simulated sandbox environment — zero live malicious payloads or unsafe external URL interactions.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router v6, Framer Motion, Recharts, React Icons, Vanilla Cyber CSS Design System |
| **Backend** | Node.js, Express.js, JWT Authentication, bcryptjs password hashing, Express Validator, Rate Limiting |
| **Database** | MongoDB & Mongoose (with automated in-memory fallback for local demo mode) |
| **Machine Learning** | Python 3.8+, Scikit-learn (Random Forest, Logistic Regression), Pandas, NumPy, TF-IDF Vectorization, Flask |
| **AI Integration** | LLM API bridge (Gemini / OpenAI support) + Intelligent Local Mock AI Fallback |

---

## 📦 Project Architecture

```
cybergame/
│
├── frontend/                     # React + Vite Client Application
│   ├── src/
│   │   ├── components/           # UI Components (ParticleBackground, ProtectedRoute, etc.)
│   │   ├── context/              # AuthContext & Session State
│   │   ├── layouts/              # MainLayout & Responsive Sidebar
│   │   ├── pages/                # 13 Application Pages
│   │   ├── services/             # Axios API Client & Interceptors
│   │   └── styles/               # Glassmorphism & Cyber Neon Design System
│   └── package.json
│
├── backend/                      # Node.js + Express REST API Server
│   ├── config/                   # Database Connection
│   ├── controllers/              # Auth, Game, AI, Scenarios, Leaderboard, Admin Controllers
│   ├── middleware/               # JWT Auth, Role-based Access, Input Validation
│   ├── models/                   # User, Scenario, Attempt, Achievement Schemas
│   ├── routes/                   # API Endpoints
│   ├── services/                 # Adaptive Difficulty, XP Engine, Badge Checker, Mock AI
│   ├── utils/                    # Seed Script (45+ scenarios & demo users)
│   └── server.js
│
├── ml/                           # Python AI/ML Microservice
│   ├── datasets/                 # Threat Classification & Risk Datasets
│   ├── models/                   # Trained .joblib Model Artifacts
│   ├── prediction/               # ThreatClassifier & RiskPredictor Modules
│   ├── training/                 # Model Training & Data Generation Scripts
│   ├── app.py                    # Flask API Server (:5001)
│   └── requirements.txt
│
├── .env.example                  # Environment Variables Template
├── package.json                  # Root Monorepo Configuration
└── README.md
```

---

## ⚡ Quick Start Guide

### 1. Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (Local instance or MongoDB Atlas URI)
- **Python** 3.8+ *(Optional for ML service; built-in local fallback engine is active by default)*

---

### 2. Installation

From the project root:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

### 3. Environment Configuration

Create a `.env` file in the project root:

```env
# Backend Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/cyberdefender

# Authentication
JWT_SECRET=cyber_defender_jwt_secret_2024_sih
JWT_EXPIRE=7d

# Machine Learning Service
ML_SERVICE_URL=http://localhost:5001

# AI Mentor (Optional LLM Integration)
# LLM_API_KEY=your_gemini_or_openai_key
# LLM_PROVIDER=gemini

# Frontend API URL
VITE_API_URL=http://localhost:5000/api
```

---

### 4. Database Seeding

Populate the database with **45+ simulated cyber scenarios** and demo accounts:

```bash
cd backend
npm run seed
```

---

### 5. Running the Application

You can run both Frontend and Backend concurrently from the root directory or in separate terminals:

#### Terminal 1 — Backend API Server (Port 5000)
```bash
cd backend
npm run dev
```

#### Terminal 2 — Frontend Application (Port 5173)
```bash
cd frontend
npm run dev
```

#### Terminal 3 — Python ML Service (Optional, Port 5001)
```bash
cd ml
pip install -r requirements.txt
python training/generate_training_data.py
python training/train_classifier.py
python training/train_risk_predictor.py
python app.py
```

Access the web application at **`http://localhost:5173`**.

---

## 🔑 Demo Credentials

| Role | Email | Password | Pre-populated Profile |
|---|---|---|---|
| **Demo Player** | `arun@demo.com` | `demo1234` | Level 4 Cyber Guardian, 4,250 XP, 78% Accuracy, Badges & History |
| **Administrator** | `admin@cyberdefender.com` | `admin1234` | Level 6 Security Master, Full Admin SOC & CRUD Permissions |

---

## 🎯 Complete SIH Demo Flow

1. **Landing Page (`/`)**: Explore animated cybersecurity statistics, feature breakdown, and interactive call to action.
2. **User Login (`/login`)**: Log in with demo account or register a new user.
3. **Cyber Skill Assessment (`/assessment`)**: Complete a 10-scenario diagnostic test to determine baseline skill level and cyber risk score.
4. **Dashboard (`/dashboard`)**: View real-time player metrics, daily mission progress, category accuracy matrix, and personalized AI training recommendations.
5. **Scenario Game (`/scenario`)**:
   - Realistic email, SMS, website, or social engineering simulation.
   - Use **"Inspect Sender"**, **"Inspect Link"**, or **"Use Hint"** tools.
   - Select **SAFE**, **SUSPICIOUS**, or **DANGEROUS**.
6. **Threat Analysis Result**: Real-time evaluation displaying threat category, AI confidence, warning indicators, and streak/XP multipliers.
7. **Performance Analytics (`/analytics`)**: Interactive charts for accuracy progression, radar skill distribution, response time, and risk trend.
8. **AI Cyber Mentor (`/mentor`)**: Chatbot answering security questions with English and Tamil language options.
9. **Achievements & Badges (`/achievements`)**: View unlocked badges and track milestones.
10. **Global Leaderboard (`/leaderboard`)**: View top player podium and rank comparisons.
11. **Admin SOC (`/admin`)**: View threat distributions, high-risk user alerts, and create new simulated scenarios.

---

## 🛡️ Security & Safe Simulation Disclaimer

This application is strictly created for **educational cybersecurity awareness and training**. All domains, emails, links, and simulated attacks are completely fictional and isolated within the client/server sandbox. No real malicious URLs, credential harvesting mechanisms, or offensive payloads are present or executed.

---

## 📄 License

This project is licensed under the MIT License.
