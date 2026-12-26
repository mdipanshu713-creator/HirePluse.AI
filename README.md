# 🚀 HirePulse AI – AI-Powered Interview Platform

**HirePulse AI** is a full-stack AI-powered interview platform designed to transform the traditional interview process through intelligent resume analysis, real-time AI voice interviews, automated candidate evaluation, interview monitoring, and personalized learning recommendations.

The platform combines Artificial Intelligence, real-time communication, computer vision, and modern web technologies to create an intelligent interview preparation and assessment experience.

🌐 **Live Demo:** https://hirep-client.onrender.com/



https://github.com/user-attachments/assets/317ecf77-b118-424b-8901-58ed0efdd862







---

## ✨ Key Features

### 🤖 1. AI-Powered Interview
- Conduct interactive interviews with an AI interviewer.
- Generate personalized technical interview questions.
- Evaluate candidate responses using AI.
- Provide detailed interview feedback.
- Identify candidate strengths and weaknesses.

### 🎙️ 2. Real-Time AI Voice Interviews
- Interactive voice-based interviews with an AI interviewer.
- Real-time speech recognition and voice responses.
- Dynamic follow-up questions based on candidate answers.
- AI-powered evaluation of verbal responses.
- Natural conversational interview experience.

### 📄 3. AI Resume Analysis
- Upload resumes for AI-powered analysis.
- Extract candidate information and technical skills.
- Analyze candidate experience and qualifications.
- Generate interview questions based on resume information.

### 📊 4. Advanced Interview Analytics Dashboard
- Detailed interview performance reports.
- Technical skill-wise performance analysis.
- Candidate performance tracking.
- Strengths and weaknesses identification.
- Visual analytics using charts and graphs.
- Interview history and progress tracking.

### 🧠 5. AI-Generated Personalized Learning Roadmap
- Analyze candidate interview performance.
- Identify technical knowledge gaps.
- Generate personalized learning paths.
- Recommend topics and programming concepts.
- Suggest projects and practice exercises.
- Track learning progress and skill improvement.

### 📹 6. Real-Time Interview Monitoring
- Live webcam monitoring during interviews.
- Face detection and candidate presence verification.
- Multiple face detection.
- Face absence detection.
- Eye-gaze tracking.
- Browser tab switching and window focus monitoring.
- Suspicious activity alerts and timestamp logging.
- Interview integrity reports for review.

### 🛡️ 7. Cheating Detection & Interview Integrity
- Detect browser tab switching.
- Monitor window focus changes.
- Identify multiple faces in the camera frame.
- Detect candidate absence from the camera frame.
- Record suspicious activities with timestamps.
- Generate interview integrity reports.

*Note: Monitoring detects potentially suspicious behaviour, not definitive proof of cheating. Camera and microphone access should require candidate consent.*

### 💳 8. Payment Integration
- Razorpay payment gateway integration.
- Backend payment processing.
- Payment verification.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| AI Integration | OpenRouter API |
| Payment Gateway | Razorpay |
| File Storage | Cloudinary |
| Deployment | Render |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```text
                     USER
                       |
                       v
                 React Frontend
                       |
                       v
                 Express Backend
                       |
          +------------+------------+
          |            |            |
          v            v            v
       MongoDB     OpenRouter    Razorpay
          |            |            |
          v            v            v
      User Data     AI Engine     Payments
                       |
          +------------+------------+
          |            |            |
          v            v            v
     Resume AI    Voice AI     AI Evaluation
          |            |            |
          +------------+------------+
                       |
                       v
               Interview Analytics
                       |
                       v
              Personalized Learning
                       |
                       v
                Learning Roadmap


             INTERVIEW MONITORING
                       |
          +------------+------------+
          |                         |
          v                         v
     Camera Access             Browser Events
          |                         |
          v                         v
     Face Detection           Tab Monitoring
          |                         |
          +------------+------------+
                       |
                       v
                Activity Logging
                       |
                       v
              Integrity Reporting
```

---

## 🔄 Application Workflow

1. User registers or logs into the platform.
2. Candidate uploads their resume.
3. Backend processes and analyzes the uploaded resume.
4. AI extracts relevant skills and generates personalized interview questions.
5. Candidate participates in a real-time AI-powered voice interview.
6. Webcam and browser activity monitoring run during the interview.
7. AI evaluates candidate responses.
8. The system generates interview performance analytics.
9. Candidate receives personalized feedback.
10. AI generates a learning roadmap based on performance and knowledge gaps.

---

## 🛡️ Interview Monitoring Technologies

| Detection Feature | Technology / Approach |
|---|---|
| Tab Switching | JavaScript Visibility API |
| Window Focus | Browser Focus API |
| Face Detection | Computer Vision |
| Multiple Face Detection | Face Detection Model |
| Camera Monitoring | Browser MediaDevices API |
| Activity Tracking | Node.js |
| Event Storage | MongoDB |
| Analytics Dashboard | React.js |

---

## 📂 Main Project Modules

| Module | Responsibility |
|---|---|
| Authentication | User registration and login |
| Resume Management | Resume upload and processing |
| AI Resume Analysis | Resume-based skill extraction |
| AI Voice Interview | Real-time voice-based interviews |
| AI Evaluation | Answer evaluation and feedback |
| Interview Analytics | Performance visualization |
| Learning Roadmap | Personalized learning recommendations |
| Interview Monitoring | Camera and browser monitoring |
| Cheating Detection | Suspicious activity identification |
| Activity Logging | Interview event tracking |
| Payment System | Razorpay integration |

---

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd hirepulse
```

### 2. Install Dependencies

Install frontend and backend dependencies separately if maintained in separate directories.

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in your backend directory.

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

OPENROUTER_API_KEY=your_openrouter_api_key

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_secret

JWT_SECRET=your_jwt_secret
```

### 4. Start Backend

```bash
npm run dev
```

### 5. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

*Update commands, directory names, and environment variables according to your actual repository configuration.*

---

## 🔐 Security & Privacy

- Store sensitive API credentials in environment variables.
- Never expose secret keys in frontend code.
- Validate uploaded resume files.
- Protect private API routes using authentication.
- Verify Razorpay payment signatures on the backend.
- Obtain candidate consent before camera and microphone monitoring.
- Securely handle candidate information and interview activity logs.
- Require human review before making decisions based on suspicious activity.

---

## 🚀 Deployment

**Platform:** Render

**Live Application:** https://hirep-client.onrender.com/

---

## 🎯 Project Objective

HirePulse AI aims to transform traditional interview preparation into an intelligent, interactive, and data-driven experience.

By combining AI-powered resume analysis, real-time voice interviews, automated performance evaluation, camera-based interview monitoring, and personalized learning roadmaps, the platform provides an integrated solution for interview preparation and candidate assessment.

---

## 👨‍💻 Author

**Dipanshu Mishra**

Full Stack Developer | AI Enthusiast

- GitHub: [@mdipanshu713](https://github.com/mdipanshu713)

---

⭐ If you find this project interesting, consider giving the repository a star!

