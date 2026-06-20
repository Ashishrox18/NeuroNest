# 🧠 NeuroNest

> A production-grade, Generative AI-powered Mental Wellness Tracker designed specifically for Indian students preparing for high-stakes exams (JEE, NEET, GATE, CAT, UPSC, and 20+ others).

NeuroNest is a privacy-first, engagement-driven web application built to help aspirants manage stress, track their habits, reframe cognitive distortions, and build resilience using clinically validated tools and philosophical frameworks.

---

## 🚀 Key Features

1. **Self-Aware Onboarding (PSS-10)**: Clinically validated 10-question perceived stress scale assessment mapping students to stress zones and the Yerkes-Dodson performance curve.
2. **Stress Fingerprint**: Custom stress profiling identifying peak stress windows, primary stress styles (internalizer vs. externalizer), and customized recovery speeds.
3. **Emotional Pattern Dashboard**: 3-column interactive layout featuring daily mood tracking, sleep-stress scatter plots, stress zones, and streak statistics.
4. **Daily AI Quests**: Dynamic daily missions (Mind, Body, Focus) tailored to the student's current stress level and target exam.
5. **AI Journal Analyzer**: Rich textarea diary capturing mood/energy/sleep sliders and analyzing entries for cognitive distortions with reframed thoughts.
6. **Breathing & Activity Studio**: Interactive science-backed breathing exercises (Box, 4-7-8, Physiological Sigh) and physical activity logger.
7. **Recovery Philosophies**: Level-locked interactive exploration of Ikigai, Stoicism, Kaizen, and Antifragility.
8. **Comeback Stories Library**: 45+ real-world inspirational Indian comeback stories filterable by exam category.
9. **NeuroBot Chat**: Crisis-aware conversational companion providing fast (<1s) coping strategies, guided breathing launcher, and helpline prompts.
10. **Study Calendar**: Interactive monthly overview displaying logged journal/activity consistency alongside competitive exam dates.
11. **Weekly AI Insights**: Formatted, narrative trend analysis reporting weekly stress averages, triggers, and actionable recommendations.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **AI Router**: Hybrid routing between Google Gemini 1.5 Flash (deep analysis) & Groq Llama 3.1 8B (fast chat) with automatic fallbacks
- **Data Validation**: Zod
- **Visualization**: Recharts + Framer Motion
- **Testing**: Jest (Unit) + Cypress (E2E)

---

## 📦 Getting Started

### 1. Prerequisites
Ensure you have Node.js 18+ installed on your system.

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.local.example` to `.env.local` and add your API keys:
```bash
cp .env.local.example .env.local
```

Open `.env.local` and enter your keys:
```env
NEXT_PUBLIC_GEMINI_API_KEY=your_actual_gemini_api_key
NEXT_PUBLIC_GROQ_API_KEY=your_actual_groq_api_key
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing

### Run Jest Unit Tests
```bash
npm test
```

### Run Cypress E2E Tests
To run Cypress in headless mode:
```bash
npx cypress run
```

To open Cypress Test Runner GUI:
```bash
npx cypress open
```

---

## 🐳 Docker Deployment

To build and run NeuroNest using Docker:

```bash
# Build the image
docker build -t neuronest .

# Run the container
docker run -p 3000:3000 neuronest
```

---

## 🔒 Security & Privacy
NeuroNest has **no user authentication** as per the client's guidelines. All user data, journal entries, streaks, and achievements are stored strictly in the browser's `localStorage` and `sessionStorage`. Your journals and personal thoughts are kept completely private to your device.
